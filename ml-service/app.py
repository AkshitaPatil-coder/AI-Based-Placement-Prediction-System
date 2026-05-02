import os
from dataclasses import dataclass
from typing import Any, Dict

from flask import Flask, jsonify, request
from flask_cors import CORS
from joblib import load
import numpy as np


@dataclass(frozen=True)
class ModelArtifacts:
    model: Any
    scaler: Any
    features: list[str]


def load_artifacts() -> ModelArtifacts:
    model_path = os.getenv("MODEL_PATH", os.path.join("model", "placement_rf.pkl"))
    scaler_path = os.getenv("SCALER_PATH", os.path.join("model", "scaler.pkl"))
    train_if_missing = os.getenv("TRAIN_IF_MISSING", "true").lower() == "true"

    if train_if_missing and (not os.path.exists(model_path) or not os.path.exists(scaler_path)):
        # Train inside container/dev environment if artifacts are missing.
        import train  # local module

        train.main()

    model = load(model_path)
    scaler = load(scaler_path)
    features = [
        "cgpa",
        "aptitudeScore",
        "communicationScore",
        "internships",
        "projects",
        "hasBacklogs",
    ]
    return ModelArtifacts(model=model, scaler=scaler, features=features)


ARTIFACTS = load_artifacts()

app = Flask(__name__)
CORS(app)


def validate_payload(payload: Dict[str, Any]) -> Dict[str, Any]:
    missing = [f for f in ARTIFACTS.features if f not in payload]
    if missing:
        return {"ok": False, "error": f"Missing fields: {', '.join(missing)}"}

    try:
        cgpa = int(payload["cgpa"])
        aptitude = int(payload["aptitudeScore"])
        comm = int(payload["communicationScore"])
        internships = int(payload["internships"])
        projects = int(payload["projects"])
        has_backlogs = payload["hasBacklogs"]
        if isinstance(has_backlogs, bool):
            has_backlogs = 1 if has_backlogs else 0
        else:
            has_backlogs = int(has_backlogs)
    except Exception:
        return {"ok": False, "error": "Invalid types in payload"}

    if not (0 <= cgpa <= 10):
        return {"ok": False, "error": "cgpa must be between 0 and 10"}
    if not (0 <= aptitude <= 100 and 0 <= comm <= 100):
        return {"ok": False, "error": "scores must be between 0 and 100"}
    if internships < 0 or projects < 0:
        return {"ok": False, "error": "internships/projects must be >= 0"}
    if has_backlogs not in (0, 1):
        return {"ok": False, "error": "hasBacklogs must be boolean/0/1"}

    return {
        "ok": True,
        "values": [cgpa, aptitude, comm, internships, projects, has_backlogs],
    }


@app.get("/health")
def health():
    return jsonify({"status": "ok"})


@app.post("/predict")
def predict():
    payload = request.get_json(silent=True) or {}
    v = validate_payload(payload)
    if not v["ok"]:
        return jsonify({"error": v["error"]}), 400

    X = np.array([v["values"]], dtype=np.float64)
    Xs = ARTIFACTS.scaler.transform(X)
    proba = float(ARTIFACTS.model.predict_proba(Xs)[0, 1])
    label = "PLACED" if proba >= 0.5 else "NOT_PLACED"
    return jsonify({"label": label, "probability": proba})


if __name__ == "__main__":
    port = int(os.getenv("PORT", "5000"))
    app.run(host="0.0.0.0", port=port, debug=False)

