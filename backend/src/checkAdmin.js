
import "dotenv/config";
import mongoose from "mongoose";
import User from "./models/User.js";

async function checkAdmin() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const email = process.env.ADMIN_EMAIL.trim().toLowerCase();

    const admin = await User.findOne({ email }).select("+password");

    if (!admin) {
      console.log("ADMIN NOT FOUND");
      return;
    }

    const passwordMatches = await admin.matchPassword(
      process.env.ADMIN_PASSWORD
    );

    console.log("Admin exists:", true);
    console.log("Role:", admin.role);
    console.log("Password matches:", passwordMatches);

  } catch (error) {
    console.error(error.message);
  } finally {
    await mongoose.disconnect();
  }
}

checkAdmin();
