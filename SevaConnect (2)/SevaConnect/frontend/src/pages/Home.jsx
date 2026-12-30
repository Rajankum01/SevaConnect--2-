import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, MapPin, ArrowRight, ShieldCheck, Clock, Users } from "lucide-react";
import { CATEGORIES } from "../data/categories.js";
import Avatar from "../components/Avatar.jsx";
import { getPhotoForName } from "../utils/providerDisplay.js";
import "./Home.css";

const STATS = [
  { label: "Verified providers", value: "500+" },
  { label: "Localities covered", value: "40+" },
  { label: "Requests completed", value: "12k+" },
];

const Home = () => {
  const navigate = useNavigate();
  const [keyword, setKeyword] = useState("");
  const [location, setLocation] = useState("");

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (keyword.trim()) params.set("q", keyword.trim());
    if (location.trim()) params.set("location", location.trim());
    navigate(`/services?${params.toString()}`);
  };

  return (
    <div className="home">
      {/* ---------------- Hero ---------------- */}
      <section className="hero">
        <div className="hero__glow" aria-hidden="true" />
        <div className="container hero__inner">
          <div className="hero__copy">
            <span className="hero__eyebrow">Local help, without the guesswork</span>
            <h1>
              Find local help.
              <br />
              <span className="text-gradient">Get things done.</span>
            </h1>
            <p className="hero__sub">
              Discover trusted local services, find opportunities, and connect
              with your community — all in one place.
            </p>

            <form className="search-card" onSubmit={handleSearch}>
              <div className="search-card__field">
                <Search size={19} className="search-card__icon" />
                <input
                  type="text"
                  placeholder="What service do you need?"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                />
              </div>
              <div className="search-card__divider" />
              <div className="search-card__field">
                <MapPin size={19} className="search-card__icon" />
                <input
                  type="text"
                  placeholder="Enter your location"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                />
              </div>
              <button type="submit" className="btn btn-primary search-card__btn">
                Search Services
              </button>
            </form>

            <div className="hero__cta-row">
              <button className="btn btn-outline" onClick={() => navigate("/services")}>
                Explore Services <ArrowRight size={16} />
              </button>
              <div className="hero__stats">
                {STATS.map((s) => (
                  <div key={s.label} className="hero__stat">
                    <strong>{s.value}</strong>
                    <span>{s.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="hero__panel" aria-hidden="true">
            <div className="hero__panel-card hero__panel-card--main">
              <div className="hero__panel-row">
                <Avatar name="Raj Kumar" src={getPhotoForName("Raj Kumar")} size={56} />
                <div>
                  <strong>Raj Kumar</strong>
                  <p>Electrician · West Champaran</p>
                </div>
              </div>
              <div className="hero__panel-rating">⭐ 4.8 · 125 Reviews</div>
              <span className="badge badge-verified">
                <ShieldCheck size={13} /> Verified
              </span>
            </div>
            <div className="hero__panel-card hero__panel-card--float-1">
              <Clock size={16} /> Booking confirmed in 4 min
            </div>
            <div className="hero__panel-card hero__panel-card--float-2">
              <Users size={16} /> 500+ trusted providers nearby
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- Categories ---------------- */}
      <section className="section">
        <div className="container">
          <div className="section-head">
            <h2>Popular categories</h2>
            <p>Whatever needs fixing, finding, or arranging — start here.</p>
          </div>

          <div className="category-grid">
            {CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              return (
                <button
                  key={cat.slug}
                  className="category-card card"
                  onClick={() => navigate(`/services?category=${cat.slug}`)}
                >
                  <span className="category-card__icon">
                    <Icon size={22} />
                  </span>
                  <div className="category-card__body">
                    <h3>{cat.name}</h3>
                    <p>{cat.description}</p>
                    <span className="category-card__count">
                      {cat.providerCount} providers
                    </span>
                  </div>
                  <ArrowRight size={18} className="category-card__arrow" />
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ---------------- How it works ---------------- */}
      <section className="section how">
        <div className="container how__inner">
          <div className="section-head" style={{ margin: 0 }}>
            <h2>How SevaConnect works</h2>
            <p>Three simple steps between you and a trusted local hand.</p>
          </div>
          <div className="how__steps">
            <div className="how__step">
              <span className="how__step-num">1</span>
              <h3>Search your need</h3>
              <p>Tell us what you're looking for and where — a service or a job.</p>
            </div>
            <div className="how__step">
              <span className="how__step-num">2</span>
              <h3>Compare & choose</h3>
              <p>Browse verified providers with ratings, pricing and experience, then pick who fits best.</p>
            </div>
            <div className="how__step">
              <span className="how__step-num">3</span>
              <h3>Get it done</h3>
              <p>Book directly, track status from your dashboard, and rate the experience once it's complete.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- CTA ---------------- */}
      <section className="section cta-band">
        <div className="container cta-band__inner">
          <div>
            <h2>Are you a skilled professional?</h2>
            <p>List your services on SevaConnect and start getting requests from your locality today.</p>
          </div>
          <button className="btn btn-primary" onClick={() => navigate("/register?role=provider")}>
            Join as a Provider <ArrowRight size={16} />
          </button>
        </div>
      </section>
    </div>
  );
};

export default Home;
