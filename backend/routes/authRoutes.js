
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");

const User = require("../models/User");
const EmailOTP = require("../models/EmailOTP");
const authMiddleware = require("../middleware/authMiddleware");
const sendEmail = require("../services/emailService");
const PasswordResetOTP = require("../models/PasswordResetOTP");

const router = express.Router();

const generateOTP = () =>
  crypto.randomInt(100000, 1000000).toString();

const hashOTP = (otp) =>
  crypto.createHash("sha256").update(otp).digest("hex");

const escapeHtml = (value) =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");

// ==================================================
// 1. SEND REGISTRATION OTP
// ==================================================

router.post("/register/send-otp", async (req, res) => {
  try {
    const {
      fullName,
      email,
      enrollmentNumber,
      department,
      password
    } = req.body;

    if (!fullName || !email || !enrollmentNumber || !department || !password) {
      return res.status(400).json({
        success: false,
        message: "All fields are required."
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters."
      });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const normalizedEnrollment = enrollmentNumber.trim();

    const existingUser = await User.findOne({
      $or: [
        { email: normalizedEmail },
        { enrollmentNumber: normalizedEnrollment }
      ]
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email or enrollment number already registered."
      });
    }

    const existingOTP = await EmailOTP.findOne({
      $or: [
        { email: normalizedEmail },
        { enrollmentNumber: normalizedEnrollment }
      ]
    });

    if (
      existingOTP &&
      Date.now() - existingOTP.lastSentAt.getTime() < 60000
    ) {
      return res.status(429).json({
        success: false,
        message: "Please wait 60 seconds before requesting another OTP."
      });
    }

    const otp = generateOTP();
    const otpHash = hashOTP(otp);
    const hashedPassword = await bcrypt.hash(password, 10);

    await EmailOTP.deleteMany({
      $or: [
        { email: normalizedEmail },
        { enrollmentNumber: normalizedEnrollment }
      ]
    });

    await EmailOTP.create({
      fullName: fullName.trim(),
      email: normalizedEmail,
      enrollmentNumber: normalizedEnrollment,
      department: department.trim(),
      password: hashedPassword,
      otpHash,
      expiresAt: new Date(Date.now() + 5 * 60 * 1000),
      attempts: 0,
      lastSentAt: new Date()
    });

    try {
      await sendEmail({
        to: normalizedEmail,
        subject: "CampusFind - Email Verification OTP",
        textContent: `Your CampusFind registration OTP is ${otp}. It expires in 5 minutes.`,
        htmlContent: `
          <div style="font-family:Arial,sans-serif;padding:20px">
            <h2>CampusFind Email Verification</h2>
            <p>Your registration OTP is:</p>
            <h1 style="letter-spacing:6px">${otp}</h1>
            <p>This OTP expires in 5 minutes.</p>
            <p>If you did not request this, ignore this email.</p>
          </div>
        `
      });
    } catch (emailError) {
      await EmailOTP.deleteMany({ email: normalizedEmail });

      return res.status(502).json({
        success: false,
        message: "Unable to send verification email. Please try again later."
      });
    }

    return res.status(200).json({
      success: true,
      message: "OTP sent successfully. Please check your email."
    });

  } catch (error) {
    console.error("Send OTP Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to send OTP."
    });
  }
});

// ==================================================
// 2. VERIFY OTP, CREATE ACCOUNT AND SEND WELCOME EMAIL
// ==================================================

