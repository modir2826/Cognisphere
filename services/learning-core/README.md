# CogniSphere Mongoose Database API

Node.js + Express + MongoDB backend for student-specific cognitive learning data.

## Collections

- `users`: student details, authentication data, profile information
- `cognitiveprofiles`: personalized baselines, personas, strong/weak topics, confidence trends, attention span
- `studysessions`: topic, timestamps, behavioral metrics, predicted cognitive state
- `behaviorallogs`: typing pauses, backspaces, rewrites, tab switches, typing speed snapshots
- `quizresults`: scores, confidence ratings, correctness, topic performance
- `aipredictions`: predicted state, prediction confidence, explainable AI reasons
- `trainingdatasetevents`: automatically generated ML training rows

## Endpoints

- `GET /api/health`
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `POST /api/session`
- `POST /api/behavior`
- `POST /api/quiz/evaluate`
- `POST /api/prediction`
- `GET /api/profiles/:userId`
- `GET /api/analytics/student/:userId`
- `GET /api/datasets/training`

## Run Locally

```bash
cp .env.example .env
npm install
npm start
```

MongoDB must be available at `MONGODB_URI`.

## Run With Docker

From the project root:

```bash
docker compose up --build
```

The Mongoose API runs at `http://localhost:5000`.
