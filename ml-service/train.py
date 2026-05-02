import os
import json
import numpy as np
import pandas as pd
from joblib import dump
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import classification_report, roc_auc_score


def generate_synthetic_dataset(n: int = 5000, seed: int = 42) -> pd.DataFrame:
    rng = np.random.default_rng(seed)

    cgpa = rng.integers(4, 11, size=n)  # 4..10
    aptitude = rng.integers(0, 101, size=n)
    communication = rng.integers(0, 101, size=n)
    internships = rng.integers(0, 6, size=n)  # 0..5
    projects = rng.integers(0, 9, size=n)  # 0..8
    has_backlogs = rng.integers(0, 2, size=n)  # 0/1

    # A realistic-ish scoring function for placement probability
    score = (
        (cgpa - 4) / 6 * 0.35
        + aptitude / 100 * 0.30
        + communication / 100 * 0.20
        + np.minimum(internships, 3) / 3 * 0.10
        + np.minimum(projects, 5) / 5 * 0.10
        - has_backlogs * 0.20
    )
    score = np.clip(score + rng.normal(0, 0.05, size=n), 0, 1)
    placed = (score >= 0.55).astype(int)

    return pd.DataFrame(
        {
            "cgpa": cgpa,
            "aptitudeScore": aptitude,
            "communicationScore": communication,
            "internships": internships,
            "projects": projects,
            "hasBacklogs": has_backlogs,
            "placed": placed,
        }
    )


def main():
    model_path = os.getenv("MODEL_PATH", os.path.join("model", "placement_rf.pkl"))
    scaler_path = os.getenv("SCALER_PATH", os.path.join("model", "scaler.pkl"))
    meta_path = os.path.join(os.path.dirname(model_path), "model_meta.json")

    os.makedirs(os.path.dirname(model_path), exist_ok=True)

    df = generate_synthetic_dataset()
    X = df.drop(columns=["placed"])
    y = df["placed"]

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )

    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled = scaler.transform(X_test)

    model = RandomForestClassifier(
        n_estimators=400,
        max_depth=None,
        min_samples_split=4,
        min_samples_leaf=2,
        random_state=42,
        n_jobs=-1,
        class_weight="balanced_subsample",
    )
    model.fit(X_train_scaled, y_train)

    proba = model.predict_proba(X_test_scaled)[:, 1]
    auc = roc_auc_score(y_test, proba)
    report = classification_report(y_test, (proba >= 0.5).astype(int), output_dict=True)

    dump(model, model_path)
    dump(scaler, scaler_path)

    with open(meta_path, "w", encoding="utf-8") as f:
        json.dump(
            {
                "features": list(X.columns),
                "roc_auc": float(auc),
                "notes": "Synthetic dataset RandomForest + StandardScaler; for demo/interviews.",
            },
            f,
            indent=2,
        )

    print(f"Saved model to: {model_path}")
    print(f"Saved scaler to: {scaler_path}")
    print(f"ROC-AUC: {auc:.4f}")


if __name__ == "__main__":
    main()

