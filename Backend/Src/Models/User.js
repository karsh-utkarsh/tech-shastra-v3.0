import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  fullName: {
    type: String,
    required: true,
    trim: true
  },

  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },

  password: {
    type: String,
    required: true
  },

  contactNumber: {
    type: String,
    required: true,
    match: /^[0-9]{10}$/
  },

  whatsappNumber: {
    type: String,
    match: /^[0-9]{10}$/
  },

  gender: {
    type: String,
    enum: ["male", "female", "other"]
  },

  college: {
    type: String,
    required: true,
    trim: true
  },

  university: {
    type: String,
    required: true,
    trim: true
  },

  program: {
    type: String,
    trim: true
  },

  department: {
    type: String,
    trim: true
  },

  additionalInfo: {
    type: String,
    trim: true
  },

  role: {
    type: String,
    enum: ["user", "admin"],
    default: "user"
  }

}, { timestamps: true });

export default mongoose.model("User", userSchema);