router.post("/register/verify-otp", async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        message: "Email and OTP are required."
      });
    }

    if (!/^\d{6}$/.test(String(otp))) {
      return res.status(400).json({
        success: false,
        message: "Invalid OTP format."
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    const pending = await EmailOTP.findOne({
      email: normalizedEmail
    });

    if (!pending) {
      return res.status(404).json({
        success: false,
        message: "OTP request not found. Please register again."
      });
    }

    if (pending.expiresAt <= new Date()) {
      await EmailOTP.deleteOne({ _id: pending._id });

      return res.status(400).json({
        success: false,
        message: "OTP expired. Please register again."
      });
    }

    if (pending.attempts >= 5) {
      await EmailOTP.deleteOne({ _id: pending._id });

      return res.status(429).json({
        success: false,
        message: "Too many attempts. Please register again."
      });
    }

    if (hashOTP(String(otp)) !== pending.otpHash) {
      pending.attempts += 1;
      await pending.save();

      return res.status(400).json({
        success: false,
        message: "Incorrect OTP."
      });
    }

    const existingUser = await User.findOne({
      $or: [
        { email: pending.email },
        { enrollmentNumber: pending.enrollmentNumber }
      ]
    });

    if (existingUser) {
      await EmailOTP.deleteOne({ _id: pending._id });

      return res.status(409).json({
        success: false,
        message: "Email or enrollment number already registered."
      });
    }

    const newUser = new User({
      fullName: pending.fullName,
      email: pending.email,
      enrollmentNumber: pending.enrollmentNumber,
      department: pending.department,
      password: pending.password,
      isVerified: true
    });

    const savedUser = await newUser.save();

    await EmailOTP.deleteOne({ _id: pending._id });

    // Send welcome email after successful account creation
    try {
      const studentName = escapeHtml(savedUser.fullName);

      await sendEmail({
        to: savedUser.email,
        subject: "Welcome to CampusFind!",
        textContent: `Hello ${savedUser.fullName},\n\nWelcome to CampusFind!\n\nYour account has been successfully created. We're glad to have you on CampusFind.\n\nNow you can report lost and found items, connect with other students, and help reunite people with their belongings.\n\nThank you for joining CampusFind!\n\nTeam CampusFind`,
        htmlContent: `
          <div style="
            font-family:Arial,sans-serif;
            max-width:600px;
            margin:auto;
            padding:24px;
            color:#172b4d;
            line-height:1.6;
          ">
            <h2 style="color:#176b87">
              Welcome to CampusFind!
            </h2>

            <p>Hello ${studentName},</p>

            <p>
              Welcome to CampusFind!
            </p>

            <p>
              Your account has been successfully created.
              We're glad to have you on CampusFind.
            </p>

            <p>
              Now you can report lost and found items,
              connect with other students, and help reunite
              people with their belongings.
            </p>

            <p>
              Thank you for joining CampusFind!
            </p>

            <p>
              <strong>Team CampusFind</strong>
            </p>
          </div>
        `
      });

    } catch (emailError) {
      // Account remains created even if welcome email fails
      console.error("Welcome Email Error:", emailError.message);
    }

    return res.status(201).json({
      success: true,
      message: "Email verified and registration successful!",
      user: {
        id: savedUser._id,
        fullName: savedUser.fullName,
        email: savedUser.email,
        enrollmentNumber: savedUser.enrollmentNumber,
        department: savedUser.department,
        role: savedUser.role
      }
    });

  } catch (error) {
    console.error("Verify OTP Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "OTP verification failed."
    });
  }
});

// ==================================================
// 3. STUDENT LOGIN (NO OTP)
// ==================================================

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required."
      });
    }

    const user = await User.findOne({
      email: email.toLowerCase().trim()
    });

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password."
      });
    }

    if (!user.isVerified) {
      return res.status(403).json({
        success: false,
        message: "Please verify your email before logging in."
      });
    }

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    return res.status(200).json({
      success: true,
      message: "Login successful!",
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: user.role
      }
    });

  } catch (error) {
    console.error("Login Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Login failed."
    });
  }
});

// ==================================================
// 4. FORGOT PASSWORD - EMAIL OTP
// ==================================================

const generateResetOTP = () =>
  crypto.randomInt(100000, 1000000).toString();

const hashResetOTP = (otp) =>
  crypto.createHash("sha256").update(otp).digest("hex");

