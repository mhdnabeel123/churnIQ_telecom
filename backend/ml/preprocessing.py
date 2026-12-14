from typing import Tuple, List
import pandas as pd
import numpy as np
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

NUMERIC_FEATURES: List[str] = [
    "SeniorCitizen",
    "tenure",
    "MonthlyCharges",
    "TotalCharges",
]

CATEGORICAL_FEATURES: List[str] = [
    "gender",
    "Partner",
    "Dependents",
    "PhoneService",
    "MultipleLines",
    "InternetService",
    "OnlineSecurity",
    "OnlineBackup",
    "DeviceProtection",
    "TechSupport",
    "StreamingTV",
    "StreamingMovies",
    "Contract",
    "PaperlessBilling",
    "PaymentMethod",
]

FEATURE_COLUMNS: List[str] = NUMERIC_FEATURES + CATEGORICAL_FEATURES
REQUIRED_COLUMNS: List[str] = FEATURE_COLUMNS + ["Churn"]


def load_and_clean_dataframe(csv_path: str) -> pd.DataFrame:
    """Load Telco Customer Churn CSV, validate schema, and clean missing/string numeric values."""
    df = pd.read_csv(csv_path)
    df.columns = [c.strip() for c in df.columns]

    missing_cols = [col for col in REQUIRED_COLUMNS if col not in df.columns]
    if missing_cols:
        raise ValueError(
            f"CSV is missing required Telco Customer Churn columns: {', '.join(missing_cols)}"
        )

    if "customerID" not in df.columns:
        df["customerID"] = [f"CUST-{i + 1:05d}" for i in range(len(df))]

    # Convert TotalCharges from string/whitespace to numeric
    df["TotalCharges"] = pd.to_numeric(df["TotalCharges"], errors="coerce")
    df["MonthlyCharges"] = pd.to_numeric(df["MonthlyCharges"], errors="coerce")
    df["tenure"] = pd.to_numeric(df["tenure"], errors="coerce").fillna(0).astype(int)
    df["SeniorCitizen"] = pd.to_numeric(df["SeniorCitizen"], errors="coerce").fillna(0).astype(int)

    # Fill missing TotalCharges using tenure * MonthlyCharges when available, else median
    missing_tc = df["TotalCharges"].isna()
    if missing_tc.any():
        estimated = df.loc[missing_tc, "tenure"] * df.loc[missing_tc, "MonthlyCharges"]
        df.loc[missing_tc, "TotalCharges"] = estimated
        df["TotalCharges"] = df["TotalCharges"].fillna(df["TotalCharges"].median())

    df["MonthlyCharges"] = df["MonthlyCharges"].fillna(df["MonthlyCharges"].median())

    for col in CATEGORICAL_FEATURES + ["Churn", "customerID"]:
        df[col] = df[col].astype(str).str.strip()

    # Standardize Churn column to Yes / No
    df = df[df["Churn"].isin(["Yes", "No"])].copy()
    if df.empty:
        raise ValueError("Dataset has no valid rows with Churn values ('Yes' or 'No').")

    return df


def split_features_target(df: pd.DataFrame) -> Tuple[pd.DataFrame, pd.Series]:
    """Return X feature matrix and binary y target (1 = Churn Yes, 0 = Churn No)."""
    X = df[FEATURE_COLUMNS].copy()
    y = (df["Churn"] == "Yes").astype(int)
    return X, y


def build_preprocessor() -> ColumnTransformer:
    """Build Scikit-learn ColumnTransformer for numeric scaling and categorical encoding."""
    numeric_transformer = Pipeline(
        steps=[
            ("imputer", SimpleImputer(strategy="median")),
            ("scaler", StandardScaler()),
        ]
    )

    categorical_transformer = Pipeline(
        steps=[
            ("imputer", SimpleImputer(strategy="most_frequent")),
            ("encoder", OneHotEncoder(handle_unknown="ignore", sparse_output=False)),
        ]
    )

    return ColumnTransformer(
        transformers=[
            ("num", numeric_transformer, NUMERIC_FEATURES),
            ("cat", categorical_transformer, CATEGORICAL_FEATURES),
        ],
        remainder="drop",
    )

