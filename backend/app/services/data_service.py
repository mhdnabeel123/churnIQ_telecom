from typing import Dict, Any, Optional, List
import pandas as pd

from app.utils.paths import find_active_dataset
from app.services.ml_service import get_pipeline, get_metrics
from ml.preprocessing import load_and_clean_dataframe, FEATURE_COLUMNS

_cached_df: Optional[pd.DataFrame] = None
_cached_path: Optional[str] = None


def get_dataframe(force_reload: bool = False) -> Optional[pd.DataFrame]:
    global _cached_df, _cached_path
    dataset_path = find_active_dataset()
    if not dataset_path:
        _cached_df = None
        _cached_path = None
        return None

    path_str = str(dataset_path)
    if force_reload or _cached_df is None or _cached_path != path_str:
        _cached_df = load_and_clean_dataframe(path_str)
        _cached_path = path_str

    return _cached_df


def _group_churn(df: pd.DataFrame, column: str, key_name: str, order: Optional[List[str]] = None):
    grouped = (
        df.groupby([column, "Churn"])
        .size()
        .unstack(fill_value=0)
    )
    if "Yes" not in grouped.columns:
        grouped["Yes"] = 0
    if "No" not in grouped.columns:
        grouped["No"] = 0

    categories = order if order else list(grouped.index)
    rows = []
    for cat in categories:
        if cat not in grouped.index:
            continue
        active = int(grouped.loc[cat, "No"])
        churned = int(grouped.loc[cat, "Yes"])
        total = active + churned
        churn_rate = round((churned / total) * 100, 1) if total else 0.0
        display_label = str(cat).replace(" (automatic)", " (auto)")
        rows.append(
            {
                key_name: display_label,
                "active": active,
                "churned": churned,
                "churnRate": churn_rate,
            }
        )
    return rows


def build_dashboard_summary() -> Dict[str, Any]:
    df = get_dataframe()
    if df is None:
        return {
            "dataset_loaded": False,
            "is_sample": False,
            "message": "IBM Telco Customer Churn CSV not found. Upload the dataset to initialize ChurnIQ.",
        }

    total = int(len(df))
    churned = int((df["Churn"] == "Yes").sum())
    active = total - churned
    churn_rate = round((churned / total) * 100, 1) if total else 0.0
    avg_monthly = round(float(df["MonthlyCharges"].mean()), 2) if total else 0.0
    avg_tenure = round(float(df["tenure"].mean()), 1) if total else 0.0

    metrics = get_metrics()
    model_accuracy = (
        round(float(metrics["accuracy"]) * 100, 1)
        if metrics.get("model_trained") and metrics.get("accuracy") is not None
        else None
    )

    # Tenure buckets
    tenure_bins = [
        ("0-12m", 0, 12),
        ("13-24m", 13, 24),
        ("25-48m", 25, 48),
        ("49-72m", 49, 1000),
    ]
    tenure_dist = []
    for label, lo, hi in tenure_bins:
        sub = df[(df["tenure"] >= lo) & (df["tenure"] <= hi)]
        ch = int((sub["Churn"] == "Yes").sum())
        act = int(len(sub) - ch)
        tenure_dist.append({"range": label, "active": act, "churned": ch, "total": act + ch})

    # Monthly charges buckets
    charge_bins = [
        ("$0-35", 0, 35),
        ("$35-65", 35.0001, 65),
        ("$65-90", 65.0001, 90),
        ("$90+", 90.0001, 1e9),
    ]
    charges_dist = []
    for label, lo, hi in charge_bins:
        sub = df[(df["MonthlyCharges"] >= lo) & (df["MonthlyCharges"] <= hi)]
        ch = int((sub["Churn"] == "Yes").sum())
        act = int(len(sub) - ch)
        charges_dist.append({"bracket": label, "active": act, "churned": ch})

    # High-risk customers scored with actual trained Random Forest pipeline
    pipeline = get_pipeline()
    scored_df = df.copy()
    if pipeline is not None:
        probs = pipeline.predict_proba(scored_df[FEATURE_COLUMNS])[:, 1]
        scored_df["risk_score"] = (probs * 100).round(1)
    else:
        scored_df["risk_score"] = 0.0

    top_risk = (
        scored_df.sort_values(by=["risk_score", "MonthlyCharges"], ascending=[False, False])
        .head(10)
        .to_dict(orient="records")
    )

    return {
        "dataset_loaded": True,
        "is_sample": False,
        "dataset_name": find_active_dataset().name if find_active_dataset() else "Telco CSV",
        "kpis": {
            "total_customers": total,
            "churned_customers": churned,
            "active_customers": active,
            "churn_rate": churn_rate,
            "model_accuracy": model_accuracy,
            "avg_monthly_charges": avg_monthly,
            "avg_tenure": avg_tenure,
        },
        "churn_distribution": [
            {"name": "Active (Retained)", "value": active, "color": "#3B82F6"},
            {"name": "Churned", "value": churned, "color": "#F43F5E"},
        ],
        "tenure_distribution": tenure_dist,
        "contract_churn": _group_churn(
            df, "Contract", "contract", ["Month-to-month", "One year", "Two year"]
        ),
        "internet_churn": _group_churn(
            df, "InternetService", "service", ["Fiber optic", "DSL", "No"]
        ),
        "monthly_charges_churn": charges_dist,
        "payment_method_churn": _group_churn(
            df,
            "PaymentMethod",
            "method",
            [
                "Electronic check",
                "Mailed check",
                "Bank transfer (automatic)",
                "Credit card (automatic)",
            ],
        ),
        "gender_distribution": _group_churn(df, "gender", "gender", ["Male", "Female"]),
        "high_risk_customers": top_risk,
    }


def query_customers(
    page: int = 1,
    page_size: int = 15,
    search: str = "",
    churn: str = "all",
    sort_by: str = "customerID",
    sort_order: str = "asc",
) -> Dict[str, Any]:
    df = get_dataframe()
    if df is None:
        return {"customers": [], "total": 0, "page": page, "page_size": page_size}

    filtered = df
    if search:
        q = search.strip().lower()
        mask = (
            filtered["customerID"].str.lower().str.contains(q, na=False)
            | filtered["Contract"].str.lower().str.contains(q, na=False)
            | filtered["InternetService"].str.lower().str.contains(q, na=False)
            | filtered["PaymentMethod"].str.lower().str.contains(q, na=False)
        )
        filtered = filtered[mask]

    if churn in ("Yes", "No"):
        filtered = filtered[filtered["Churn"] == churn]

    allowed_sort = {
        "customerID",
        "gender",
        "tenure",
        "Contract",
        "InternetService",
        "MonthlyCharges",
        "TotalCharges",
        "Churn",
    }
    if sort_by in allowed_sort:
        ascending = sort_order.lower() != "desc"
        filtered = filtered.sort_values(by=sort_by, ascending=ascending, kind="mergesort")

    total = int(len(filtered))
    start = max(0, (page - 1) * page_size)
    end = start + page_size
    page_df = filtered.iloc[start:end]

    return {
        "customers": page_df.to_dict(orient="records"),
        "total": total,
        "page": page,
        "page_size": page_size,
    }

