import shutil
from pathlib import Path
from fastapi import APIRouter, File, HTTPException, Query, UploadFile

from app.services.data_service import get_dataframe, query_customers
from app.services.ml_service import ensure_model_loaded
from app.utils.paths import DATASET_DIR, DEFAULT_DATASET_FILENAME, ensure_directories
from ml.preprocessing import load_and_clean_dataframe

router = APIRouter(prefix="/api", tags=["Customers & Upload"])


@router.get("/customers")
def list_customers(
    page: int = Query(1, ge=1),
    page_size: int = Query(15, ge=1, le=20000),
    search: str = Query(""),
    churn: str = Query("all"),
    sort_by: str = Query("customerID"),
    sort_order: str = Query("asc"),
):
    return query_customers(
        page=page,
        page_size=page_size,
        search=search,
        churn=churn,
        sort_by=sort_by,
        sort_order=sort_order,
    )


@router.post("/upload")
async def upload_dataset(file: UploadFile = File(...)):
    if not file.filename or not file.filename.lower().endswith(".csv"):
        raise HTTPException(status_code=400, detail="Only .csv files are supported.")

    ensure_directories()
    temp_path = DATASET_DIR / f"_upload_{Path(file.filename).name}"
    target_path = DATASET_DIR / DEFAULT_DATASET_FILENAME

    try:
        with open(temp_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)

        # Validate & clean before promoting
        cleaned_df = load_and_clean_dataframe(str(temp_path))
        shutil.move(str(temp_path), str(target_path))

        get_dataframe(force_reload=True)
        ensure_model_loaded(force_retrain=True)

        from app.services.ml_service import get_metrics

        metrics = get_metrics()
        acc_pct = round(float(metrics.get("accuracy", 0)) * 100, 2)

        return {
            "status": "success",
            "filename": target_path.name,
            "rows_loaded": int(len(cleaned_df)),
            "accuracy_pct": acc_pct,
        }
    except ValueError as ve:
        if temp_path.exists():
            temp_path.unlink(missing_ok=True)
        raise HTTPException(status_code=400, detail=str(ve))
    except Exception as exc:
        if temp_path.exists():
            temp_path.unlink(missing_ok=True)
        raise HTTPException(status_code=500, detail=f"Failed to process CSV: {exc}")

