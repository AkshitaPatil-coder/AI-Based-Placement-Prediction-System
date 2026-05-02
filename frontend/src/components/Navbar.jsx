import { NavLink, useNavigate } from "react-router-dom";
import { loadAuth } from "../lib/storage.js";
import { logout } from "../lib/api.js";

export default function Navbar() {
  const nav = useNavigate();
  const auth = loadAuth();

  return (
    <header className="nav">
      <div className="container nav__inner">
        <div className="brand" onClick={() => nav("/")}>
          Placement AI
        </div>
        <nav className="nav__links">
          <NavLink to="/" end>
            Home
          </NavLink>
          <NavLink to="/predict">Predict</NavLink>
          <NavLink to="/about">About</NavLink>
          {!auth ? (
            <>
              <NavLink to="/login">Login</NavLink>
              <NavLink to="/register" className="btn btn--sm">
                Register
              </NavLink>
            </>
          ) : (
            <button
              className="btn btn--sm btn--ghost"
              onClick={() => {
                logout();
                nav("/login");
              }}
            >
              Logout
            </button>
          )}
        </nav>
      </div>
    </header>
  );
}

