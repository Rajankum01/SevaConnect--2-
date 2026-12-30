import "./StatCard.css";

const StatCard = ({ icon: Icon, label, value }) => (
  <div className="stat-card card">
    <span className="stat-card__icon">
      <Icon size={20} />
    </span>
    <div>
      <strong>{value}</strong>
      <p>{label}</p>
    </div>
  </div>
);

export default StatCard;
