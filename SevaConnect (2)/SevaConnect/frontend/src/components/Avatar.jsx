import { useEffect, useState } from "react";
import "./Avatar.css";

// Round profile photo. If there is no photo (or it fails to load,
// e.g. offline), it falls back to the first letter of the name.
const Avatar = ({ name = "", src = "", size = 44, className = "" }) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  const style = { width: size, height: size, fontSize: Math.round(size * 0.4) };

  if (src && !failed) {
    return (
      <img
        className={`avatar avatar--photo ${className}`}
        style={style}
        src={src}
        alt={name}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
      />
    );
  }

  return (
    <span className={`avatar ${className}`} style={style} aria-label={name}>
      {name.trim().charAt(0).toUpperCase() || "?"}
    </span>
  );
};

export default Avatar;
