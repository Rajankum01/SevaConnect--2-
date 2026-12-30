import {
  Zap,
  Droplets,
  Wrench,
  Hammer,
  Laptop,
  Smartphone,
  BookOpen,
  Sparkles,
  Wind,
  Grid3x3,
} from "lucide-react";

// Shared across Home (preview) and Services (full list + filters) pages.
// `providerCount` is demo data - replace with a live count from the API later.
export const CATEGORIES = [
  {
    slug: "electrician",
    name: "Electrician",
    description: "Wiring, fittings, repairs & installations",
    icon: Zap,
    providerCount: 1,
  },
  {
    slug: "plumber",
    name: "Plumber",
    description: "Leak fixes, pipe fitting, bathroom work",
    icon: Droplets,
    providerCount: 2,
  },
  {
    slug: "mechanic",
    name: "Mechanic",
    description: "Bike & car repair, servicing at home",
    icon: Wrench,
    providerCount: 1,
  },
  {
    slug: "carpenter",
    name: "Carpenter",
    description: "Furniture repair, custom woodwork",
    icon: Hammer,
    providerCount: 1,
  },
  {
    slug: "computer-repair",
    name: "Computer Repair",
    description: "Laptop & desktop hardware, software fixes",
    icon: Laptop,
    providerCount: 1,
  },
  {
    slug: "mobile-repair",
    name: "Mobile Repair",
    description: "Screen, battery & software repairs",
    icon: Smartphone,
    providerCount: 1,
  },
  {
    slug: "home-tutor",
    name: "Home Tutor",
    description: "School, college & competitive exam help",
    icon: BookOpen,
    providerCount: 1,
  },
  {
    slug: "cleaning",
    name: "Cleaning",
    description: "Home, office & deep cleaning services",
    icon: Sparkles,
    providerCount: 1,
  },
  {
    slug: "ac-repair",
    name: "AC Repair",
    description: "Servicing, gas refill & installation",
    icon: Wind,
    providerCount: 0,
  },
  {
    slug: "other",
    name: "Other Services",
    description: "Everything else your locality offers",
    icon: Grid3x3,
    providerCount: 0,
  },
];
