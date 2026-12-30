import { HandHeart, ShieldCheck, Users, Sparkles } from "lucide-react";
import "./About.css";

const VALUES = [
  {
    icon: ShieldCheck,
    title: "Trust first",
    text: "Every provider is verified before they can list services, so you always know who's showing up.",
  },
  {
    icon: Users,
    title: "Community driven",
    text: "Built around real neighbourhood needs — from local services to job listings.",
  },
  {
    icon: Sparkles,
    title: "Simple by design",
    text: "No clutter, no confusion. Search, compare, book — done in a few taps.",
  },
];

const About = () => {
  return (
    <div className="about-page">
      <section className="page-hero">
        <div className="container">
          <span className="about-hero__icon">
            <HandHeart size={22} />
          </span>
          <h1>Local help, made simple</h1>
          <p>
            SevaConnect brings local services, jobs, and community help
            together in one trusted platform.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container about-story">
          <div className="section-head">
            <h2>Why we built SevaConnect</h2>
            <p>
              Finding a reliable electrician or plumber nearby often means
              asking around and hoping for the best. SevaConnect replaces that
              guesswork with verified profiles, ratings, and a simple booking
              flow — so getting help locally feels as easy as ordering food
              online.
            </p>
          </div>
        </div>
      </section>

      <section className="section how" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="section-head">
            <h2>What we stand for</h2>
            <p>The principles behind every feature we build.</p>
          </div>
          <div className="about-values">
            {VALUES.map((v) => {
              const Icon = v.icon;
              return (
                <div key={v.title} className="about-value card">
                  <span className="about-value__icon">
                    <Icon size={20} />
                  </span>
                  <h3>{v.title}</h3>
                  <p>{v.text}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;
