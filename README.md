# ChurnIQ — Customer Churn Analysis and Prediction

An enterprise-grade SaaS analytics and Machine Learning platform built for analyzing telecom customer retention and predicting churn using a **Random Forest Classifier** trained on the **IBM Telco Customer Churn** dataset.

---

## Tech Stack

- **Frontend:** React.js (Vite), Tailwind CSS, Shadcn-style UI components, Lucide React, Recharts, Framer Motion, Sonner, jsPDF
- **Backend:** Python, FastAPI, Uvicorn, Pydantic
- **Machine Learning:** Scikit-learn (`RandomForestClassifier`, `ColumnTransformer`, `StandardScaler`, `OneHotEncoder`), Pandas, NumPy, Joblib

---

## Project Structure

```text
churniq/
├── frontend/
│   ├── src/
│   │   ├── assets/
│   │   ├── charts/         # Recharts dark-navy visualizations
│   │   ├── components/     # Sidebar, KpiCard, DatasetEmptyState, UI primitives
│   │   ├── hooks/          # Dashboard data hook
│   │   ├── layouts/        # Collapsible sidebar dashboard layout
│   │   ├── lib/            # Formatting & className helpers
│   │   ├── pages/          # Overview, Analytics, Predict, Database, Model, Reports, Settings
│   │   └── services/       # FastAPI client & clearly-labelled sample preview data
│   └── package.json
├── backend/
│   ├── app/
│   │   ├── main.py         # FastAPI entry point & CORS
│   │   ├── routes/         # /api/dashboard, /api/customers, /api/predict, /api/upload, /api/model-metrics, /api/feature-importance
│   │   ├── schemas/        # Pydantic validation schemas
│   │   ├── services/       # Data aggregation & ML inference services
│   │   └── utils/          # Path & dataset discovery utilities
│   ├── ml/
│   │   ├── preprocessing.py
│   │   ├── train.py        # 80:20 split Random Forest training & evaluation
│   │   ├── predict.py      # Real-time inference & retention recommendations
│   │   └── artifacts/      # Saved Joblib model pipeline & metrics JSON
│   └── requirements.txt
├── dataset/
│   └── WA_Fn-UseC_-Telco-Customer-Churn.csv
└── README.md
```

---

## Dataset Setup

Place the official **IBM Telco Customer Churn** CSV (`WA_Fn-UseC_-Telco-Customer-Churn.csv`) inside `churniq/dataset/`, **or** upload it directly inside the ChurnIQ web UI (`Overview` or `Customer Database` or `Settings` page).

---

## Installation & Running Locally

### 1. Backend (FastAPI + ML Pipeline)

```bash
cd churniq/backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt

# Optional: pre-train model from CLI if dataset is already in churniq/dataset/
python -m ml.train

# Start FastAPI server on http://127.0.0.1:8000
uvicorn app.main:app --reload --port 8000
```

### 2. Frontend (React + Vite)

Open a second terminal:

```bash
cd churniq/frontend
npm install
npm run dev
```

Open **http://localhost:5173** in your browser.

---

## API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Backend, dataset, and Joblib model readiness |
| `GET` | `/api/dashboard` | KPIs, chart distributions, and Random Forest scored high-risk list |
| `GET` | `/api/customers` | Paginated, searchable, sortable, filterable customer records |
| `POST` | `/api/predict` | Real-time Random Forest churn probability & retention action |
| `POST` | `/api/upload` | Upload Telco CSV, validate/clean data, and retrain Random Forest |
| `GET` | `/api/model-metrics` | Accuracy, precision, recall, F1-score, confusion matrix, classification report |
| `GET` | `/api/feature-importance` | Top Random Forest feature importances |
| `POST` | `/api/retrain` | Retrain model on the active dataset |

