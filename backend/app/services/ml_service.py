import json
from typing import Optional, Dict, Any
from threading import Lock

from app.utils.paths import (
    find_active_dataset,
    get_active_metrics_path,
    get_active_model_path,
)
from ml.train import train_and_save_model
from ml.predict import load_trained_pipeline, predict_single_customer

_model_lock = Lock()
_cached_pipeline = None
_cached_metrics: Optional[Dict[str, Any]] = None


def ensure_model_loaded(force_retrain: bool = False) -> bool:
    """Ensure trained Random Forest pipeline & metrics are loaded into memory."""
    global _cached_pipeline, _cached_metrics

    with _model_lock:
        dataset_path = find_active_dataset()
        if not dataset_path:
            _cached_pipeline = None
            _cached_metrics = None
            return False

        active_model = get_active_model_path()
        active_metrics = get_active_metrics_path()

        if force_retrain or active_model is None or active_metrics is None:
            metrics = train_and_save_model(dataset_path)
            _cached_metrics = metrics
            _cached_pipeline = load_trained_pipeline()
            return _cached_pipeline is not None

        if _cached_pipeline is None:
            try:
                _cached_pipeline = load_trained_pipeline()
            except Exception:
                # Re-train cleanly if cloud Python/scikit-learn version differs from artifact
                metrics = train_and_save_model(dataset_path)
                _cached_metrics = metrics
                _cached_pipeline = load_trained_pipeline()

        if _cached_metrics is None and active_metrics is not None:
            with open(active_metrics, "r", encoding="utf-8") as f:
                _cached_metrics = json.load(f)

        return _cached_pipeline is not None


def get_pipeline():
    if _cached_pipeline is None:
        ensure_model_loaded()
    return _cached_pipeline


def get_metrics() -> Dict[str, Any]:
    if _cached_metrics is None:
        ensure_model_loaded()
    if _cached_metrics is None:
        return {"model_trained": False, "detail": "No dataset loaded yet."}
    return _cached_metrics


def run_prediction(customer_payload: Dict[str, Any]) -> Dict[str, Any]:
    pipeline = get_pipeline()
    if pipeline is None:
        raise RuntimeError(
            "Random Forest model is not trained yet. Please upload the Telco Customer Churn CSV first."
        )
    return predict_single_customer(pipeline, customer_payload)


def retrain_from_active_dataset() -> Dict[str, Any]:
    dataset_path = find_active_dataset()
    if not dataset_path:
        raise FileNotFoundError("No CSV dataset found in dataset directory.")
    ensure_model_loaded(force_retrain=True)
    return get_metrics()

