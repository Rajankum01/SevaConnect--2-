import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, Volume2, VolumeX } from "lucide-react";
import toast from "react-hot-toast";
import api from "../services/api.js";
import { useAuth } from "../context/AuthContext.jsx";
import { playBellSound, unlockAudio } from "../utils/notificationSound.js";
import "./NotificationBell.css";

const POLL_MS = 5000;
const SOUND_KEY = "sevaconnect_bell_sound";

const DASHBOARD_PATH = {
  user: "/dashboard",
  provider: "/provider/dashboard",
  admin: "/admin/dashboard",
};

const timeAgo = (iso) => {
  const mins = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} hr ago`;
  return `${Math.floor(hrs / 24)} day ago`;
};

const NotificationBell = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [unread, setUnread] = useState(0);
  const [open, setOpen] = useState(false);
  const [ringing, setRinging] = useState(false);
  const [soundOn, setSoundOn] = useState(() => localStorage.getItem(SOUND_KEY) !== "off");
  const wrapRef = useRef(null);
  const seenIds = useRef(null);
  const soundOnRef = useRef(soundOn);
  const ringTimer = useRef(null);

  const ring = () => {
    setRinging(false);
    requestAnimationFrame(() => setRinging(true));
    clearTimeout(ringTimer.current);
    ringTimer.current = setTimeout(() => setRinging(false), 2000);
  };

  const toggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    soundOnRef.current = next;
    localStorage.setItem(SOUND_KEY, next ? "on" : "off");
    if (next) playBellSound();
  };

  const fetchNotifications = async () => {
    try {
      const { data } = await api.get("/notifications");
      setItems(data.notifications);
      setUnread(data.unreadCount);

      if (seenIds.current === null) {
        seenIds.current = new Set(data.notifications.map((n) => n._id));
        if (data.unreadCount > 0) ring();
        return;
      }
      const fresh = data.notifications.filter((n) => !n.isRead && !seenIds.current.has(n._id));
      if (fresh.length > 0) {
        fresh.forEach((n) => {
          seenIds.current.add(n._id);
          toast(n.message, { icon: "🔔" });
        });
        ring();
        if (soundOnRef.current) playBellSound();
        window.dispatchEvent(new Event("sevaconnect:notification"));
      }
    } catch (err) {
      console.error("Notification fetch failed:", err.response?.status, err.message);
    }
  };

  useEffect(() => {
    if (!user) return;
    seenIds.current = null;
    fetchNotifications();
    const timer = setInterval(fetchNotifications, POLL_MS);
    const onVisible = () => {
      if (document.visibilityState === "visible") fetchNotifications();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [user?._id]);

  useEffect(() => {
    const unlock = () => unlockAudio();
    window.addEventListener("pointerdown", unlock, { once: true });
    window.addEventListener("keydown", unlock, { once: true });
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
      clearTimeout(ringTimer.current);
    };
  }, []);

  useEffect(() => {
    const onClickOutside = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  const markAllRead = async () => {
    setItems((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setUnread(0);
    try {
      await api.put("/notifications/read-all");
    } catch {
      /* ignore */
    }
  };

  const handleClick = async (n) => {
    if (!n.isRead) {
      setItems((prev) => prev.map((x) => (x._id === n._id ? { ...x, isRead: true } : x)));
      setUnread((c) => Math.max(0, c - 1));
      api.put(`/notifications/${n._id}/read`).catch(() => { });
    }
    setOpen(false);
    navigate(DASHBOARD_PATH[user.role] || "/");
  };

  if (!user) return null;

  return (
    <div className="bell" ref={wrapRef}>
      <button
        className={`bell__btn ${ringing ? "bell__btn--ring" : ""}`}
        onClick={() => setOpen((v) => !v)}
        aria-label={`Notifications${unread ? ` (${unread} unread)` : ""}`}
      >
        <Bell size={19} />
        {unread > 0 && <span className="bell__badge">{unread > 9 ? "9+" : unread}</span>}
      </button>

      {open && (
        <div className="bell__panel">
          <div className="bell__head">
            <strong>Notifications</strong>
            <div className="bell__tools">
              <button className="bell__sound" onClick={toggleSound} aria-label="Toggle sound">
                {soundOn ? <Volume2 size={16} /> : <VolumeX size={16} />}
              </button>
              {unread > 0 && (
                <button className="bell__mark" onClick={markAllRead}>
                  Mark all read
                </button>
              )}
            </div>
          </div>

          {items.length === 0 ? (
            <p className="bell__empty">No notifications yet.</p>
          ) : (
            <ul className="bell__list">
              {items.map((n) => (
                <li key={n._id}>
                  <button
                    className={`bell__item ${n.isRead ? "" : "bell__item--unread"}`}
                    onClick={() => handleClick(n)}
                  >
                    <span>{n.message}</span>
                    <small>{timeAgo(n.createdAt)}</small>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
};

export default NotificationBell;