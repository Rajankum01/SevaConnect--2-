import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Search,
  ClipboardList,
  Star,
  MapPin,
  Calendar,
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../services/api.js";
import Avatar from "../components/Avatar.jsx";
import { getPhotoForName } from "../utils/providerDisplay.js";
import { useAuth } from "../context/AuthContext.jsx";
import DashboardLayout from "../layouts/DashboardLayout.jsx";
import StatCard from "../components/StatCard.jsx";
import { Skeleton } from "../components/Skeleton.jsx";
import "./UserDashboard.css";

const STATUS_CLASS = {
  Pending: "status--pending",
  Accepted: "status--accepted",
  "In Progress": "status--progress",
  Completed: "status--completed",
  Cancelled: "status--cancelled",
};

const UserDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchBookings = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const { data } = await api.get("/bookings/my");
      setBookings(data.bookings);
    } catch (err) {
      toast.error("Could not load your bookings.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
    // Refresh quietly when the bell receives a new notification
    const refresh = () => fetchBookings(true);
    window.addEventListener("sevaconnect:notification", refresh);
    return () => window.removeEventListener("sevaconnect:notification", refresh);
  }, []);

  const cancelBooking = async (id) => {
    try {
      await api.put(`/bookings/${id}/status`, { status: "Cancelled" });
      toast.success("Booking cancelled");
      fetchBookings();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not cancel this booking.");
    }
  };

  const stats = {
    total: bookings.length,
    pending: bookings.filter((b) => b.status === "Pending").length,
    completed: bookings.filter((b) => b.status === "Completed").length,
  };

  const navItems = [
    { label: "Dashboard", icon: LayoutDashboard, active: true, onClick: () => {} },
    { label: "Find Services", icon: Search, onClick: () => navigate("/services") },
    { label: "My Bookings", icon: ClipboardList, onClick: () => {} },
  ];

  return (
    <DashboardLayout title={`Welcome back, ${user?.name?.split(" ")[0]}`} navItems={navItems}>
      <div className="stat-grid">
        <StatCard icon={ClipboardList} label="Total Bookings" value={stats.total} />
        <StatCard icon={Calendar} label="Pending Requests" value={stats.pending} />
        <StatCard icon={Star} label="Completed Services" value={stats.completed} />
      </div>

      <div className="dash-card card">
        <h2>Recent bookings</h2>

        {loading ? (
          <div className="dash-skeleton-list">
            <Skeleton />
            <Skeleton />
            <Skeleton />
          </div>
        ) : bookings.length === 0 ? (
          <div className="empty-state">
            <p>You haven't booked any services yet.</p>
            <button className="btn btn-primary" onClick={() => navigate("/services")}>
              Browse Services
            </button>
          </div>
        ) : (
          <div className="booking-table">
            {bookings.map((b) => (
              <div key={b._id} className="booking-row">
                {b.provider?.name && (
                  <Avatar
                    name={b.provider.name}
                    src={b.provider.profileImage || getPhotoForName(b.provider.name)}
                    size={44}
                  />
                )}
                <div className="booking-row__main">
                  <strong>{b.service?.title || "Service"}</strong>
                  {b.provider?.name && <p className="booking-row__provider">by {b.provider.name}</p>}
                  <p>
                    <MapPin size={13} /> {b.address}
                  </p>
                  <p>
                    <Calendar size={13} /> {new Date(b.date).toLocaleDateString("en-IN")} · {b.time}
                  </p>
                </div>
                <span className={`status-pill ${STATUS_CLASS[b.status]}`}>{b.status}</span>
                {["Pending", "Accepted"].includes(b.status) && (
                  <button className="btn btn-outline btn-sm" onClick={() => cancelBooking(b._id)}>
                    Cancel
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default UserDashboard;