// SEND FORGOT PASSWORD OTP
router.post("/forgot-password/send-otp", async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email is required."
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    const user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      return res.status(200).json({
        success: true,
        message: "If this email is registered, an OTP will be sent."
      });
    }

    const existingOTP = await PasswordResetOTP.findOne({
      email: normalizedEmail
    });

    if (
      existingOTP &&
      Date.now() - existingOTP.lastSentAt.getTime() < 60000
    ) {
      return res.status(429).json({
        success: false,
        message: "Please wait 60 seconds before requesting another OTP."
      });
    }

    const otp = generateResetOTP();

    await PasswordResetOTP.findOneAndUpdate(
      { email: normalizedEmail },
      {
        email: normalizedEmail,
        otpHash: hashResetOTP(otp),
        expiresAt: new Date(Date.now() + 5 * 60 * 1000),
        attempts: 0,
        lastSentAt: new Date()
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    try {
      await sendEmail({
        to: normalizedEmail,
        subject: "CampusFind - Password Reset OTP",
        textContent: `Your password reset OTP is ${otp}. It expires in 5 minutes.`,
        htmlContent: `
          <div style="font-family:Arial,sans-serif;padding:20px">
            <h2>CampusFind Password Reset</h2>
            <p>Your password reset OTP is:</p>
            <h1 style="letter-spacing:6px">${otp}</h1>
            <p>This OTP expires in 5 minutes.</p>
            <p>If you did not request this, ignore this email.</p>
          </div>
        `
      });
    } catch (emailError) {
      await PasswordResetOTP.deleteOne({ email: normalizedEmail });
      throw emailError;
    }

    return res.status(200).json({
      success: true,
      message: "If this email is registered, an OTP will be sent."
    });

  } catch (error) {
    console.error("Forgot Password OTP Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to process request. Please try again."
    });
  }
});

// ==================================================
// 5. VERIFY OTP AND RESET PASSWORD
// ==================================================

router.post("/forgot-password/reset", async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;

    if (!email || !otp || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "Email, OTP and new password are required."
      });
    }

    if (!/^\d{6}$/.test(String(otp))) {
      return res.status(400).json({
        success: false,
        message: "Invalid OTP format."
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters."
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    const resetRequest = await PasswordResetOTP.findOne({
      email: normalizedEmail
    });

    if (!resetRequest) {
      return res.status(400).json({
        success: false,
        message: "OTP request not found. Please request a new OTP."
      });
    }

    if (resetRequest.expiresAt <= new Date()) {
      await PasswordResetOTP.deleteOne({ _id: resetRequest._id });

      return res.status(400).json({
        success: false,
        message: "OTP expired. Please request a new OTP."
      });
    }

    if (resetRequest.attempts >= 5) {
      await PasswordResetOTP.deleteOne({ _id: resetRequest._id });

      return res.status(429).json({
        success: false,
        message: "Too many attempts. Please request a new OTP."
      });
    }

    if (hashResetOTP(String(otp)) !== resetRequest.otpHash) {
      resetRequest.attempts += 1;
      await resetRequest.save();

      return res.status(400).json({
        success: false,
        message: "Incorrect OTP."
      });
    }

    const user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      await PasswordResetOTP.deleteOne({ _id: resetRequest._id });

      return res.status(400).json({
        success: false,
        message: "Unable to reset password."
      });
    }

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    await PasswordResetOTP.deleteOne({ _id: resetRequest._id });

    return res.status(200).json({
      success: true,
      message: "Password reset successful. Please login."
    });

  } catch (error) {
    console.error("Password Reset Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Password reset failed."
    });
  }
});

// ==================================================
// 6. GET PROFILE
// ==================================================

router.get("/profile", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found."
      });
    }

    return res.status(200).json({
      success: true,
      message: "Profile fetched successfully!",
      user
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch profile."
    });
  }
});

module.exports = router;
