// Shared helper so every screen shows a provider's NAME + PHOTO the same way.
// Photos are demo portraits from randomuser.me. Real providers can upload
// their own photo (User.profileImage) and that always wins over these.
const portrait = (gender, n) => `https://randomuser.me/api/portraits/${gender}/${n}.jpg`;

// Photos for the seeded demo providers (matched by name).
const PHOTO_BY_NAME = {
  "Raj Kumar": portrait("men", 32),
  "Suresh Yadav": portrait("men", 52),
  "Amit Singh": portrait("men", 75),
  "Vikash Thakur": portrait("men", 41),
  "Priya Sharma": portrait("women", 44),
  "Mohit Verma": portrait("men", 18),
  "Anjali Kumari": portrait("women", 65),
  "Sunita Devi": portrait("women", 33),
};

// Used only when a service has no provider details at all
// (for example the provider account was deleted).
const FALLBACK_PROVIDERS = [
  { name: "Rakesh Prasad", photo: portrait("men", 22) },
  { name: "Neha Gupta", photo: portrait("women", 12) },
  { name: "Sanjay Mishra", photo: portrait("men", 60) },
  { name: "Pooja Kumari", photo: portrait("women", 26) },
  { name: "Deepak Chauhan", photo: portrait("men", 8) },
  { name: "Ritu Singh", photo: portrait("women", 50) },
  { name: "Manoj Pandey", photo: portrait("men", 68) },
  { name: "Kavita Yadav", photo: portrait("women", 70) },
];

const hashString = (str) => {
  let h = 0;
  for (let i = 0; i < str.length; i += 1) h = (h * 31 + str.charCodeAt(i)) >>> 0;
  return h;
};

export const getPhotoForName = (name) => PHOTO_BY_NAME[name] || "";

// Returns { name, photo } for a service object returned by /api/services.
export const getProviderInfo = (service) => {
  const p = service?.provider && typeof service.provider === "object" ? service.provider : {};
  const seedKey = String(service?._id || service?.id || p._id || "x");
  const fallback = FALLBACK_PROVIDERS[hashString(seedKey) % FALLBACK_PROVIDERS.length];

  const realName = p.name?.trim();
  if (realName) {
    return { name: realName, photo: p.profileImage || PHOTO_BY_NAME[realName] || "" };
  }
  return { name: fallback.name, photo: p.profileImage || fallback.photo };
};
