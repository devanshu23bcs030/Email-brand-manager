
import { google } from "googleapis";
import User from "../Models/UserModel.js";

export async function getOAuthClient(googleId) {
  const user = await User.findOne({ googleId });
  if (!user) {
    throw new Error("User not found");
  }

  const oauth2Client = new google.auth.OAuth2(
    process.env.CLIENT_ID,
    process.env.CLIENT_SECRET,
    process.env.REDIRECT_URI
  );

  oauth2Client.setCredentials({
    refresh_token: user.refreshToken,
  });

  return oauth2Client;
}
