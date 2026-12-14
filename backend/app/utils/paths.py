from pathlib import Path
from typing import Optional

BACKEND_DIR = Path(__file__).resolve().parents[2]
CHURNIQ_ROOT = BACKEND_DIR.parent
DATASET_DIR = CHURNIQ_ROOT / "dataset"
ARTIFACTS_DIR = BACKEND_DIR / "ml" / "artifacts"

MODEL_PATH = ARTIFACTS_DIR / "model_pipeline.joblib"
METRICS_PATH = ARTIFACTS_DIR / "model_metrics.json"
DEFAULT_DATASET_FILENAME = "WA_Fn-UseC_-Telco-Customer-Churn.csv"


def ensure_directories() -> None:
    DATASET_DIR.mkdir(parents=True, exist_ok=True)
    ARTIFACTS_DIR.mkdir(parents=True, exist_ok=True)


def find_active_dataset() -> Optional[Path]:
    """Locate the Telco Customer Churn CSV in the dataset directory."""
    ensure_directories()
    preferred = DATASET_DIR / DEFAULT_DATASET_FILENAME
    if preferred.exists() and preferred.is_file():
        return preferred

    csv_files = sorted(DATASET_DIR.glob("*.csv"), key=lambda p: p.stat().st_mtime, reverse=True)
    return csv_files[0] if csv_files else None

