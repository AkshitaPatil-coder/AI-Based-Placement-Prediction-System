import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { register } from "../lib/api.js";

export default function Register() {
  const nav = useNavigate();
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: ""
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (form.fullName.trim().length < 2) return setError("Enter full name.");
    if (!form.email.includes("@")) return setError("Enter a valid email.");
    if (form.password.length < 8) return setError("Password must be 8+ chars.");

    try {
      setLoading(true);
      await register(form);
      nav("/predict");
    } catch (err) {
      setError(err.message || "Register failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="auth">
        <div className="card">
          <h2>Create account</h2>
          <p className="muted">Register to access prediction dashboard.</p>

          {error ? <div className="alert alert--error">{error}</div> : null}

          <form onSubmit={onSubmit} className="form">
            <label>
              Full name
              <input
                value={form.fullName}
                onChange={(e) =>
                  setForm({ ...form, fullName: e.target.value })
                }
                placeholder="Your Name"
              />
            </label>
            <label>
              Email
              <input
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="name@example.com"
              />
            </label>
            <label>
              Password
              <input
                type="password"
                value={form.password}
                onChange={(e) =>
                  setForm({ ...form, password: e.target.value })
                }
                placeholder="********"
              />
            </label>
            <button className="btn" disabled={loading}>
              {loading ? "Creating..." : "Register"}
            </button>
          </form>

          <p className="muted">
            Already have an account? <Link to="/login">Login</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

