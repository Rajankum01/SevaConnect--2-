import { Link } from "react-router-dom";
import { LogOut, HandHeart } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import NotificationBell from "../components/NotificationBell.jsx";
import "./DashboardLayout.css";

// Shared shell for User / Provider / Admin dashboards.
// `navItems`: [{ label, icon: LucideIcon, active?: boolean }]
const DashboardLayout = ({ title, navItems, children }) => {
  const { user, logout } = useAuth();

  return (
    <div className="dash">
      <aside className="dash__sidebar">
        <Link to="/" className="dash__logo">
          <span className="dash__logo-icon">
            <HandHeart size={18} />
          </span>
          SevaConnect
        </Link>

        <nav className="dash__nav">
          {navItems.map((item) => (
            <button
              key={item.label}
              className={`dash__nav-item ${item.active ? "dash__nav-item--active" : ""}`}
              onClick={item.onClick}
            >
              <item.icon size={17} />
              {item.label}
            </button>
          ))}
        </nav>

        <button className="dash__logout" onClick={logout}>
          <LogOut size={17} /> Logout
        </button>
      </aside>

      <div className="dash__main">
        <header className="dash__header">
          <h1>{title}</h1>
          <div className="dash__header-user">
            <NotificationBell />
            <span className="dash__avatar">{user?.name?.charAt(0)}</span>
            {user?.name}
          </div>
        </header>
        <div className="dash__content">{children}</div>
      </div>
    </div>
  );
};

export default DashboardLayout;
