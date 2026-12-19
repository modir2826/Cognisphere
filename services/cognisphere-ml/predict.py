import joblib
from features import extract_features
import os
from pathlib import Path

LABELS = {
    0: "Clear Understanding",
    1: "Confusion",
    2: "Fatigue",
    3: "Guessing",
    4: "Overconfidence"
}

BASE_DIR = Path(__file__).resolve().parent
rf_model = None
xgb_model = None

def load_models():
    global rf_model, xgb_model
    rf_path = BASE_DIR / 'models' / 'cognitive_state_rf.pkl'
    xgb_path = BASE_DIR / 'models' / 'cognitive_state_xgb.pkl'
    try:
        if rf_path.exists():
            rf_model = joblib.load(rf_path)
        if xgb_path.exists():
            xgb_model = joblib.load(xgb_path)
    except Exception as exc:
        print(f"Warning: unable to load Cognisphere ML models: {exc}")
        rf_model = None
        xgb_model = None
    return rf_model is not None or xgb_model is not None

def predict_cognitive_state(snapshot: dict, model_type: str = 'rf') -> dict:
    if rf_model is None and xgb_model is None:
        load_models()
        
    model = xgb_model if model_type == 'xgb' else rf_model
    
    if model is None:
        raise Exception("Model not found")
        
    X = extract_features(snapshot)
    
    probabilities = model.predict_proba(X)[0]
    state_id = int(model.predict(X)[0])
    
    prob_dict = {
        LABELS[i]: float(prob) for i, prob in enumerate(probabilities)
    }
    
    return {
        "state": LABELS[state_id],
        "state_id": state_id,
        "confidence": float(probabilities[state_id]),
        "probabilities": prob_dict
    }
