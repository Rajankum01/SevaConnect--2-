import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  Wrench,
  ClipboardList,
  Wallet,
  Plus,
  MapPin,
  Calendar,
  Trash2,
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../services/api.js";
import { CATEGORIES } from "../data/categories.js";
import { useAuth } from "../context/AuthContext.jsx";
import DashboardLayout from "../layouts/DashboardLayout.jsx";
import StatCard from "../components/StatCard.jsx";
import { Skeleton } from "../components/Skeleton.jsx";
import "./ProviderDashboard.css";

const TABS = ["Overview", "My Services", "Booking Requests"];

const STATUS_FLOW = ["Pending", "Accepted", "In Progress", "Completed", "Cancelled"];

const STATUS_CLASS = {
  Pending: "status--pending",
  Accepted: "status--accepted",
  "In Progress": "status--progress",
  Completed: "status--completed",
  Cancelled: "status--cancelled",
};

const emptyServiceForm = {
  title: "",
  category: "electrician",
  description: "",
  price: "",
  location: "",
  experience: "",
};

const ProviderDashboard = () => {
  const { user } = useAuth();
  const [tab, setTab] = useState("Overview");

  const [services, setServices] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyServiceForm);
  const [saving, setSaving] = useState(false);

  const loadAll = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const [svcRes, bookRes] = await Promise.all([
        api.get("/services/provider/mine"),
        api.get("/bookings/provider"),
      ]);
      setServices(svcRes.data.services);
      setBookings(bookRes.data.bookings);
    } catch (err) {
      toast.error("Could not load your dashboard data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
    // Refresh quietly when the bell receives a new notification
    const refresh = () => loadAll(true);
    window.addEventListener("sevaconnect:notification", refresh);
    return () => window.removeEventListener("sevaconnect:notification", refresh);
  }, []);

  const handleAddService = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post("/services", { ...form, price: Number(form.price) });
      toast.success("Service added!");
      setForm(emptyServiceForm);
      setShowForm(false);
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not add the service.");
    } finally {
      setSaving(false);
    }
  };

  const deleteService = async (id) => {
    try {
      await api.delete(`/services/${id}`);
      toast.success("Service removed");
      setServices((prev) => prev.filter((s) => s._id !== id));
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not delete this service.");
    }
  };

  const updateStatus = async (bookingId, status) => {
    try {
      await api.put(`/bookings/${bookingId}/status`, { status });
      toast.success(`Booking marked as ${status}`);
      setBookings((prev) => prev.map((b) => (b._id === bookingId ? { ...b, status } : b)));
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not update the booking.");
    }
  };

  const pendingCount = bookings.filter((b) => b.status === "Pending").length;
  const completedBookings = bookings.filter((b) => b.status === "Completed");
  const earnings = completedBookings.reduce((sum, b) => sum + (b.service?.price || 0), 0);

  const navItems = [
    { label: "Overview", icon: LayoutDashboard, active: tab === "Overview", onClick: () => setTab("Overview") },
    { label: "My Services", icon: Wrench, active: tab === "My Services", onClick: () => setTab("My Services") },
    { label: "Booking Requests", icon: ClipboardList, active: tab === "Booking Requests", onClick: () => setTab("Booking Requests") },
  ];

  return (
    <DashboardLayout title={`${tab} · ${user?.name?.split(" ")[0]}`} navItems={navItems}>
      {tab === "Overview" && (
        <>
          <div className="stat-grid">
            <StatCard icon={Wrench} label="My Services" value={services.length} />
            <StatCard icon={ClipboardList} label="Pending Requests" value={pendingCount} />
            <StatCard icon={Wallet} label="Earnings (Completed)" value={`₹${earnings}`} />
          </div>
          <div className="dash-card card">
            <h2>Recent booking requests</h2>
            {loading ? (
              <Skeleton style={{ minHeight: 120 }} />
            ) : bookings.length === 0 ? (
              <div className="empty-state">
                <p>No booking requests yet.</p>
              </div>
            ) : (
              <div className="booking-table">
                {bookings.slice(0, 5).map((b) => (
                  <div key={b._id} className="booking-row">
                    <div className="booking-row__main">
                      <strong>{b.user?.name}</strong>
                      <p>{b.service?.title}</p>
                    </div>
                    <span className={`status-pill ${STATUS_CLASS[b.status]}`}>
                      {b.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}

      {tab === "My Services" && (
        <div className="dash-card card">
          <div className="dash-card__head">
            <h2>My Services</h2>
            <button className="btn btn-primary btn-sm" onClick={() => setShowForm((v) => !v)}>
              <Plus size={15} /> {showForm ? "Cancel" : "Add Service"}
            </button>
          </div>

          {showForm && (
            <form className="service-form" onSubmit={handleAddService}>
              <div className="form-row">
                <div className="form-field">
                  <label>Title</label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label>Category</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-field">
                <label>Description</label>
                <textarea
                  rows={3}
                  required
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>

              <div className="form-row">
                <div className="form-field">
                  <label>Starting price (₹)</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label>Location</label>
                  <input
                    type="text"
                    required
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-field">
                <label>Experience (optional)</label>
                <input
                  type="text"
                  placeholder="e.g. 5+ Years"
                  value={form.experience}
                  onChange={(e) => setForm({ ...form, experience: e.target.value })}
                />
              </div>

              <button type="submit" className="btn btn-primary btn-block" disabled={saving}>
                {saving ? "Saving..." : "Save Service"}
              </button>
            </form>
          )}

          {loading ? (
            <Skeleton style={{ minHeight: 120, marginTop: 16 }} />
          ) : services.length === 0 ? (
            <div className="empty-state">
              <p>You haven't listed any services yet.</p>
            </div>
          ) : (
            <div className="service-list">
              {services.map((s) => (
                <div key={s._id} className="service-row">
                  <div>
                    <strong>{s.title}</strong>
                    <p>
                      {s.category} · ₹{s.price} · {s.location}
                    </p>
                  </div>
                  <div className="service-row__meta">
                    <span className={`badge ${s.isVerified ? "badge-verified" : ""}`}>
                      {s.isVerified ? "Verified" : "Pending verification"}
                    </span>
                    <button className="icon-btn" onClick={() => deleteService(s._id)} aria-label="Delete">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === "Booking Requests" && (
        <div className="dash-card card">
          <h2>Booking Requests</h2>
          {loading ? (
            <Skeleton style={{ minHeight: 120 }} />
          ) : bookings.length === 0 ? (
            <div className="empty-state">
              <p>No booking requests yet.</p>
            </div>
          ) : (
            <div className="booking-table">
              {bookings.map((b) => (
                <div key={b._id} className="booking-row booking-row--wrap">
                  <div className="booking-row__main">
                    <strong>{b.user?.name}</strong>
                    <p>{b.service?.title}</p>
                    <p>
                      <MapPin size={13} /> {b.address}
                    </p>
                    <p>
                      <Calendar size={13} /> {new Date(b.date).toLocaleDateString("en-IN")} · {b.time}
                    </p>
                  </div>

                  {b.status === "Pending" ? (
                    <div className="booking-row__actions">
                      <button className="btn btn-outline btn-sm" onClick={() => updateStatus(b._id, "Cancelled")}>
                        Reject
                      </button>
                      <button className="btn btn-primary btn-sm" onClick={() => updateStatus(b._id, "Accepted")}>
                        Accept
                      </button>
                    </div>
                  ) : (
                    <select
                      className="status-select"
                      value={b.status}
                      onChange={(e) => updateStatus(b._id, e.target.value)}
                    >
                      {STATUS_FLOW.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </DashboardLayout>
  );
};

export default ProviderDashboard;
