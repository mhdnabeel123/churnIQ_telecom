from fastapi import APIRouter
from app.services.data_service import build_dashboard_summary
from app.services.ml_service import ensure_model_loaded

router = APIRouter(prefix="/api", tags=["Dashboard"])


@router.get("/dashboard")
def get_dashboard():
    ensure_model_loaded()
    return build_dashboard_summary()

