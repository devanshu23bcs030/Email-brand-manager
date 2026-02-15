
import { google } from "googleapis";
import mongoose from "mongoose";

const emailSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }, 
  to: { type: String, required: true },
  subject: { type: String, required: true },
  messageId: { type: String, required: true }, 
  threadId: { type: String },    
  messageIdHeader: { type: String },
  originalReferences: { type: [String] },
  status: { type: String, enum: ['pending', 'ongoing', 'done'], default: "pending" },
  classification: { type: String, enum: ['Sponsor', 'Marketing', 'Transactional', 'Personal', 'Spam'], default: "Personal" },
  createdAt: { type: Date, default: Date.now },
  repliedAt: { type: Date },
});

export default mongoose.model("Email", emailSchema);
