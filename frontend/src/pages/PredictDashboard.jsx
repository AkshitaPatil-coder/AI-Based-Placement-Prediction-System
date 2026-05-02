import { useMemo, useState } from "react";
import { predict } from "../lib/api.js";

function clampInt(v, min, max) {
  const n = Number.parseInt(v, 10);
  if (Number.isNaN(n)) return min;
  return Math.max(min, Math.min(max, n));
}

export default function PredictDashboard() {
  const [form, setForm] = useState({
    cgpa: 8,
    aptitudeScore: 70,
    communicationScore: 65,
    internships: 1,
    projects: 2,
    hasBacklogs: false
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const readiness = useMemo(() => {
    const score =
      form.cgpa * 7 +
      form.aptitudeScore * 0.9 +
      form.communicationScore * 0.6 +
      form.internships * 6 +
      form.projects * 2 -
      (form.hasBacklogs ? 20 : 0);
    return Math.max(0, Math.min(100, Math.round(score / 2)));
  }, [form]);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setResult(null);
    try {
      setLoading(true);
      const resp = await predict(form);
      setResult(resp);
    } catch (err) {
      setError(err.message || "Prediction failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="page">
        <div className="row row--between">
          <div>
            <h2>Predict Dashboard</h2>
            <p className="muted">
              Fill your profile and get placement prediction probability.
            </p>
          </div>
          <div className="pill">Readiness: {readiness}/100</div>
        </div>

        <div className="grid grid--2">
          <div className="card">
            <h3>Inputs</h3>
            {error ? <div className="alert alert--error">{error}</div> : null}

            <form className="form" onSubmit={onSubmit}>
              <div className="grid grid--2">
                <label>
                  CGPA (0-10)
                  <input
                    type="number"
                    value={form.cgpa}
                    min={0}
                    max={10}
                    onChange={(e) =>
                      setForm({ ...form, cgpa: clampInt(e.target.value, 0, 10) })
                    }
                  />
                </label>
                <label>
                  Aptitude (0-100)
                  <input
                    type="number"
                    value={form.aptitudeScore}
                    min={0}
                    max={100}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        aptitudeScore: clampInt(e.target.value, 0, 100)
                      })
                    }
                  />
                </label>
                <label>
                  Communication (0-100)
                  <input
                    type="number"
                    value={form.communicationScore}
                    min={0}
                    max={100}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        communicationScore: clampInt(e.target.value, 0, 100)
                      })
                    }
                  />
                </label>
                <label>
                  Internships
                  <input
                    type="number"
                    value={form.internships}
                    min={0}
                    max={50}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        internships: clampInt(e.target.value, 0, 50)
                      })
                    }
                  />
                </label>
                <label>
                  Projects
                  <input
                    type="number"
                    value={form.projects}
                    min={0}
                    max={50}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        projects: clampInt(e.target.value, 0, 50)
                      })
                    }
                  />
                </label>
                <label className="checkbox">
                  <input
                    type="checkbox"
                    checked={form.hasBacklogs}
                    onChange={(e) =>
                      setForm({ ...form, hasBacklogs: e.target.checked })
                    }
                  />
                  Has backlogs
                </label>
              </div>

              <button className="btn" disabled={loading}>
                {loading ? "Predicting..." : "Predict"}
              </button>
            </form>
          </div>

          <div className="card">
            <h3>Result</h3>
            {!result ? (
              <p className="muted">
                Submit inputs to get prediction from backend.
              </p>
            ) : (
              <div className="result">
                <div
                  className={`badge ${
                    result.label === "PLACED" ? "badge--ok" : "badge--warn"
                  }`}
                >
                  {result.label}
                </div>
                <div className="result__prob">
                  Probability:{" "}
                  <strong>
                    {typeof result.probability === "number"
                      ? `${Math.round(result.probability * 100)}%`
                      : "N/A"}
                  </strong>
                </div>
                <p className="muted">
                  Note: model uses a synthetic dataset for demo purposes. Replace
                  with real data for production.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

