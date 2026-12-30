import { Link } from "react-router-dom";
import { HandHeart, Mail, Phone, MapPin, Facebook, Instagram, Twitter } from "lucide-react";
import "./Footer.css";

const Footer = () => {
  const year = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="container footer__grid">
        <div className="footer__brand">
          <div className="footer__logo">
            <span className="footer__logo-icon">
              <HandHeart size={20} strokeWidth={2.4} />
            </span>
            SevaConnect
          </div>
          <p>
            One platform for local services, jobs, community help and useful
            information — built to make everyday help easy to find.
          </p>
          <div className="footer__social">
            <a href="#" aria-label="Facebook"><Facebook size={18} /></a>
            <a href="#" aria-label="Instagram"><Instagram size={18} /></a>
            <a href="#" aria-label="Twitter"><Twitter size={18} /></a>
          </div>
        </div>

        <div className="footer__col">
          <h4>Explore</h4>
          <ul>
            <li><Link to="/services">Find Services</Link></li>
            <li><Link to="/jobs">Local Jobs</Link></li>
          </ul>
        </div>

        <div className="footer__col">
          <h4>Company</h4>
          <ul>
            <li><Link to="/about">About Us</Link></li>
            <li><Link to="/contact">Contact</Link></li>
            <li><Link to="/register?role=provider">Become a Provider</Link></li>
            <li><Link to="/privacy">Privacy Policy</Link></li>
          </ul>
        </div>

        <div className="footer__col">
          <h4>Get in touch</h4>
          <ul className="footer__contact">
            <li><Mail size={16} /> support@sevaconnect.in</li>
            <li><Phone size={16} /> +91 98765 43210</li>
            <li><MapPin size={16} /> Bettiah, West Champaran, Bihar</li>
          </ul>
        </div>
      </div>

      <div className="footer__bottom">
        <div className="container footer__bottom-inner">
          <p>© {year} SevaConnect. All rights reserved.</p>
          <p>Built as a Diploma CSE final-year project.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
