// routes/profileRoutes.js

import express from "express";
import { authMiddleware } from "../Middleware/authMiddleWare.js";
import UserModel from "../Models/UserModel.js";

export const profileRouter = express.Router();

// ✅ NEW: GET route to fetch the current user's profile
profileRouter.get("/profile", authMiddleware, async (req, res) => {
  try {
    const user = await UserModel.findById(req.user.id).select("creatorProfile");
    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }
    res.status(200).json(user.creatorProfile);
  } catch (error) {
    console.error("Error fetching user profile:", error);
    res.status(500).json({ message: "Internal server error." });
  }
});

// ✅ NEW: PUT route to update the creator profile
profileRouter.put("/profile", authMiddleware, async (req, res) => {
  try {
    const { creatorProfile } = req.body;
    const userId = req.user.id;

    if (!creatorProfile) {
      return res
        .status(400)
        .json({ message: "Creator profile data is missing." });
    }

    // This is the key change. We build an object with dot notation
    // to tell Mongoose exactly which nested fields to update.
    const updateData = {
      "creatorProfile.managerName": creatorProfile.managerName,
      "creatorProfile.brandIdentity": creatorProfile.brandIdentity,
      "creatorProfile.audienceDescription": creatorProfile.audienceDescription,
      "creatorProfile.forbiddenCategories": creatorProfile.forbiddenCategories,
      "creatorProfile.absoluteMinimum": creatorProfile.absoluteMinimum,
      // This is the most crucial part:
      // It explicitly tells the database to replace the entire pricingTiers map
      // with the new object from the frontend. Deletions will now be saved.
      "creatorProfile.pricingTiers": creatorProfile.pricingTiers,
    };

    // Use findByIdAndUpdate for a more reliable, atomic update
    const updatedUser = await UserModel.findByIdAndUpdate(
      userId,
      { $set: updateData },
      { new: true, runValidators: true } // Options: return the new doc, run schema validators
    );

    if (!updatedUser) {
      return res.status(404).json({ message: "User not found." });
    }

    console.log(`Profile updated for user: ${updatedUser.email}`);
    res.status(200).json({
      message: "Profile updated successfully!",
      creatorProfile: updatedUser.creatorProfile, // Send back the updated profile
    });
  } catch (error) {
    console.error("Error updating profile:", error);
    res.status(500).json({ message: "Internal server error." });
  }
});
