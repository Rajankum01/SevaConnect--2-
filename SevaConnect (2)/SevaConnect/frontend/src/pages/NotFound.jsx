import { Link } from "react-router-dom";
import { Compass, ArrowLeft } from "lucide-react";

const NotFound = () => {
  return (
    <div className="state-page">
      <span className="state-page__icon">
        <Compass size={26} />
      </span>
      <h1>Page not found</h1>
      <p>The page you're looking for doesn't exist or may have moved.</p>
      <Link to="/" className="btn btn-outline">
        <ArrowLeft size={16} /> Back to home
      </Link>
    </div>
  );
};

export default NotFound;
