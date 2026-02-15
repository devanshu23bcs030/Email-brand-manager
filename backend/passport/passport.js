import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import User from "../Models/UserModel.js";

const SCOPES = [
  "profile",
  "email",
  "https://mail.google.com/", 
  "openid"
];

passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.CLIENT_ID,
      clientSecret: process.env.CLIENT_SECRET,
      callbackURL: "http://localhost:5000/auth/callback",
      passReqToCallback: true,
      scope: SCOPES,
      accessType: "offline",
      prompt: "consent"
    },
    async ( req,accessToken, refreshToken, profile, done) => {
      try {
        let user = await User.findOne({ googleId: profile.id });

        if (!user) {
          user = new User({
            googleId: profile.id,
            email: profile.emails?.[0]?.value || "",
            name: profile.displayName || "",
            picture: profile.photos?.[0]?.value || "",
            accessToken,
            refreshToken: refreshToken || "",
            status: "sponsor"
          });
        } else {
          user.accessToken = accessToken;
          if (refreshToken) {
            user.refreshToken = refreshToken;
          }
        }

        await user.save();
        done(null, user);
      } catch (error) {
        done(error);
      }
    }
  )
);

// Define your Google Auth route with Gmail scopes
export const googleAuth = passport.authenticate("google", {
  scope: [
    "profile",
    "email",
  "https://mail.google.com/", // Only this Gmail scope
    "openid"
  ],
  accessType: "offline",   // Ensures refresh token
  prompt: "consent"        // Forces Google to re-ask permissions
});
