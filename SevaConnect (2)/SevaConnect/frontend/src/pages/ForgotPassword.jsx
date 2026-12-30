import { useState } from "react";
import { Link } from "react-router-dom";
import { Mail, KeyRound, AlertCircle, CheckCircle2 } from "lucide-react";
import api from "../services/api.js";
import "./Auth.css";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [resetUrl, setResetUrl] = useState("");
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { data } = await api.post("/auth/forgot-password", { email });
      setSent(true);
      // Demo-only: no email service is wired up, so the reset link is
      // shown directly here. In production this would be emailed instead.
      setResetUrl(data.resetUrl || "");
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card card">
        <div className="auth-card__head">
          <span className="auth-card__icon">
            <KeyRound size={20} />
          </span>
          <h1>Forgot your password?</h1>
          <p>Enter your email and we'll help you reset it.</p>
        </div>

        {error && (
          <div className="auth-error">
            <AlertCircle size={16} /> {error}
          </div>
        )}

        {sent ? (
          <div className="auth-success">
            <CheckCircle2 size={16} />
            <div>
              <p>If that email is registered, a reset link has been generated.</p>
              {resetUrl && (
                <p className="auth-demo-note">
                  Demo mode (no email service configured) — use this link directly:
                  <br />
                  <Link to={resetUrl.replace(window.location.origin, "")}>{resetUrl}</Link>
                </p>
              )}
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="form-field">
              <label htmlFor="email">Email</label>
              <div className="form-field__with-icon">
                <Mail size={16} />
                <input
                  id="email"
                  type="email"
                  required
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
              {loading ? "Sending..." : "Send Reset Link"}
            </button>
          </form>
        )}

        <p className="auth-switch">
          Remembered your password? <Link to="/login">Back to login</Link>
        </p>
      </div>
    </div>
  );
};

export default ForgotPassword;
