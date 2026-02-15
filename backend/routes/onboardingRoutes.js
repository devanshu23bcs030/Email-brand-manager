// routes/onboardingRoutes.js

import express from 'express';
import { authMiddleware } from '../Middleware/authMiddleWare.js';
import UserModel from '../Models/UserModel.js'; // You may need to adjust this path

export const router = express.Router();

router.post('/onboarding', authMiddleware, async (req, res) => {
    try {
        const { creatorProfile } = req.body;

        if (!creatorProfile) {
            return res.status(400).json({ message: "Creator profile data is missing." });
        }

        // Find the logged-in user by their ID (provided by authMiddleware)
        const user = await UserModel.findById(req.user.id);

        if (!user) {
            return res.status(404).json({ message: "User not found." });
        }

        // Update the user's document with the new profile data
        user.creatorProfile = creatorProfile;
        user.hasCompletedOnboarding = true;
        
        await user.save();

        console.log(`Onboarding profile saved for user: ${user.email}`);
        res.status(200).json({ 
            message: "Profile updated successfully!",
            user: user // Optionally send back the updated user
        });

    } catch (error) {
        console.error("Error during onboarding submission:", error);
        res.status(500).json({ message: "Internal server error." });
    }
});