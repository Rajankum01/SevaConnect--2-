/**
 * Seed script — populates MongoDB with realistic demo data so the site
 * doesn't look empty during a viva/demo.
 *
 * Run with: npm run seed   (from the backend/ folder)
 * WARNING: this clears existing Users, Services, Jobs,
 * Bookings and Reviews before inserting fresh demo data.
 */
require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("../config/db");

const User = require("../models/User");
const Service = require("../models/Service");
const Job = require("../models/Job");
const Booking = require("../models/Booking");
const Review = require("../models/Review");

// Approximate coordinates for the demo locations (West Champaran district, Bihar)
const LOCATION_COORDS = {
  "West Champaran, Bihar": [26.8, 84.55],
  "Bettiah, Bihar": [26.8025, 84.5083],
  "Motihari, Bihar": [26.6469, 84.917],
  "Patna, Bihar": [25.5941, 85.1376],
};

const PROVIDERS = [
  { name: "Raj Kumar", photo: "https://randomuser.me/api/portraits/men/32.jpg", email: "raj.electrician@example.com", category: "electrician", title: "Home & Office Electrical Repairs", price: 299, location: "West Champaran, Bihar", experience: "5+ Years" },
  { name: "Suresh Yadav", photo: "https://randomuser.me/api/portraits/men/52.jpg", email: "suresh.plumber@example.com", category: "plumber", title: "Leak Fixing & Pipe Fitting", price: 249, location: "Bettiah, Bihar", experience: "7+ Years" },
  { name: "Amit Singh", photo: "https://randomuser.me/api/portraits/men/75.jpg", email: "amit.mechanic@example.com", category: "mechanic", title: "Bike & Car Doorstep Servicing", price: 199, location: "Motihari, Bihar", experience: "4+ Years" },
  { name: "Vikash Thakur", photo: "https://randomuser.me/api/portraits/men/41.jpg", email: "vikash.carpenter@example.com", category: "carpenter", title: "Custom Furniture & Repairs", price: 349, location: "Bettiah, Bihar", experience: "8+ Years" },
  { name: "Priya Sharma", photo: "https://randomuser.me/api/portraits/women/44.jpg", email: "priya.pcrepair@example.com", category: "computer-repair", title: "Laptop & Desktop Repair", price: 399, location: "Patna, Bihar", experience: "3+ Years" },
  { name: "Mohit Verma", photo: "https://randomuser.me/api/portraits/men/18.jpg", email: "mohit.mobilerepair@example.com", category: "mobile-repair", title: "Mobile Screen & Battery Repair", price: 199, location: "Bettiah, Bihar", experience: "2+ Years" },
  { name: "Anjali Kumari", photo: "https://randomuser.me/api/portraits/women/65.jpg", email: "anjali.tutor@example.com", category: "home-tutor", title: "Maths & Science Home Tuition", price: 499, location: "West Champaran, Bihar", experience: "6+ Years" },
  { name: "Sunita Devi", photo: "https://randomuser.me/api/portraits/women/33.jpg", email: "sunita.cleaning@example.com", category: "cleaning", title: "Home Deep Cleaning", price: 249, location: "Bettiah, Bihar", experience: "5+ Years" },
];

const JOBS = [
  { title: "Delivery Executive", company: "QuickMart Local", type: "Full Time", location: "Bettiah, Bihar", salary: "₹15,000 - ₹20,000 / month", description: "Deliver local orders within a 5km radius. Own two-wheeler required." },
  { title: "Front Desk Assistant", company: "Champaran Diagnostics", type: "Full Time", location: "Motihari, Bihar", salary: "₹12,000 - ₹16,000 / month", description: "Manage patient check-ins, appointments and basic billing." },
  { title: "Web Development Intern", company: "PixelForge Studio", type: "Internship", location: "Remote", salary: "₹5,000 / month stipend", description: "Assist in building React-based client websites." },
  { title: "Home Tutor (Class 9-10 Maths)", company: "Independent", type: "Part Time", location: "West Champaran, Bihar", salary: "₹300 / session", description: "Evening batches, 3 days a week." },
  { title: "Freelance Logo Designer", company: "Various Clients", type: "Freelance", location: "Remote", salary: "₹1,000 - ₹5,000 / project", description: "Design logos for small local businesses." },
  { title: "Electrician Helper", company: "Kumar Electricals", type: "Full Time", location: "Bettiah, Bihar", salary: "₹10,000 - ₹14,000 / month", description: "Assist senior electricians on-site." },
  { title: "Data Entry Operator", company: "Champaran Traders", type: "Part Time", location: "Bettiah, Bihar", salary: "₹8,000 / month", description: "Basic Excel data entry, 4 hours a day." },
  { title: "Social Media Intern", company: "LocalBuzz Media", type: "Internship", location: "Remote", salary: "₹3,000 / month stipend", description: "Manage Instagram/Facebook pages for local businesses." },
  { title: "Two-Wheeler Mechanic", company: "Speed Motors Garage", type: "Full Time", location: "Motihari, Bihar", salary: "₹13,000 - ₹18,000 / month", description: "Servicing and repair of bikes and scooters." },
  { title: "Content Writer (Hindi/English)", company: "SevaConnect Blog", type: "Freelance", location: "Remote", salary: "₹2 / word", description: "Write local-services and community-help articles." },
];

