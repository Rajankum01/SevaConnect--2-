import { useEffect, useState } from "react";
import { Search, MapPin, Briefcase, IndianRupee } from "lucide-react";
import toast from "react-hot-toast";
import { JOB_TYPES } from "../data/jobs.js";
import api from "../services/api.js";
import { useAuth } from "../context/AuthContext.jsx";
import { SkeletonList } from "../components/Skeleton.jsx";
import Pagination from "../components/Pagination.jsx";
import "./Jobs.css";

const Jobs = () => {
  const { user } = useAuth();
  const [keyword, setKeyword] = useState("");
  const [type, setType] = useState("all");
  const [location, setLocation] = useState("");

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [appliedIds, setAppliedIds] = useState([]);
  const [applyingId, setApplyingId] = useState(null);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);

  useEffect(() => {
    const controller = new AbortController();

    const fetchJobs = async () => {
      setLoading(true);
      setError("");
      try {
        const params = { page, limit: 6 };
        if (keyword.trim()) params.q = keyword.trim();
        if (type !== "all") params.type = type;
        if (location.trim()) params.location = location.trim();

        const { data } = await api.get("/jobs", { params, signal: controller.signal });
        setJobs(data.jobs);
        setPages(data.pages || 1);
      } catch (err) {
        if (err.name !== "CanceledError") setError("Could not load jobs right now.");
      } finally {
        setLoading(false);
      }
    };

    const t = setTimeout(fetchJobs, 300);
    return () => {
      clearTimeout(t);
      controller.abort();
    };
  }, [keyword, type, location, page]);

  useEffect(() => {
    setPage(1);
  }, [keyword, type, location]);

  const handleApply = async (job) => {
    if (!user) {
      toast.error("Please login to apply.");
      return;
    }
    setApplyingId(job._id);
    try {
      await api.post(`/jobs/${job._id}/apply`);
      setAppliedIds((prev) => [...prev, job._id]);
      toast.success(`Applied to ${job.title}!`);
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not apply to this job.");
    } finally {
      setApplyingId(null);
    }
  };

  return (
    <div className="jobs-page">
      <section className="page-hero">
        <div className="container">
          <h1>Local jobs & opportunities</h1>
          <p>Full-time, part-time, internships and freelance work near you.</p>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 32 }}>
        <div className="container">
          <div className="jobs-filterbar card">
            <div className="jobs-filterbar__field">
              <Search size={16} />
              <input
                type="text"
                placeholder="Search job title or company"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
              />
            </div>
            <div className="jobs-filterbar__field">
              <MapPin size={16} />
              <input
                type="text"
                placeholder="Location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>
            <select value={type} onChange={(e) => setType(e.target.value)}>
              <option value="all">All Types</option>
              {JOB_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          {!loading && (
            <div className="results__count">
              {jobs.length} job{jobs.length !== 1 ? "s" : ""} found
            </div>
          )}

          {loading ? (
            <div className="job-list">
              <SkeletonList count={5} className="job-skeleton" />
            </div>
          ) : error ? (
            <div className="empty-state card">
              <p>{error}</p>
            </div>
          ) : jobs.length === 0 ? (
            <div className="empty-state card">
              <p>No jobs match your search right now. Try different filters.</p>
            </div>
          ) : (
            <div className="job-list">
              {jobs.map((j) => {
                const applied = appliedIds.includes(j._id);
                return (
                  <div key={j._id} className="job-card card">
                    <div className="job-card__main">
                      <div className="job-card__icon">
                        <Briefcase size={20} />
                      </div>
                      <div>
                        <h3>{j.title}</h3>
                        <p className="job-card__company">{j.company}</p>
                        <p className="job-card__desc">{j.description}</p>
                        <div className="job-card__meta">
                          <span className="badge job-card__type">{j.type}</span>
                          <span>
                            <MapPin size={13} /> {j.location}
                          </span>
                          <span>
                            <IndianRupee size={13} /> {j.salary}
                          </span>
                        </div>
                      </div>
                    </div>
                    <button
                      className="btn btn-primary"
                      disabled={applied || applyingId === j._id}
                      onClick={() => handleApply(j)}
                    >
                      {applied ? "Applied" : applyingId === j._id ? "Applying..." : "Apply Now"}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {!loading && !error && jobs.length > 0 && (
            <Pagination page={page} pages={pages} onChange={setPage} />
          )}
        </div>
      </section>
    </div>
  );
};

export default Jobs;
