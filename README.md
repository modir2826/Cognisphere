# Cognisphere

Cognisphere is an adaptive learning platform that helps learners understand how they learn, practice effectively, and improve through personalized feedback.

## Product capabilities

- Personalized learner profiles and cognitive-state insights
- Adaptive quizzes with confidence and answer-pattern tracking
- Study sessions with typing, pause, rewrite and focus signals
- Learning efficiency, burnout-risk and understanding-gap predictions
- Topic exploration, weak-area discovery and revision planning
- Concept dependency maps
- AI Mentor for contextual learning support
- Interview practice with speech-to-text input and answer evaluation
- Session history, activity timelines and learning analytics

## Technology

- React, Vite and Tailwind CSS
- Node.js, Express and MongoDB
- Python ML services using the supplied trained models
- JWT-based authentication

## Run locally (Windows)

1. Install Node.js 20 or newer, Python 3.12, and MongoDB.
2. Create the environment files:

```powershell
Copy-Item apps\cognisphere-client\client\.env.example apps\cognisphere-client\client\.env
Copy-Item services\cognisphere-api\.env.example services\cognisphere-api\.env
```

3. Set `MONGO_URI` and a strong `JWT_SECRET` in `services\cognisphere-api\.env`.
4. Install JavaScript dependencies from the repository root:

```powershell
npm run install:all
```

5. Create and activate a Python environment, then install model dependencies:

```powershell
py -3.12 -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r services\learning-models\requirements.txt
pip install -r services\cognisphere-ml\requirements.txt
```

6. Start MongoDB and run the application:

```powershell
npm run dev
```

7. Open http://localhost:5174.

## Useful commands

```bash
npm run build
npm run lint
```

## Configuration

- Frontend API URL: `VITE_API_URL` in the frontend `.env`
- Backend: `PORT`, `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`, `ML_SERVICE_URL`
- Optional AI provider credentials are configured only in the backend `.env`

Never commit `.env` files, passwords, API keys or database credentials.
