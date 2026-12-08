import { useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import "./NavBar.css";

export default function NavBar() {
  const { user, token, role, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to={token ? (role === "doctor" ? "/doctor" : "/book") : "/"} className="navbar-brand">
          <span className="brand-dot" />
          MediSlot
        </Link>

        <nav className="navbar-links">
          {!token && (
            <Link to="/" className="nav-link">
              Login
            </Link>
          )}
          {token && role !== "doctor" && (
            <>
              <Link to="/book" className="nav-link">
                Book Appointment
              </Link>
              <Link to="/my-appointments" className="nav-link">
                My Appointments
              </Link>
            </>
          )}
          {token && role === "doctor" && (
            <Link to="/doctor" className="nav-link">
              Doctor Panel
            </Link>
          )}
        </nav>

        {token && (
          <div className="navbar-user">
            <span className="user-badge">
              {user?.name} ({role})
            </span>
            <button type="button" onClick={handleLogout} className="logout-btn">
              Logout
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
