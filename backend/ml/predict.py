from typing import Dict, Any, List
import joblib
import pandas as pd

from app.utils.paths import get_active_model_path
from ml.preprocessing import FEATURE_COLUMNS


def load_trained_pipeline():
    model_path = get_active_model_path()
    if model_path is None or not model_path.exists():
        return None
    return joblib.load(model_path)


def _derive_key_factors(customer: Dict[str, Any]) -> List[str]:
    factors = []
    if customer.get("Contract") == "Month-to-month":
        factors.append("Month-to-month contract")
    elif customer.get("Contract") == "Two year":
        factors.append("Two-year contract stability")

    tenure = int(customer.get("tenure", 0))
    if tenure <= 6:
        factors.append("Early tenure (<= 6 months)")
    elif tenure >= 36:
        factors.append("Long-term tenure (36+ months)")

    if customer.get("InternetService") == "Fiber optic":
        factors.append("Fiber optic service tier")
    if customer.get("PaymentMethod") == "Electronic check":
        factors.append("Electronic check billing")
    if customer.get("OnlineSecurity") == "No" and customer.get("TechSupport") == "No":
        factors.append("No Online Security or Tech Support")
    if float(customer.get("MonthlyCharges", 0)) >= 80:
        factors.append("High monthly spend ($80+)")

    return factors[:5]


def _recommend_action(customer: Dict[str, Any], churn_prob: float) -> str:
    if churn_prob >= 65:
        if customer.get("Contract") == "Month-to-month":
            return (
                "Immediate retention outreach: offer a 15–20% discount to transition onto a "
                "1-year contract and bundle complimentary Tech Support & Online Security."
            )
        return (
            "Assign to priority retention specialist: conduct proactive satisfaction review, "
            "offer loyalty bill credit, and migrate billing to automatic payment."
        )
    if churn_prob >= 40:
        return (
            "Moderate watch: enroll subscriber in automated billing incentive and send "
            "personalized add-on bundle offer (Security / Backup)."
        )
    return (
        "Healthy retention outlook: maintain standard engagement and consider cross-selling "
        "value-added streaming or device protection tiers."
    )


def predict_single_customer(pipeline, customer_data: Dict[str, Any]) -> Dict[str, Any]:
    """Run Random Forest predict_proba for a single customer record."""
    row = {col: customer_data[col] for col in FEATURE_COLUMNS}
    df_input = pd.DataFrame([row])

    probs = pipeline.predict_proba(df_input)[0]
    # Class 1 is Churn = Yes
    churn_prob = float(probs[1]) * 100.0
    retention_prob = float(probs[0]) * 100.0
    pred_label = "Churn" if churn_prob >= 50.0 else "Stay"

    if churn_prob >= 65.0:
        risk_level = "High"
    elif churn_prob >= 35.0:
        risk_level = "Moderate"
    else:
        risk_level = "Low"

    return {
        "prediction": pred_label,
        "churn_probability": round(churn_prob, 2),
        "retention_probability": round(retention_prob, 2),
        "risk_level": risk_level,
        "recommended_action": _recommend_action(customer_data, churn_prob),
        "key_factors": _derive_key_factors(customer_data),
    }

