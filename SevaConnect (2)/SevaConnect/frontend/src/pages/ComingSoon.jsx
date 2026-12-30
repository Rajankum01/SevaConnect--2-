import { Link } from "react-router-dom";
import { Hammer, ArrowLeft } from "lucide-react";

const ComingSoon = ({ title = "This page" }) => {
  return (
    <div className="state-page">
      <span className="state-page__icon">
        <Hammer size={26} />
      </span>
      <h1>{title} is under construction</h1>
      <p>This part of SevaConnect is being built in an upcoming step.</p>
      <Link to="/" className="btn btn-outline">
        <ArrowLeft size={16} /> Back to home
      </Link>
    </div>
  );
};

export default ComingSoon;
