import { useState } from "react";
import { Mail, Phone, MapPin, Send, CheckCircle2 } from "lucide-react";
import "./Contact.css";

const Contact = () => {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [sent, setSent] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // NOTE: wire this up to POST /api/contact once the backend route exists.
    setSent(true);
    setForm({ name: "", email: "", message: "" });
  };

  return (
    <div className="contact-page">
      <section className="page-hero">
        <div className="container">
          <h1>Get in touch</h1>
          <p>Questions, feedback, or partnership ideas — we'd love to hear from you.</p>
        </div>
      </section>

      <section className="section">
        <div className="container contact-layout">
          <div className="contact-info">
            <div className="contact-info__item">
              <span className="contact-info__icon">
                <Mail size={18} />
              </span>
              <div>
                <h3>Email</h3>
                <p>support@sevaconnect.in</p>
              </div>
            </div>
            <div className="contact-info__item">
              <span className="contact-info__icon">
                <Phone size={18} />
              </span>
              <div>
                <h3>Phone</h3>
                <p>+91 98765 43210</p>
              </div>
            </div>
            <div className="contact-info__item">
              <span className="contact-info__icon">
                <MapPin size={18} />
              </span>
              <div>
                <h3>Address</h3>
                <p>Bettiah, West Champaran, Bihar</p>
              </div>
            </div>
          </div>

          <form className="contact-form card" onSubmit={handleSubmit}>
            {sent && (
              <div className="contact-form__success">
                <CheckCircle2 size={18} />
                Thanks — your message has been sent. We'll get back to you soon.
              </div>
            )}

            <div className="form-field">
              <label htmlFor="name">Full name</label>
              <input
                id="name"
                name="name"
                type="text"
                required
                value={form.name}
                onChange={handleChange}
                placeholder="Your name"
              />
            </div>

            <div className="form-field">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                name="email"
                type="email"
                required
                value={form.email}
                onChange={handleChange}
                placeholder="you@example.com"
              />
            </div>

            <div className="form-field">
              <label htmlFor="message">Message</label>
              <textarea
                id="message"
                name="message"
                required
                rows={5}
                value={form.message}
                onChange={handleChange}
                placeholder="How can we help?"
              />
            </div>

            <button type="submit" className="btn btn-primary btn-block">
              <Send size={16} /> Send Message
            </button>
          </form>
        </div>
      </section>
    </div>
  );
};

export default Contact;
