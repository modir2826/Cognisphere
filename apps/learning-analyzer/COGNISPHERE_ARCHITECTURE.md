# Cognisphere Architecture

## 1. System Architecture

Cognisphere is organized as a three-layer cognitive learning system:

- Frontend: React + Vite + Tailwind CSS + Framer Motion + Recharts.
- Backend: Node.js + Express + MongoDB for cognition, learning records, analytics, and adaptive guidance.
- ML layer: Python feature pipelines and model training/inference for cognitive state, fake understanding, burnout, efficiency, and attention span prediction.

Core runtime flow:

1. Student studies a topic and generates typing and interaction telemetry.
2. Behavior features are extracted in the frontend and sent to the backend.
3. The backend updates the student's cognitive profile, predictions, revision plan, concept graph, and mentor guidance.
4. The dashboard renders individual, cohort, and retention analytics.
5. Every session becomes training data for future model improvement.

## 2. Frontend Component Structure

Primary surfaces:

- `src/App.jsx`: session orchestration, predictive workflow, dashboard handoff.
- `src/pages/Home.jsx`: platform landing page.
- `src/pages/TopicDashboard.jsx`: topic routing and concept entry.
- `src/pages/StudySession.jsx`: explanation workspace.
- `src/pages/Quiz.jsx`: adaptive quiz engine with confidence calibration.
- `src/pages/Dashboard.jsx`: cognitive profile, concept graph, mentor assistant, revision plan, class analytics, and learning charts.
- `src/pages/MicroTimeline.jsx`: behavior timeline visualization.

Supporting dashboard panels:

- `src/components/Dashboard/ConceptGraphPanel.jsx`
- `src/components/Dashboard/MentorAssistantPanel.jsx`
- `src/components/Dashboard/RevisionPlanPanel.jsx`
- `src/components/Dashboard/ClassAnalyticsPanel.jsx`

Shared UI primitives:

- `src/components/ui/GlassCard.jsx`
- `src/components/ui/Button.jsx`
- `src/components/ui/ProgressRing.jsx`

## 3. Backend APIs

Learning API endpoints:

- `GET /api/health` - service health.
- `POST /api/session` - start a study session.
- `POST /api/behavior` - persist typing and behavior telemetry.
- `POST /api/quiz/evaluate` - store quiz results and update the cognitive profile.
- `POST /api/prediction` - return cognitive state, explainability, burnout risk, and adaptive actions.
- `GET /api/concepts/:topic` - return a prerequisite graph for the selected concept.
- `POST /api/mentor` - generate mentor hints, simplified explanations, and confidence prompts.
- `POST /api/revision/plan` - create a forgetting-curve-aware revision queue.
- `GET /api/analytics/student/:userId` - student analytics snapshot.
- `GET /api/analytics/class` - class-wide analytics summary.
- `GET /api/datasets/training` - retrieve training-ready events.

## 4. Database Schema

MongoDB collections:

- `users`: authentication and identity.
- `cognitiveprofiles`: baselines, personas, weak/strong topics, growth timeline, fatigue trends, retention signals, concept mastery graph.
- `studysessions`: session state, behavioral metrics, predicted cognitive state, adaptive guidance, mentor hint, retention metadata.
- `behaviorallogs`: raw telemetry snapshots.
- `quizresults`: scores, confidence calibration, correctness, topic performance.
- `aipredictions`: predicted state, explainable reasons, confidence, recommendation.
- `trainingdatasetevents`: training rows generated from real student activity.

Key profile fields:

- typing baseline
- hesitation baseline
- focus patterns
- confidence trends
- learning speed
- attention span
- revision frequency
- weak topics
- strong topics
- quiz performance history
- fatigue trends
- retention signals
- concept mastery graph

## 5. ML Model Architecture

The ML layer uses a modular pipeline:

- Cognitive state classification: predicts focused, confused, fatigued, guessing, overconfident.
- Fake understanding detection: compares confidence against correctness and hesitation.
- Burnout prediction: estimates overload risk from pauses, rewrites, and focus loss.
- Learning efficiency prediction: estimates expected time-to-master and learning velocity.
- Attention span prediction: estimates optimal study duration and break intervals.

Preferred model families:

- Random Forest for interpretable baseline classification.
- XGBoost for nonlinear state and risk prediction.
- Logistic Regression for calibrated binary risk signals.
- Time-series smoothing for focus and fatigue trends.

## 6. Feature Engineering Logic

Behavioral features are derived from typing telemetry and quiz results:

- typing speed
- average pause duration
- backspace rate
- rewrite frequency
- focus loss events
- hesitation index
- confidence score
- struggle score
- quiz score

Additional derived signals:

- cognitive load proxy
- fatigue escalation score
- confidence mismatch score
- retention risk score
- attention decay score

These features feed both backend heuristics and future training datasets.

## 7. Cognitive Analytics Workflow

1. Capture typing, pauses, rewrites, and focus changes during study.
2. Build real-time behavioral features.
3. Classify the cognitive state.
4. Run explainability logic to describe the reason for the state.
5. Generate adaptive quiz difficulty and revision recommendations.
6. Update the student's cognitive profile.
7. Add the event to training data for continuous self-learning.

## 8. UI/UX Implementation Plan

Visual language:

- glassmorphism panels
- neon cyan/violet accents
- dark cinematic background
- motion-driven transitions
- compact metric cards with strong hierarchy

Interaction patterns:

- live study workspace with contextual guidance
- confidence slider after every quiz question
- AI mentor panel for hints and simpler explanations
- concept dependency graph for prerequisite routing
- revision queue for retention-aware scheduling
- class analytics view for instructors

## 9. Dashboard Visualization Logic

Dashboard views should show:

- cognitive state summary cards
- student persona and baseline metrics
- concept graph and prerequisite path
- mentor assistant insights
- revision schedule and forgetting-risk score
- class-wide confusion trends
- topic difficulty heatmap
- focus and confidence timelines
- performance clusters

## 10. Deployment Strategy

Recommended deployment topology:

- Frontend container: static Vite build served from a lightweight web server.
- Backend container: Node.js API connected to MongoDB.
- ML container: Python service for feature pipeline, training, and inference.
- MongoDB container: persistent cognitive learning store.

Operational notes:

- Use environment variables for database URIs, frontend origin, and secrets.
- Separate training and inference concerns.
- Persist training events so the ML layer can retrain without replaying raw telemetry.
- Keep the backend API stable so the frontend can evolve independently.

## Current Implementation Notes

The repository now includes a live-first version of this architecture:

- Cognisphere branding throughout the main UI.
- Personalized cognitive profiles with revision and retention state.
- Concept dependency graphs and mentor guidance endpoints.
- Class-level analytics surfaces.
- An upgraded dashboard that exposes adaptive learning intelligence.
