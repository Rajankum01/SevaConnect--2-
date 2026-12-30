// Simple animated placeholder blocks shown while data is loading.
// Usage: <Skeleton className="my-custom-shape" /> or <SkeletonList count={4} />
import "./Skeleton.css";

export const Skeleton = ({ className = "", style }) => (
  <div className={`skeleton ${className}`} style={style} />
);

export const SkeletonList = ({ count = 3, className = "" }) => (
  <>
    {Array.from({ length: count }).map((_, i) => (
      <Skeleton key={i} className={className} />
    ))}
  </>
);

export default Skeleton;
