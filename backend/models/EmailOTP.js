
const mongoose = require('mongoose');

const emailOTPSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: true
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true
    },
    enrollmentNumber: {
      type: String,
      required: true,
      trim: true
    },
    department: {
      type: String,
      required: true
    },
    password: {
      type: String,
      required: true
    },
    otpHash: {
      type: String,
      required: true
    },
    expiresAt: {
      type: Date,
      required: true,
      expires: 0
    },
    attempts: {
      type: Number,
      default: 0
    },
    lastSentAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('EmailOTP', emailOTPSchema);
