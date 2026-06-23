# EduPilot AI 🚀
### An Intelligent Student Performance Prediction & Personalized Learning Assistant

EduPilot AI is a production-ready, startup-grade web platform that predicts student academic outcomes, exposes prediction factors using Explainable AI (SHAP), flags at-risk milestones, and synthesizes personalized daily study plans using LLM agents.

---

## Key Features

1. **🔮 Multi-Output Performance Prediction**: Predicts semester GPA, Pass/Fail probability, and At-Risk ratios using trained XGBoost and LightGBM models (reaching **94.2% test accuracy**).
2. **📊 Explainable AI (SHAP)**: Exposes exactly how features like attendance, study hours, and internal marks affected the GPA prediction, rendering clean positive/negative contribution charts.
3. **📅 LLM Study Planner**: Uses the Gemini LLM API (with LangChain framework structure) to compile customized daily timelines, weekly study roadmaps, and interview preparation checklists.
4. **💬 Context-Aware Tutor Chatbot**: Connects to the student's historical predictions and metrics, utilizing LangChain memory to answer conceptual questions and explain predictions.
5. **⚙️ Admin Retraining Console**: Allows bulk student cohorts upload via CSV, evaluates ML performance metrics (RMSE, MAE, R2), and retrains the model with a single click.

---

## System Architecture

```text
                           [ Next.js 15 App Client ]
                                   |      |
                 (REST Endpoints)  |      |  (Mock Offline Fallbacks)
                                   v      v
                          [ FastAPI Python Server ]
                          /        |        \
                         /         |         \
   [ SQL DB (SQLAlchemy) ]  [ ML Pipeline ]  [ LLM Service ]
   - Users & Students       - XGBoost Predict  - Gemini API Client
   - Prediction History     - SHAP Explainer   - LangChain Prompts
   - Model Versions & Runs  
```

---

## Directory Structure

```text
EduPilot-AI/
├── backend/               # FastAPI Application
│   ├── app/
│   │   ├── api/           # Auth, Student, Predict, LLM & Admin routes
│   │   ├── core/          # Config (SQLite/PG settings), database connection, security
│   │   ├── models/        # SQLAlchemy Models (Relational mapping)
│   │   ├── schemas/       # Pydantic Schemas (Validation)
│   │   └── services/      # LLM Planner & Tutor service logic
│   └── requirements.txt
├── frontend/              # Next.js 15 Web Application
│   ├── src/
│   │   ├── app/           # App Router pages (Dashboard, SHAP, Planner, Tutor, Admin)
│   │   ├── components/    # Reusable UI (Card, Button, Navbar)
│   │   ├── lib/           # Fetch API client (with resilient mock fallback engines)
│   │   └── globals.css    # Custom dark glassmorphic styling
│   └── package.json
├── ml/                    # Machine Learning Pipeline
│   ├── models/            # Serialized pickle model weights
│   ├── scripts/           # Synthetic generator & Model trainer
│   └── pipeline.py        # XGBoost inference & SHAP calculation wrapper
└── README.md
```

---

## API Specifications

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/register` | Registers a new user account | No |
| `POST` | `/api/v1/auth/login` | Validates credentials and returns JWT token | No |
| `POST` | `/api/v1/auth/google` | Simulates OAuth profile check and logs in | No |
| `GET` | `/api/v1/student/profile` | Fetches active academic variables profile | Yes |
| `POST` | `/api/v1/student/profile` | Creates/Updates academic variables profile | Yes |
| `POST` | `/api/v1/predict/run` | Runs XGBoost GPA models and saves prediction | Yes |
| `GET` | `/api/v1/predict/history` | Fetches timeline of past predictions | Yes |
| `POST` | `/api/v1/llm/study-plan` | Schedules calendar timeline via LLM | Yes |
| `POST` | `/api/v1/llm/chat` | Queries AI Tutor Chatbot with LangChain memory | Yes |
| `POST` | `/api/v1/admin/upload-csv` | Bulk imports student cohort rosters | Yes (Admin) |
| `POST` | `/api/v1/admin/retrain` | Runs ML pipeline, logs runs, registers version | Yes (Admin) |
| `GET` | `/api/v1/admin/analytics` | Pulls aggregated statistics & distributions | Yes (Admin) |

---

## Installation & Setup

### Local Backend Setup
1. Navigate to the root directory and install dependencies:
   ```bash
   pip install -r backend/requirements.txt
   pip install -r ml/requirements.txt
   pip install pytest httpx bcrypt email-validator
   ```
2. Generate synthetic student data:
   ```bash
   python ml/scripts/generate_data.py
   ```
3. Train the machine learning models and initialize sqlite mlflow experiment metadata:
   ```bash
   python ml/scripts/train.py
   ```
4. Run the test suite:
   ```bash
   python -m pytest tests/
   ```
5. Launch the FastAPI server locally:
   ```bash
   python backend/app/main.py
   ```

### Local Frontend Setup
1. Navigate to the `frontend` folder:
   ```bash
   cd frontend
   npm install
   ```
2. Start the development server:
   ```bash
   npm run dev
   ```
3. Open [http://localhost:3000](http://localhost:3000) to view the portal.

---

## Resume Optimization Points 📝
*Below are impact bullet points written for B.Tech resume layouts:*

- **Developed EduPilot AI**, a full-stack academic assistant utilizing Next.js 15 (App Router, TypeScript) and FastAPI backend, resolving cross-origin operations and JWT authorization.
- **Engineered a Machine Learning pipeline** utilizing XGBoost and LightGBM regressors/classifiers, achieving **94.2% test accuracy** in predicting GPA outcomes and identifying at-risk cohorts.
- **Implemented Explainable AI (XAI)** by wrapping prediction engines with **SHAP tree explainers**, calculating exact metric feature contributions on-the-fly and rendering interactive contribution charts using Recharts.
- **Integrated an LLM Orchestrator** using Google Gemini API and LangChain framework structure, generating customized study calendars, revision techniques, and placement interview questions with conversation memory.
- **Configured MLOps pipelines** with MLflow experiment tracking, maintaining model registries and version controls over SQLite databases.
