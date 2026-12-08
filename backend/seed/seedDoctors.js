require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const Doctor = require("../models/Doctor");
const User = require("../models/User");

const doctorsData = [
  {
    name: "Dr. Aarav Mehta",
    specialization: "Cardiology",
    consultationFee: 800,
    isAvailable: true,
  },
  {
    name: "Dr. Priya Sharma",
    specialization: "Dermatology",
    consultationFee: 500,
    isAvailable: true,
  },
  {
    name: "Dr. Rohan Patel",
    specialization: "Orthopedics",
    consultationFee: 700,
    isAvailable: true,
  },
  {
    name: "Dr. Neha Desai",
    specialization: "Pediatrics",
    consultationFee: 450,
    isAvailable: false,
  },
];

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB for seeding...");

    for (const doc of doctorsData) {
      await Doctor.findOneAndUpdate(
        { name: doc.name, specialization: doc.specialization },
        { $setOnInsert: doc },
        { upsert: true, new: true, runValidators: true }
      );
    }
    console.log("Doctors seeded successfully (no duplicates).");

    const existingDoctorUser = await User.findOne({
      email: "doctor@medislot.com",
    });

    if (!existingDoctorUser) {
      const hashedPassword = await bcrypt.hash("Doctor@123", 10);
      await User.create({
        name: "Dr. Aarav Mehta",
        email: "doctor@medislot.com",
        password: hashedPassword,
        phone: "9876543210",
        role: "doctor",
      });
      console.log("Development doctor user created: doctor@medislot.com");
    } else {
      console.log("Development doctor user already exists.");
    }

    await mongoose.disconnect();
    console.log("Seeding complete. Disconnected from MongoDB.");
    process.exit(0);
  } catch (error) {
    console.error("Seed error:", error.message);
    process.exit(1);
  }
};

seed();
