import { useState } from "react";
import { X } from "lucide-react";
import toast from "react-hot-toast";
import api from "../services/api.js";
import "./BookingModal.css";

// Booking request form shown in a modal when a logged-in user clicks
// "Request" on a provider/service card.
const BookingModal = ({ service, onClose, onSuccess }) => {
  const [form, setForm] = useState({
    date: "",
    time: "",
    address: "",
    description: "",
    contactNumber: "",
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post("/bookings", { service: service.id || service._id, ...form });
      toast.success("Booking request sent!");
      onSuccess?.();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not send the booking request.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-card__head">
          <h3>Request {service.title || service.categoryLabel}</h3>
          <button className="modal-card__close" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-field">
              <label htmlFor="date">Preferred date</label>
              <input
                id="date"
                name="date"
                type="date"
                required
                value={form.date}
                onChange={handleChange}
              />
            </div>
            <div className="form-field">
              <label htmlFor="time">Preferred time</label>
              <input
                id="time"
                name="time"
                type="time"
                required
                value={form.time}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="address">Address</label>
            <input
              id="address"
              name="address"
              type="text"
              required
              placeholder="Where should the provider come?"
              value={form.address}
              onChange={handleChange}
            />
          </div>

          <div className="form-field">
            <label htmlFor="contactNumber">Contact number</label>
            <input
              id="contactNumber"
              name="contactNumber"
              type="tel"
              required
              placeholder="Your phone number"
              value={form.contactNumber}
              onChange={handleChange}
            />
          </div>

          <div className="form-field">
            <label htmlFor="description">Describe the problem</label>
            <textarea
              id="description"
              name="description"
              rows={3}
              placeholder="e.g. Fan not working in the living room"
              value={form.description}
              onChange={handleChange}
            />
          </div>

          <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
            {loading ? "Sending request..." : "Send Booking Request"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default BookingModal;
