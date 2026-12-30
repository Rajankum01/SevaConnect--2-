import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { User, Mail, Phone, Lock, MapPin, UserPlus, AlertCircle } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext.jsx";
import "./Auth.css";

const Register = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { register } = useAuth();
  const initialRole = searchParams.get("role") === "provider" ? "provider" : "user";

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    location: "",
    role: initialRole,
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (form.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);
    try {
      const user = await register(form);
      toast.success(`Welcome to SevaConnect, ${user.name.split(" ")[0]}!`);
      navigate("/");
    } catch (err) {
      const message = err.response?.data?.message || "Could not register. Please try again.";
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card auth-card--wide card">
        <div className="auth-card__head">
          <span className="auth-card__icon">
            <UserPlus size={20} />
          </span>
          <h1>Create your account</h1>
          <p>Join SevaConnect as a user or list your services as a provider.</p>
        </div>

        {error && (
          <div className="auth-error">
            <AlertCircle size={16} /> {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="role-toggle">
            <button
              type="button"
              className={`role-toggle__opt ${form.role === "user" ? "role-toggle__opt--active" : ""}`}
              onClick={() => setForm({ ...form, role: "user" })}
            >
              I need a service
            </button>
            <button
              type="button"
              className={`role-toggle__opt ${form.role === "provider" ? "role-toggle__opt--active" : ""}`}
              onClick={() => setForm({ ...form, role: "provider" })}
            >
              I provide a service
            </button>
          </div>

          <div className="form-row">
            <div className="form-field">
              <label htmlFor="name">Full name</label>
              <div className="form-field__with-icon">
                <User size={16} />
                <input
                  id="name"
                  name="name"
                  type="text"
                  required
                  placeholder="Your name"
                  value={form.name}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="form-field">
              <label htmlFor="phone">Phone</label>
              <div className="form-field__with-icon">
                <Phone size={16} />
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  required
                  placeholder="98765 43210"
                  value={form.phone}
                  onChange={handleChange}
                />
              </div>
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="email">Email</label>
            <div className="form-field__with-icon">
              <Mail size={16} />
              <input
                id="email"
                name="email"
                type="email"
                required
                placeholder="you@example.com"
                value={form.email}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="location">Location</label>
            <div className="form-field__with-icon">
              <MapPin size={16} />
              <input
                id="location"
                name="location"
                type="text"
                required
                placeholder="City / Area"
                value={form.location}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-field">
              <label htmlFor="password">Password</label>
              <div className="form-field__with-icon">
                <Lock size={16} />
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  placeholder="••••••••"
                  value={form.password}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="form-field">
              <label htmlFor="confirmPassword">Confirm password</label>
              <div className="form-field__with-icon">
                <Lock size={16} />
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  required
                  placeholder="••••••••"
                  value={form.confirmPassword}
                  onChange={handleChange}
                />
              </div>
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
            {loading ? "Creating account..." : "Create Account"}
          </button>
        </form>

        <p className="auth-switch">
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
