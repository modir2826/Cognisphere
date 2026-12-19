from __future__ import annotations

from pathlib import Path
from typing import Dict, Any
import argparse
import json
import sys
import sys
import numpy as np
import joblib
import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
sys.path.append(str(ROOT))

from feature_pipeline.build_features import build_behavior_features

MODELS = {
    "classifier": ROOT / "models" / "cognitive_classifier.pkl",
    "fake_understanding": ROOT / "models" / "fake_understanding.pkl",
    "efficiency": ROOT / "models" / "learning_efficiency.pkl",
    "burnout": ROOT / "models" / "burnout_detector.pkl",
}

BASE_ORDER = [
    "typing_speed_wpm",
    "avg_pause_ms",
    "backspace_rate",
    "rewrite_frequency",
    "focus_loss_events",
    "tab_switch_count",
    "question_time_sec",
    "hesitation_index",
    "confidence_score",
    "struggle_score",
    "focus_score",
]


def _load_model(path: Path):
    if not path.exists():
        raise FileNotFoundError(f"Model missing: {path}. Train models first.")
    return joblib.load(path)


def _predict_with_confidence(model_obj, X):
    if isinstance(model_obj, dict):
        pipeline = model_obj["pipeline"]
        estimator = pipeline.named_steps["model"]
        prediction = pipeline.predict(X)
        confidence = None
        probabilities = None
        if hasattr(pipeline, "predict_proba"):
          probabilities = pipeline.predict_proba(X)
          if probabilities.ndim == 2 and probabilities.shape[1] > 0:
              confidence = float(np.max(probabilities[0]))
        if confidence is None and hasattr(estimator, "decision_function"):
            confidence = float(np.clip(abs(pipeline.decision_function(X)[0]), 0.0, 1.0))
        return prediction, confidence or 0.7, probabilities, estimator
    prediction = model_obj.predict(X)
    confidence = 0.7
    probabilities = None
    if hasattr(model_obj, "predict_proba"):
        probabilities = model_obj.predict_proba(X)
        if probabilities.ndim == 2 and probabilities.shape[1] > 0:
            confidence = float(np.max(probabilities[0]))
    return prediction, confidence, probabilities, model_obj


def predict_all(raw_behavior: Dict[str, Any], quiz_score: float) -> Dict[str, Any]:
    feats = build_behavior_features(raw_behavior)
    classifier_model = _load_model(MODELS["classifier"])
    fake_model = _load_model(MODELS["fake_understanding"])
    efficiency_model = _load_model(MODELS["efficiency"])
    burnout_model = _load_model(MODELS["burnout"])

    X_base = _frame_for_model(feats, classifier_model, include_quiz=False, quiz_score=quiz_score)
    X_plus_quiz = _frame_for_model(feats, fake_model, include_quiz=True, quiz_score=quiz_score)
    X_eff = _frame_for_model(feats, efficiency_model, include_quiz=True, quiz_score=quiz_score)
    X_burn = _frame_for_model(feats, burnout_model, include_quiz=True, quiz_score=quiz_score)

    cognitive_state_raw, cognitive_confidence, cognitive_probs, classifier_estimator = _predict_with_confidence(classifier_model, X_base)
    fake_understanding_raw, fake_confidence, fake_probs, _ = _predict_with_confidence(fake_model, X_plus_quiz)
    time_to_master_min = float(_predict_with_optional_wrapper(efficiency_model, X_eff)[0])
    burnout_raw, burnout_confidence, burnout_probs, _ = _predict_with_confidence(burnout_model, X_burn)

    cognitive_state = cognitive_state_raw[0]
    fake_understanding = int(fake_understanding_raw[0])
    burnout_risk = int(burnout_raw[0])

    if isinstance(cognitive_state, (int, float, np.integer)) and isinstance(classifier_model, dict):
        le = classifier_model.get("label_encoder")
        if le is not None:
            cognitive_state = le.inverse_transform([int(cognitive_state)])[0]

    time_to_master_min = float(np.clip(time_to_master_min, 5.0, 180.0))

    explainable_reasons = _build_explanations(feats, cognitive_state, quiz_score)
    prediction_confidence = round(float(np.clip(np.mean([cognitive_confidence, fake_confidence, burnout_confidence]), 0.0, 1.0)), 2)

    return {
        "features": feats,
        "cognitive_state": cognitive_state,
        "fake_understanding": fake_understanding,
        "time_to_master_min": round(time_to_master_min, 2),
        "burnout_risk": burnout_risk,
        "prediction_confidence": prediction_confidence,
        "explainable_reasons": explainable_reasons,
        "state_probabilities": _probability_map(classifier_model, cognitive_probs),
        "fake_understanding_probability": _binary_probability(fake_probs),
        "burnout_probability": _binary_probability(burnout_probs),
        "adaptive_action": _adaptive_action(cognitive_state, burnout_risk),
    }


