import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, MapPin, Star, ShieldCheck, SlidersHorizontal } from "lucide-react";
import toast from "react-hot-toast";
import { CATEGORIES } from "../data/categories.js";
import api from "../services/api.js";
import { useAuth } from "../context/AuthContext.jsx";
import { SkeletonList } from "../components/Skeleton.jsx";
import BookingModal from "../components/BookingModal.jsx";
import ProviderProfileModal from "../components/ProviderProfileModal.jsx";
import Pagination from "../components/Pagination.jsx";
import ProviderMap from "../components/ProviderMap.jsx";
import Avatar from "../components/Avatar.jsx";
import { getProviderInfo } from "../utils/providerDisplay.js";
import "./Services.css";

const SORT_OPTIONS = [
  { value: "rating", label: "Highest Rated" },
  { value: "price-low", label: "Price: Low to High" },
  { value: "price-high", label: "Price: High to Low" },
];

const Services = () => {
  const [searchParams] = useSearchParams();
  const { user } = useAuth();

  const [keyword, setKeyword] = useState(searchParams.get("q") || "");
  const [location, setLocation] = useState(searchParams.get("location") || "");
  const [category, setCategory] = useState(searchParams.get("category") || "all");
  const [minRating, setMinRating] = useState(0);
  const [maxPrice, setMaxPrice] = useState(500);
  const [sortBy, setSortBy] = useState("rating");

  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [bookingTarget, setBookingTarget] = useState(null);
  const [profileTarget, setProfileTarget] = useState(null);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [view, setView] = useState("list"); // "list" | "map"

  useEffect(() => {
    const controller = new AbortController();

    const fetchServices = async () => {
      setLoading(true);
      setError("");
      try {
        const params = { page, limit: 6 };
        if (keyword.trim()) params.q = keyword.trim();
        if (location.trim()) params.location = location.trim();
        if (category !== "all") params.category = category;
        if (minRating) params.minRating = minRating;
        if (maxPrice) params.maxPrice = maxPrice;
        if (sortBy) params.sort = sortBy;

        const { data } = await api.get("/services", { params, signal: controller.signal });
        setServices(data.services);
        setPages(data.pages || 1);
      } catch (err) {
        if (err.name !== "CanceledError") {
          setError("Could not load services right now.");
        }
      } finally {
        setLoading(false);
      }
    };

    // Debounce keyword/location typing slightly
    const t = setTimeout(fetchServices, 300);
    return () => {
      clearTimeout(t);
      controller.abort();
    };
  }, [keyword, location, category, minRating, maxPrice, sortBy, page]);

  // Reset back to page 1 whenever a filter changes
  useEffect(() => {
    setPage(1);
  }, [keyword, location, category, minRating, maxPrice, sortBy]);

  const canRequest = !user || user.role === "user";

  const handleRequest = (service) => {
    if (!user) {
      toast.error("Please login to request a service.");
      return;
    }
    if (user.role !== "user") {
      toast.error("Only customer accounts can request services.");
      return;
    }
    setBookingTarget(service);
  };

  return (
    <div className="services-page">
      <section className="page-hero">
        <div className="container">
          <h1>Find trusted local services</h1>
          <p>Search, filter and compare verified providers near you.</p>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 32 }}>
        <div className="container services-layout">
          {/* --------- Filters sidebar --------- */}
          <aside className="filters card">
            <div className="filters__head">
              <SlidersHorizontal size={18} />
              <h3>Filters</h3>
            </div>

            <div className="filters__group">
              <label htmlFor="svc-keyword">Keyword</label>
              <div className="filters__input">
                <Search size={16} />
                <input
                  id="svc-keyword"
                  type="text"
                  placeholder="Service or provider name"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                />
              </div>
            </div>

            <div className="filters__group">
              <label htmlFor="svc-location">Location</label>
              <div className="filters__input">
                <MapPin size={16} />
                <input
                  id="svc-location"
                  type="text"
                  placeholder="City or area"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                />
              </div>
            </div>

            <div className="filters__group">
              <label htmlFor="svc-category">Category</label>
              <select
                id="svc-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="all">All Categories</option>
                {CATEGORIES.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="filters__group">
              <label htmlFor="svc-rating">Minimum rating: {minRating.toFixed(1)}+</label>
              <input
                id="svc-rating"
                type="range"
                min="0"
                max="5"
                step="0.5"
                value={minRating}
                onChange={(e) => setMinRating(Number(e.target.value))}
              />
            </div>

            <div className="filters__group">
              <label htmlFor="svc-price">Max price: ₹{maxPrice}</label>
              <input
                id="svc-price"
                type="range"
                min="100"
                max="500"
                step="25"
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
              />
            </div>

            <div className="filters__group">
              <label htmlFor="svc-sort">Sort by</label>
              <select
                id="svc-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                {SORT_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>
          </aside>

          {/* --------- Results --------- */}
          <div className="results">
            <div className="results__bar">
              {!loading && (
                <div className="results__count">
                  {services.length} provider{services.length !== 1 ? "s" : ""} found
                </div>
              )}
              <div className="view-toggle">
                <button
                  className={`view-toggle__btn ${view === "list" ? "view-toggle__btn--active" : ""}`}
                  onClick={() => setView("list")}
                >
                  List
                </button>
                <button
                  className={`view-toggle__btn ${view === "map" ? "view-toggle__btn--active" : ""}`}
                  onClick={() => setView("map")}
                >
                  Map
                </button>
              </div>
            </div>

            {loading ? (
              <div className="provider-grid">
                <SkeletonList count={6} className="provider-skeleton" />
              </div>
            ) : error ? (
              <div className="empty-state card">
                <p>{error}</p>
              </div>
            ) : services.length === 0 ? (
              <div className="empty-state card">
                <p>No providers match your filters. Try widening your search.</p>
              </div>
            ) : view === "map" ? (
              <ProviderMap services={services} onRequest={canRequest ? handleRequest : null} />
            ) : (
              <div className="provider-grid">
                {services.map((s) => {
                  const info = getProviderInfo(s);
                  return (
                    <div key={s._id} className="provider-card card">
                      <div className="provider-card__top">
                        <Avatar name={info.name} src={info.photo} size={52} />
                        <div>
                          <h3>{info.name}</h3>
                          <p>{s.title}</p>
                        </div>
                        {s.isVerified && (
                          <span className="badge badge-verified">
                            <ShieldCheck size={12} /> Verified
                          </span>
                        )}
                      </div>

                      <div className="provider-card__meta">
                        <span>
                          <Star size={14} className="star" /> {s.avgRating || "New"}{" "}
                          {s.reviewCount ? `(${s.reviewCount})` : ""}
                        </span>
                        <span>
                          <MapPin size={14} /> {s.location}
                        </span>
                      </div>

                      <div className="provider-card__foot">
                        <div>
                          <span className="provider-card__exp">
                            {s.experience || "New provider"}
                          </span>
                          <strong>Starting ₹{s.price}</strong>
                        </div>
                        <div className="provider-card__actions">
                          <button className="btn btn-outline" onClick={() => setProfileTarget(s)}>
                            View Profile
                          </button>
                          {canRequest && (
                            <button className="btn btn-primary" onClick={() => handleRequest(s)}>
                              Request
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {view === "list" && !loading && !error && services.length > 0 && (
              <Pagination page={page} pages={pages} onChange={setPage} />
            )}
          </div>
        </div>
      </section>

      {profileTarget && (
        <ProviderProfileModal
          service={profileTarget}
          onClose={() => setProfileTarget(null)}
          onRequest={canRequest ? handleRequest : null}
        />
      )}

      {bookingTarget && (
        <BookingModal service={bookingTarget} onClose={() => setBookingTarget(null)} />
      )}
    </div>
  );
};

export default Services;
