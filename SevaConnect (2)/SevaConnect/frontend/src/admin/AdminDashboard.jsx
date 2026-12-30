import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  Users,
  Wrench,
  ClipboardList,
  Briefcase,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../services/api.js";
import DashboardLayout from "../layouts/DashboardLayout.jsx";
import StatCard from "../components/StatCard.jsx";
import { Skeleton } from "../components/Skeleton.jsx";
import "./AdminDashboard.css";

const TABS = ["Overview", "Users"];

const AdminDashboard = () => {
  const [tab, setTab] = useState("Overview");
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [roleFilter, setRoleFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  const loadStats = async () => {
    try {
      const { data } = await api.get("/admin/stats");
      setStats(data.stats);
    } catch (err) {
      toast.error("Could not load platform stats.");
    }
  };

  const loadUsers = async () => {
    try {
      const params = roleFilter !== "all" ? { role: roleFilter } : {};
      const { data } = await api.get("/admin/users", { params });
      setUsers(data.users);
    } catch (err) {
      toast.error("Could not load users.");
    }
  };

  useEffect(() => {
    setLoading(true);
    Promise.all([loadStats(), loadUsers()]).finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (tab === "Users") loadUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roleFilter, tab]);

  const deleteUser = async (id) => {
    try {
      await api.delete(`/admin/users/${id}`);
      toast.success("User removed");
      setUsers((prev) => prev.filter((u) => u._id !== id));
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not delete this user.");
    }
  };

  const toggleVerify = async (u) => {
    try {
      const { data } = await api.put(`/admin/users/${u._id}/verify`, {
        isVerified: !u.isVerified,
      });
      toast.success("Verification updated");
      setUsers((prev) => prev.map((x) => (x._id === u._id ? data.user : x)));
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not update verification.");
    }
  };

  const maxBookingCount = stats
    ? Math.max(...stats.bookingsByStatus.map((b) => b.count), 1)
    : 1;

  const navItems = TABS.map((t) => ({
    label: t,
    icon: t === "Overview" ? LayoutDashboard : Users,
    active: tab === t,
    onClick: () => setTab(t),
  }));

  return (
    <DashboardLayout title={`Admin · ${tab}`} navItems={navItems}>
      {tab === "Overview" && (
        <>
          {loading || !stats ? (
            <div className="stat-grid">
              <Skeleton style={{ minHeight: 90 }} />
              <Skeleton style={{ minHeight: 90 }} />
              <Skeleton style={{ minHeight: 90 }} />
            </div>
          ) : (
            <>
              <div className="stat-grid stat-grid--wide">
                <StatCard icon={Users} label="Total Users" value={stats.totalUsers} />
                <StatCard icon={Wrench} label="Total Providers" value={stats.totalProviders} />
                <StatCard icon={ClipboardList} label="Total Services" value={stats.totalServices} />
                <StatCard icon={ShieldCheck} label="Pending Verification" value={stats.pendingVerification} />
                <StatCard icon={ClipboardList} label="Total Bookings" value={stats.totalBookings} />
                <StatCard icon={Briefcase} label="Total Jobs" value={stats.totalJobs} />
              </div>

              <div className="dash-card card">
                <h2>Bookings by status</h2>
                <div className="bar-chart">
                  {stats.bookingsByStatus.length === 0 ? (
                    <p className="bar-chart__empty">No bookings yet.</p>
                  ) : (
                    stats.bookingsByStatus.map((b) => (
                      <div key={b._id} className="bar-chart__row">
                        <span className="bar-chart__label">{b._id}</span>
                        <div className="bar-chart__track">
                          <div
                            className="bar-chart__fill"
                            style={{ width: `${(b.count / maxBookingCount) * 100}%` }}
                          />
                        </div>
                        <span className="bar-chart__count">{b.count}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </>
          )}
        </>
      )}

      {tab === "Users" && (
        <div className="dash-card card">
          <div className="dash-card__head">
            <h2>Manage Users</h2>
            <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
              <option value="all">All Roles</option>
              <option value="user">Users</option>
              <option value="provider">Providers</option>
              <option value="admin">Admins</option>
            </select>
          </div>

          {loading ? (
            <Skeleton style={{ minHeight: 200 }} />
          ) : users.length === 0 ? (
            <div className="empty-state">
              <p>No users found.</p>
            </div>
          ) : (
            <div className="user-table">
              {users.map((u) => (
                <div key={u._id} className="user-row">
                  <div className="user-row__main">
                    <span className="user-row__avatar">{u.name.charAt(0)}</span>
                    <div>
                      <strong>{u.name}</strong>
                      <p>{u.email} · {u.location}</p>
                    </div>
                  </div>
                  <span className="badge user-row__role">{u.role}</span>
                  {u.role === "provider" && (
                    <button
                      className={`btn btn-sm ${u.isVerified ? "btn-outline" : "btn-primary"}`}
                      onClick={() => toggleVerify(u)}
                    >
                      {u.isVerified ? "Verified" : "Verify"}
                    </button>
                  )}
                  {u.role !== "admin" && (
                    <button className="icon-btn" onClick={() => deleteUser(u._id)} aria-label="Delete">
                      <Trash2 size={16} />
                    </button>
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

export default AdminDashboard;
