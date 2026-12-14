from fastapi import APIRouter, HTTPException
from app.schemas.customer import CustomerPredictionInput
from app.services.ml_service import run_prediction

router = APIRouter(prefix="/api", tags=["Prediction"])


@router.post("/predict")
def predict_churn(payload: CustomerPredictionInput):
    try:
        return run_prediction(payload.model_dump())
    except RuntimeError as re:
        raise HTTPException(status_code=400, detail=str(re))
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Prediction error: {exc}")