const run = async () => {
  await connectDB();

  console.log("🧹 Clearing existing demo-relevant collections...");
  await Promise.all([
    User.deleteMany({}),
    Service.deleteMany({}),
    Job.deleteMany({}),
    Booking.deleteMany({}),
    Review.deleteMany({}),
  ]);

  console.log("👤 Creating admin, demo user, and providers...");
  const admin = await User.create({
    name: "Admin",
    email: "admin@sevaconnect.in",
    phone: "9000000000",
    password: "admin123",
    location: "Bettiah, Bihar",
    role: "admin",
    isVerified: true,
  });

  const demoUser = await User.create({
    name: "Demo User",
    email: "user@sevaconnect.in",
    phone: "9111111111",
    password: "user1234",
    location: "Bettiah, Bihar",
    role: "user",
  });

  const providerUsers = [];
  for (const p of PROVIDERS) {
    const providerUser = await User.create({
      name: p.name,
      email: p.email,
      phone: "9" + Math.floor(100000000 + Math.random() * 900000000),
      password: "provider123",
      location: p.location,
      role: "provider",
      profileImage: p.photo,
      isVerified: true,
    });
    providerUsers.push({ user: providerUser, meta: p });
  }

  console.log("🧰 Creating services...");
  const services = [];
  for (const { user, meta } of providerUsers) {
    const [baseLat, baseLng] = LOCATION_COORDS[meta.location] || [26.8, 84.5];
    // Small random jitter so pins for the same town don't fully overlap
    const lat = baseLat + (Math.random() - 0.5) * 0.03;
    const lng = baseLng + (Math.random() - 0.5) * 0.03;

    const service = await Service.create({
      title: meta.title,
      category: meta.category,
      description: `Reliable, doorstep ${meta.category.replace("-", " ")} service in ${meta.location}.`,
      provider: user._id,
      price: meta.price,
      location: meta.location,
      experience: meta.experience,
      isVerified: true,
      avgRating: Number((4 + Math.random()).toFixed(1)),
      reviewCount: Math.floor(20 + Math.random() * 120),
      lat,
      lng,
    });
    services.push(service);
  }

  console.log("💼 Creating jobs...");
  for (const j of JOBS) {
    await Job.create({ ...j, postedBy: admin._id });
  }

  console.log("📅 Creating a sample completed booking + review...");
  const sampleService = services[0];
  const booking = await Booking.create({
    user: demoUser._id,
    provider: sampleService.provider,
    service: sampleService._id,
    date: new Date("2026-08-15"),
    time: "10:00 AM",
    address: "12 MG Road, Bettiah",
    description: "Fan not working in the living room.",
    contactNumber: demoUser.phone,
    status: "Completed",
  });

  await Review.create({
    user: demoUser._id,
    provider: sampleService.provider,
    booking: booking._id,
    rating: 5,
    comment: "Quick and professional service. Highly recommend!",
  });

  console.log("✅ Seed complete!");
  console.log("   Admin login:    admin@sevaconnect.in / admin123");
  console.log("   Demo user login: user@sevaconnect.in / user1234");
  console.log("   Provider login (any): <see PROVIDERS list> / provider123");

  await mongoose.connection.close();
  process.exit(0);
};

run().catch((err) => {
  console.error("❌ Seed failed:", err);
  process.exit(1);
});
