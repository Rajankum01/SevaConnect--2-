import { useEffect, useState } from "react";
import { X, Star, MapPin, ShieldCheck, Briefcase, IndianRupee } from "lucide-react";
import api from "../services/api.js";
import { CATEGORIES } from "../data/categories.js";
import Avatar from "./Avatar.jsx";
import { getProviderInfo } from "../utils/providerDisplay.js";
import "./BookingModal.css";
import "./ProviderProfileModal.css";

// Popup opened from "View Profile" on a provider card.
// Shows provider + service details and the reviews customers have left.
const ProviderProfileModal = ({ service, onClose, onRequest }) => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const provider = service.provider || {};
  const providerId = provider._id || provider.id;
  const info = getProviderInfo(service);
  const categoryName = CATEGORIES.find((c) => c.slug === service.category)?.name || service.category;

  useEffect(() => {
    if (!providerId) {
      setLoading(false);
      return;
    }
    const controller = new AbortController();
    api
      .get(`/reviews/provider/${providerId}`, { signal: controller.signal })
      .then(({ data }) => setReviews(data.reviews || []))
      .catch(() => setReviews([]))
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, [providerId]);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card card profile-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-card__head">
          <h3>Provider profile</h3>
          <button className="modal-card__close" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div className="profile-modal__top">
          <Avatar name={info.name} src={info.photo} size={72} />
          <div>
            <h2>{info.name}</h2>
            <p>{service.title}</p>
            <div className="profile-modal__badges">
              {categoryName && <span className="badge">{categoryName}</span>}
              {(service.isVerified || provider.isVerified) && (
                <span className="badge badge-verified">
                  <ShieldCheck size={12} /> Verified
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="profile-modal__stats">
          <div>
            <Star size={16} className="star" />
            <strong>{service.avgRating || "New"}</strong>
            <span>{service.reviewCount ? `${service.reviewCount} reviews` : "No reviews yet"}</span>
          </div>
          <div>
            <Briefcase size={16} />
            <strong>{service.experience || "New provider"}</strong>
            <span>Experience</span>
          </div>
          <div>
            <IndianRupee size={16} />
            <strong>{service.price}</strong>
            <span>Starting price</span>
          </div>
        </div>

        <p className="profile-modal__loc">
          <MapPin size={15} /> {service.location || provider.location}
        </p>

        {service.description && (
          <div className="profile-modal__section">
            <h4>About this service</h4>
            <p>{service.description}</p>
          </div>
        )}

        <div className="profile-modal__section">
          <h4>Customer reviews</h4>
          {loading ? (
            <p className="profile-modal__muted">Loading reviews...</p>
          ) : reviews.length === 0 ? (
            <p className="profile-modal__muted">No written reviews yet.</p>
          ) : (
            <ul className="profile-modal__reviews">
              {reviews.map((r) => (
                <li key={r._id}>
                  <div className="profile-modal__review-head">
                    <strong>{r.user?.name || "Customer"}</strong>
                    <span>
                      <Star size={13} className="star" /> {r.rating}
                    </span>
                  </div>
                  {r.comment && <p>{r.comment}</p>}
                </li>
              ))}
            </ul>
          )}
        </div>
        {onRequest && (
          <button
            className="btn btn-primary btn-block"
            onClick={() => {
              onClose();
              onRequest(service);
            }}
          >
            Request this service
          </button>
        )}
      </div>
    </div>
  );
};

export default ProviderProfileModal;
