export default function About() {
  return (
    <div className="container">
      <div className="page">
        <h2>About</h2>
        <p className="muted">
          This project demonstrates a production-style full stack AI system:
          React frontend, Spring Boot backend with JWT + role-based access, a
          separate Flask ML microservice hosting a trained Random Forest model,
          and MySQL for persistence.
        </p>
        <div className="grid">
          <div className="card">
            <h3>Why microservices?</h3>
            <p className="muted">
              ML inference is isolated from business APIs to allow independent
              scaling, deployment, and model iteration.
            </p>
          </div>
          <div className="card">
            <h3>Security</h3>
            <p className="muted">
              Backend endpoints are protected with JWT. Roles are modeled as
              USER / ADMIN to demonstrate enterprise patterns.
            </p>
          </div>
          <div className="card">
            <h3>Data</h3>
            <p className="muted">
              Users and prediction history are persisted in MySQL for audit and
              analytics.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

