from fastapi import APIRouter, HTTPException
from app.services.ml_service import get_metrics, retrain_from_active_dataset

router = APIRouter(prefix="/api", tags=["Model Evaluation"])


@router.get("/model-metrics")
def model_metrics():
    return get_metrics()


@router.get("/feature-importance")
def feature_importance():
    metrics = get_metrics()
    if not metrics.get("model_trained"):
        return {"model_trained": False, "features": []}
    return {
        "model_trained": True,
        "features": metrics.get("feature_importance", []),
    }


@router.post("/retrain")
def retrain_model():
    try:
        return retrain_from_active_dataset()
    except FileNotFoundError as fnf:
        raise HTTPException(status_code=404, detail=str(fnf))
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Retraining failed: {exc}")

