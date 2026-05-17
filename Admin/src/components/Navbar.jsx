import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const links = [
  { label: "Dashboard", to: "/dashboard" },
  { label: "Hospitals", to: "/hospitals" },
  { label: "Doctors", to: "/doctors" },
  { label: "Patients", to: "/patients" },
  { label: "Model Training", to: "/model-training" }
];

const Navbar = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <aside className="sidebar">
      <div className="brand-block">
        <span className="brand-mark">FL</span>
        <div>
          <strong>HealthFL</strong>
          <small>Admin Console</small>
        </div>
      </div>

      <nav className="side-nav">
        {links.map((link) => (
          <NavLink key={link.to} to={link.to}>
            {link.label}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <span>{user?.fullname || user?.username}</span>
        <button className="ghost-button" type="button" onClick={handleLogout}>
          Logout
        </button>
      </div>
    </aside>
  );
};

export default Navbar;
