import { useNavigate } from "react-router-dom";
import { loadAuth } from "../lib/storage.js";

export default function Home() {
  const nav = useNavigate();
  const auth = loadAuth();
  return (
    <div className="container">
      <section className="hero">
        <div>
          <h1>AI-Based Placement Prediction System</h1>
          <p className="muted">
            Random Forest model served via ML microservice. Secure Spring Boot
            backend with JWT. Clean React UI for MCA interview demos.
          </p>
          <div className="row">
            <button
              className="btn"
              onClick={() => nav(auth?.token ? "/predict" : "/register")}
            >
              {auth?.token ? "Go to Predict" : "Get Started"}
            </button>
            <button className="btn btn--ghost" onClick={() => nav("/about")}>
              Learn More
            </button>
          </div>
        </div>
        <div className="card card--glass">
          <div className="kpi">
            <div className="kpi__label">Secure Auth</div>
            <div className="kpi__value">JWT + Roles</div>
          </div>
          <div className="kpi">
            <div className="kpi__label">Model</div>
            <div className="kpi__value">Random Forest</div>
          </div>
          <div className="kpi">
            <div className="kpi__label">Architecture</div>
            <div className="kpi__value">Microservices</div>
          </div>
        </div>
      </section>
    </div>
  );
}

