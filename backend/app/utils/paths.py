import os
from pathlib import Path
from typing import Optional

IS_VERCEL = bool(os.getenv("VERCEL") or os.getenv("NOW_REGION"))

BACKEND_DIR = Path(__file__).resolve().parents[2]
CHURNIQ_ROOT = BACKEND_DIR.parent

BUNDLED_DATASET_DIR = BACKEND_DIR / "data"
BUNDLED_ARTIFACTS_DIR = BACKEND_DIR / "ml" / "artifacts"

if IS_VERCEL:
    DATASET_DIR = Path("/tmp/churniq/dataset")
    ARTIFACTS_DIR = Path("/tmp/churniq/artifacts")
else:
    DATASET_DIR = CHURNIQ_ROOT / "dataset"
    ARTIFACTS_DIR = BUNDLED_ARTIFACTS_DIR

MODEL_PATH = ARTIFACTS_DIR / "model_pipeline.joblib"
METRICS_PATH = ARTIFACTS_DIR / "model_metrics.json"
DEFAULT_DATASET_FILENAME = "WA_Fn-UseC_-Telco-Customer-Churn.csv"


def ensure_directories() -> None:
    """Create writable runtime directories without failing on read-only serverless mounts."""
    for directory in (DATASET_DIR, ARTIFACTS_DIR):
        try:
            directory.mkdir(parents=True, exist_ok=True)
        except OSError:
            pass


def find_active_dataset() -> Optional[Path]:
    """Locate the active Telco Customer Churn CSV across runtime and bundled locations."""
    ensure_directories()
    search_dirs = [DATASET_DIR]
    if IS_VERCEL:
        search_dirs.extend([BUNDLED_DATASET_DIR, CHURNIQ_ROOT / "dataset"])
    else:
        search_dirs.append(BUNDLED_DATASET_DIR)

    for directory in search_dirs:
        if not directory.exists():
            continue
        preferred = directory / DEFAULT_DATASET_FILENAME
        if preferred.exists() and preferred.is_file():
            return preferred
        csv_files = sorted(directory.glob("*.csv"), key=lambda p: p.stat().st_mtime, reverse=True)
        if csv_files:
            return csv_files[0]

    return None


def get_active_model_path() -> Optional[Path]:
    """Return runtime Joblib model if present, else bundled pre-trained model."""
    if MODEL_PATH.exists():
        return MODEL_PATH
    bundled = BUNDLED_ARTIFACTS_DIR / "model_pipeline.joblib"
    return bundled if bundled.exists() else None


def get_active_metrics_path() -> Optional[Path]:
    """Return runtime metrics JSON if present, else bundled metrics JSON."""
    if METRICS_PATH.exists():
        return METRICS_PATH
    bundled = BUNDLED_ARTIFACTS_DIR / "model_metrics.json"
    return bundled if bundled.exists() else None