def _predict_with_optional_wrapper(model_obj, X):
    if isinstance(model_obj, dict):
        return model_obj["pipeline"].predict(X)
    return model_obj.predict(X)


def _frame_for_model(feats: Dict[str, Any], model_obj, include_quiz: bool, quiz_score: float) -> pd.DataFrame:
    # Canonicalize aliases between old/new pipelines.
    canonical = {
        **feats,
        "typing_speed": feats.get("typing_speed_wpm", 0.0),
        "average_response_time_ms": feats.get("avg_pause_ms", 0.0),
        "backspace_frequency": feats.get("backspace_rate", 0.0),
        "interaction_frequency": max(1.0, 60.0 - (feats.get("avg_pause_ms", 0.0) / 100.0)),
        "attempt_count": max(1.0, round(feats.get("rewrite_frequency", 0.0) * 8.0 + 1.0)),
        "accuracy_rate": float(quiz_score) / 100.0,
    }
    if isinstance(model_obj, dict) and "features" in model_obj:
        cols = list(model_obj["features"])
    else:
        cols = BASE_ORDER + (["quiz_score"] if include_quiz else [])
    values = []
    for col in cols:
        if col == "quiz_score":
            values.append(float(quiz_score))
        else:
            values.append(float(canonical.get(col, 0.0)))
    return pd.DataFrame([values], columns=cols)


def _adaptive_action(state: str, burnout_risk: int) -> str:
    if burnout_risk == 1 or state == "Fatigued":
        return "Suggest break, shorten session, and offer low-load recap."
    if state == "Confused":
        return "Provide simpler explanation and progressive hints."
    if state == "Clear":
        return "Increase difficulty and introduce challenge problems."
    if state == "Overconfident":
        return "Ask verification quiz and expose misconception checkpoints."
    return "Offer guided practice with immediate feedback."


def _binary_probability(probabilities):
    if probabilities is None:
        return None
    if probabilities.ndim == 2 and probabilities.shape[1] > 1:
        return round(float(probabilities[0][1]), 4)
    return round(float(probabilities[0][0]), 4)


def _probability_map(model_obj, probabilities):
    if probabilities is None:
        return None
    classes = None
    if isinstance(model_obj, dict):
        estimator = model_obj.get("pipeline")
        if estimator is not None and hasattr(estimator.named_steps["model"], "classes_"):
            classes = estimator.named_steps["model"].classes_
    elif hasattr(model_obj, "classes_"):
        classes = model_obj.classes_
    if classes is None or probabilities.ndim != 2:
        return None
    return {str(cls): round(float(probabilities[0][idx]), 4) for idx, cls in enumerate(classes)}


def _build_explanations(feats: Dict[str, Any], cognitive_state: str, quiz_score: float):
    reasons = []
    if feats.get("focus_score", 0) < 0.45:
        reasons.append("Low focus score indicates attention drift.")
    if feats.get("hesitation_index", 0) > 0.55:
        reasons.append("Hesitation rose because pauses and rewrites increased.")
    if feats.get("struggle_score", 0) > 0.4:
        reasons.append("Correction bursts and retries suggest cognitive friction.")
    if feats.get("confidence_score", 0) > 0.7 and quiz_score < 60:
        reasons.append("High confidence conflicted with a low quiz score.")
    if feats.get("avg_pause_ms", 0) > 1200:
        reasons.append("Response delays were longer than the expected study rhythm.")
    if not reasons:
        reasons.append(f"The model classified the session as {cognitive_state} from the combined behavioral pattern.")
    return reasons[:4]


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Predict cognitive learning signals from raw behavior JSON.")
    parser.add_argument("--input-json", dest="input_json", help="JSON payload with raw_behavior and quiz_score")
    args = parser.parse_args()

    payload = args.input_json
    if payload is None:
        payload = sys.stdin.read().strip()
    if not payload:
        raise SystemExit("No input JSON provided.")

    data = json.loads(payload)
    raw_behavior = data.get("raw_behavior", data)
    quiz_score = float(data.get("quiz_score", 0))
    print(json.dumps(predict_all(raw_behavior, quiz_score), default=str))
