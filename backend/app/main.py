import os
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routes import dashboard, customers, predict, model
from app.services.data_service import get_dataframe
from app.services.ml_service import ensure_model_loaded, get_pipeline
from app.utils.paths import find_active_dataset, ensure_directories


@asynccontextmanager
async def lifespan(app: FastAPI):
    ensure_directories()
    ensure_model_loaded()
    yield


app = FastAPI(
    title="ChurnIQ API",
    description="Customer Churn Analysis & Random Forest Prediction Platform",
    version="1.0.0",
    lifespan=lifespan,
)

allowed_origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]
extra_origin = os.getenv("FRONTEND_URL", "").strip().rstrip("/")
if extra_origin:
    allowed_origins.append(extra_origin)

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_origin_regex=r"https://.*\.vercel\.app",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(dashboard.router)
app.include_router(customers.router)
app.include_router(predict.router)
app.include_router(model.router)


@app.get("/api/health")
def health_check():
    dataset_path = find_active_dataset()
    df = get_dataframe() if dataset_path else None
    pipeline = get_pipeline()
    return {
        "status": "ok",
        "dataset_loaded": df is not None,
        "dataset_rows": int(len(df)) if df is not None else 0,
        "dataset_path": str(dataset_path) if dataset_path else None,
        "model_loaded": pipeline is not None,
    }

