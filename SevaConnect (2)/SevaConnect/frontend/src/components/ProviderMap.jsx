import { useMemo } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import Avatar from "./Avatar.jsx";
import { getProviderInfo } from "../utils/providerDisplay.js";
import "./ProviderMap.css";

// Default Leaflet marker icons don't resolve correctly under Vite's bundler
// without this fix - point them at the CDN copies instead.
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

// Bihar-region fallback center (used when no service has coordinates,
// or as the default view). Real deployments should geocode `location`
// server-side and always store lat/lng on the Service document.
const DEFAULT_CENTER = [26.8, 84.5];

const ProviderMap = ({ services, onRequest }) => {
  const pins = useMemo(
    () => services.filter((s) => typeof s.lat === "number" && typeof s.lng === "number"),
    [services]
  );

  const center = pins.length ? [pins[0].lat, pins[0].lng] : DEFAULT_CENTER;

  return (
    <div className="provider-map card">
      {pins.length === 0 ? (
        <div className="provider-map__empty">
          <p>None of the matching providers have map coordinates yet.</p>
        </div>
      ) : (
        <MapContainer center={center} zoom={9} scrollWheelZoom className="provider-map__container">
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {pins.map((s) => {
            const info = getProviderInfo(s);
            return (
              <Marker key={s._id} position={[s.lat, s.lng]}>
                <Popup>
                  <div className="provider-map__popup">
                    <Avatar name={info.name} src={info.photo} size={48} />
                    <strong>{info.name}</strong>
                    <p>{s.title}</p>
                    <p>{s.location}</p>
                    <p>Starting ₹{s.price}</p>
                    {onRequest && (
                      <button className="btn btn-primary" onClick={() => onRequest(s)}>
                        Request
                      </button>
                    )}
                  </div>
                </Popup>
              </Marker>
            );
          })}
        </MapContainer>
      )}
    </div>
  );
};

export default ProviderMap;
