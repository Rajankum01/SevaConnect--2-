import { useState, useEffect, useRef } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { HandHeart, Menu, X, LayoutDashboard, LogOut, ChevronDown } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext.jsx";
import NotificationBell from "./NotificationBell.jsx";
import "./Navbar.css";

const NAV_LINKS = [
  { to: "/", label: "Home" },
  { to: "/services", label: "Services" },
  { to: "/jobs", label: "Jobs" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
];

const DASHBOARD_PATH = {
  user: "/dashboard",
  provider: "/provider/dashboard",
  admin: "/admin/dashboard",
};

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  const closeMenu = () => setOpen(false);

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    toast.success("Logged out");
    navigate("/");
  };

  return (
    <header className={`navbar ${scrolled ? "navbar--scrolled" : ""}`}>
      <div className="container navbar__inner">
        <Link to="/" className="navbar__logo" onClick={closeMenu}>
          <span className="navbar__logo-icon">
            <HandHeart size={20} strokeWidth={2.4} />
          </span>
          SevaConnect
        </Link>

        <nav className="navbar__links navbar__links--desktop">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                "navbar__link" + (isActive ? " navbar__link--active" : "")
              }
              end={link.to === "/"}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="navbar__actions navbar__actions--desktop">
          {user ? (
            <>
            <NotificationBell />
            <div className="navbar__user" ref={menuRef}>
              <button className="navbar__user-btn" onClick={() => setMenuOpen((v) => !v)}>
                <span className="navbar__avatar">{user.name.charAt(0)}</span>
                {user.name.split(" ")[0]}
                <ChevronDown size={15} />
              </button>
              {menuOpen && (
                <div className="navbar__dropdown">
                  <Link to={DASHBOARD_PATH[user.role] || "/"} onClick={() => setMenuOpen(false)}>
                    <LayoutDashboard size={15} /> Dashboard
                  </Link>
                  <button onClick={handleLogout}>
                    <LogOut size={15} /> Logout
                  </button>
                </div>
              )}
            </div>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost">
                Login
              </Link>
              <Link to="/register" className="btn btn-outline">
                Register
              </Link>
              <Link to="/register?role=provider" className="btn btn-primary">
                Get Started
              </Link>
            </>
          )}
        </div>

        {user && (
          <div className="navbar__bell-mobile">
            <NotificationBell />
          </div>
        )}

        <button
          className="navbar__toggle"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Close menu" : "Open menu"}
        >
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {open && (
        <div className="navbar__mobile">
          <nav className="navbar__links">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                onClick={closeMenu}
                className={({ isActive }) =>
                  "navbar__link" + (isActive ? " navbar__link--active" : "")
                }
                end={link.to === "/"}
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
          <div className="navbar__actions">
            {user ? (
              <>
                <Link
                  to={DASHBOARD_PATH[user.role] || "/"}
                  className="btn btn-outline btn-block"
                  onClick={closeMenu}
                >
                  Dashboard
                </Link>
                <button
                  className="btn btn-primary btn-block"
                  onClick={() => {
                    handleLogout();
                    closeMenu();
                  }}
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-outline btn-block" onClick={closeMenu}>
                  Login
                </Link>
                <Link to="/register" className="btn btn-primary btn-block" onClick={closeMenu}>
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
