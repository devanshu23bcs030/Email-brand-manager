import express from "express";
import passport from "passport";
import jwt from "jsonwebtoken";
import { config } from "dotenv";
import User from "../Models/UserModel.js"; // Adjust the path as necessary
import { fetchandProcessEmails } from "../Services/fetchAndProcess.js";

config();
const router = express.Router();

router.get(
  "/auth",
  passport.authenticate("google", {
    scope: [
      "profile",
      "email",
      "https://mail.google.com/", // Full Gmail access
      "openid",
      "https://www.googleapis.com/auth/contacts.readonly" ,
      "https://www.googleapis.com/auth/userinfo.profile"
    ],
    accessType: "offline",
    prompt: "consent",
  })
);

// Callback after Google login
router.get(
  "/auth/callback",
  passport.authenticate("google", { session: false }),
  async (req, res) => {
    try {
      const user = req.user;

      const token = jwt.sign(
        { id: user._id, email: user.email },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
      );

      const isProduction = process.env.NODE_ENV === 'production';

res.cookie("token", token, {
    //httpOnly: true,
    // Set secure and sameSite attributes based on environment
    //secure: isProduction, // 'secure' MUST be true in production for sameSite:'none'
    //sameSite: isProduction ? 'none' : 'lax', // Use 'lax' in development
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
});

      fetchandProcessEmails(user).then(()=>{
        console.log("Initial email fetch and process complete.");
      })

      res.redirect("http://localhost:5173/onboarding");
    } catch (error) {
      console.error("Google login error:", error);
      res.status(500).send("Authentication failed");
    }
  }
);

router.get("/auth/verify", async (req, res) => {
  try {
    const token = req.cookies.token;
    
    if (!token) {
      // Changed to send isAuthenticated flag for consistency
      return res.status(401).json({ isAuthenticated: false, message: "No token provided" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);
    
    if (!user) {
      return res.status(401).json({ isAuthenticated: false, message: "User not found" });
    }

    // This is the key change: send back the onboarding status
    res.status(200).json({ 
        isAuthenticated: true,
        hasCompletedOnboarding: user.hasCompletedOnboarding,
        user: {
            name: user.name,
            email: user.email,
            picture: user.picture
        }
    });

  } catch (error) {
    res.status(401).json({ isAuthenticated: false, message: "Invalid token" });
  }
}); 
export default router 