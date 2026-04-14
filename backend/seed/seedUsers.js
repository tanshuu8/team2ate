import mongoose from "mongoose";
import bcrypt from "bcryptjs";

import User from "../models/User.js";
import Profile from "../models/Profile.js";

const MONGO_URI = "mongodb+srv://team2ateUser:Team2ate%40123@cluster0.jfsnio7.mongodb.net/team2ate";

await mongoose.connect(MONGO_URI);
console.log("MongoDB Connected");

// ─────────────────────────────────────────────
// SAFE SEED FUNCTION (NO DELETE)
// ─────────────────────────────────────────────

const seedUsers = async () => {
    try {
        const usersData = [
            {
                name: "Rahul",
                email: "rahul@test.com",
                password: "123456",
                college: "ABC College",
                branch: "CSE",
                year: "3rd Year",
                domain: ["DSA"],
                skills: ["React", "Node"],
            },
            {
                name: "Priya",
                email: "priya@test.com",
                password: "123456",
                college: "XYZ College",
                branch: "IT",
                year: "2nd Year",
                domain: ["Projects"],
                skills: ["Python", "TensorFlow"],
            },
            {
                name: "Arjun",
                email: "arjun@test.com",
                password: "123456",
                college: "DEF College",
                branch: "ECE",
                year: "4th Year",
                domain: ["Hackathons"],
                skills: ["C++", "DSA"],
            },
            {
                name: "Sneha",
                email: "sneha@test.com",
                password: "123456",
                college: "ABC College",
                branch: "CSE",
                year: "1st Year",
                domain: ["Projects"],
                skills: ["HTML", "CSS", "JS"],
            }
        ];

        for (let data of usersData) {

            // 🔍 CHECK IF USER EXISTS
            const existingUser = await User.findOne({ email: data.email });

            if (existingUser) {
                console.log(`User already exists: ${data.email} → skipping`);
                continue;
            }

            // 🔐 HASH PASSWORD
            const hashedPassword = await bcrypt.hash(data.password, 10);

            // 👤 CREATE USER
            const user = await User.create({
                name: data.name,
                email: data.email,
                password: hashedPassword,
            });

            // 📄 CREATE PROFILE
            await Profile.create({
                userId: user._id,
                mobile: "9999999999",
                college: data.college,
                branch: data.branch,
                year: data.year,
                domain: data.domain,
                skills: data.skills,
                personalityQuestions: "Q1:A,Q2:B,Q3:C,Q4:A,Q5:B,Q6:C",
                isOnboardingComplete: true,
            });

            console.log(`✅ Created user: ${data.name}`);
        }

        console.log("🎉 Safe seeding completed (no data lost)");
        process.exit();

    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

seedUsers();