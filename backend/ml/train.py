import json
from pathlib import Path
from typing import Dict, Any

import joblib
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    confusion_matrix,
    classification_report,
)
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline

from app.utils.paths import (
    ARTIFACTS_DIR,
    IS_VERCEL,
    MODEL_PATH,
    METRICS_PATH,
    ensure_directories,
)
from ml.preprocessing import (
    load_and_clean_dataframe,
    split_features_target,
    build_preprocessor,
    NUMERIC_FEATURES,
    CATEGORICAL_FEATURES,
)


def _format_feature_name(raw_name: str) -> str:
    if raw_name.startswith("num__"):
        return raw_name.replace("num__", "", 1)
    if raw_name.startswith("cat__"):
        cleaned = raw_name.replace("cat__", "", 1)
        for col in CATEGORICAL_FEATURES:
            prefix = f"{col}_"
            if cleaned.startswith(prefix):
                val = cleaned[len(prefix):]
                return f"{col}: {val}"
        return cleaned
    return raw_name


def train_and_save_model(csv_path: Path) -> Dict[str, Any]:
    """Train Random Forest Classifier on 80:20 split and persist model + evaluation metrics."""
    ensure_directories()

    df = load_and_clean_dataframe(str(csv_path))
    X, y = split_features_target(df)

    X_train, X_test, y_train, y_test = train_test_split(
        X,
        y,
        test_size=0.20,
        random_state=42,
        stratify=y,
    )

    preprocessor = build_preprocessor()
    classifier = RandomForestClassifier(
        n_estimators=200,
        max_depth=12,
        min_samples_split=5,
        min_samples_leaf=2,
        random_state=42,
        n_jobs=(1 if IS_VERCEL else -1),
    )

    pipeline = Pipeline(
        steps=[
            ("preprocessor", preprocessor),
            ("classifier", classifier),
        ]
    )

    pipeline.fit(X_train, y_train)
    y_pred = pipeline.predict(X_test)

    acc = float(accuracy_score(y_test, y_pred))
    prec = float(precision_score(y_test, y_pred, zero_division=0))
    rec = float(recall_score(y_test, y_pred, zero_division=0))
    f1 = float(f1_score(y_test, y_pred, zero_division=0))
    cm = confusion_matrix(y_test, y_pred).tolist()
    report_dict = classification_report(
        y_test, y_pred, target_names=["No Churn (0)", "Churn (1)"], output_dict=True, zero_division=0
    )

    classification_rows = []
    for label in ["No Churn (0)", "Churn (1)", "macro avg", "weighted avg"]:
        if label in report_dict:
            entry = report_dict[label]
            classification_rows.append(
                {
                    "label": label,
                    "precision": round(float(entry["precision"]), 4),
                    "recall": round(float(entry["recall"]), 4),
                    "f1_score": round(float(entry["f1-score"]), 4),
                    "support": int(entry["support"]),
                }
            )

    # Extract feature importances
    fitted_pre = pipeline.named_steps["preprocessor"]
    fitted_rf = pipeline.named_steps["classifier"]
    feature_names = fitted_pre.get_feature_names_out()
    importances = fitted_rf.feature_importances_

    feature_importance_list = sorted(
        [
            {
                "feature": _format_feature_name(str(name)),
                "importance": round(float(imp), 5),
            }
            for name, imp in zip(feature_names, importances)
        ],
        key=lambda x: x["importance"],
        reverse=True,
    )

    metrics_payload: Dict[str, Any] = {
        "model_trained": True,
        "algorithm": "RandomForestClassifier (200 trees, max_depth=12)",
        "dataset_file": csv_path.name,
        "total_rows": int(len(df)),
        "train_size": int(len(X_train)),
        "test_size": int(len(X_test)),
        "accuracy": round(acc, 4),
        "precision": round(prec, 4),
        "recall": round(rec, 4),
        "f1_score": round(f1, 4),
        "confusion_matrix": cm,
        "classification_report": classification_rows,
        "feature_importance": feature_importance_list[:20],
    }

    joblib.dump(pipeline, MODEL_PATH)
    with open(METRICS_PATH, "w", encoding="utf-8") as f:
        json.dump(metrics_payload, f, indent=2)

    return metrics_payload


if __name__ == "__main__":
    from app.utils.paths import find_active_dataset

    ds = find_active_dataset()
    if not ds:
        print("No Telco Customer Churn CSV found in churniq/dataset/.")
    else:
        res = train_and_save_model(ds)
        print(
            f"Trained Random Forest on {res['total_rows']} rows | "
            f"Accuracy: {res['accuracy'] * 100:.2f}% | "
            f"Precision: {res['precision'] * 100:.2f}% | "
            f"Recall: {res['recall'] * 100:.2f}% | "
            f"F1: {res['f1_score'] * 100:.2f}%"
        )

