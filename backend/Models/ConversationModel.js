//import { content } from 'googleapis/build/src/apis/content';
import { timeStamp } from 'console';
import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema({
    sender:{
        type:String,
        enum :['brand','creator','user'],
        required: true
    },
    content:{type:String},
    gmailMessageId: { type: String, required: true },
    messageIdHeader: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
})

const conversationSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    threadId: { type: String, required: true,unique: true },
    subject : { type: String, required: true },
    participantEmail: {type: String, required:true},
    isPersonal: { type: Boolean, default: false },
    messages:[messageSchema],
    summary: { type: String, default: "" },
    status: {
        type:String,
        enum: ['pending', 'ongoing', 'done','ready-to-review','didnt-match','successful','rejected','personal'],
        default: 'pending'
    },
    lastActivity: { type: Date, default: Date.now },
    
})

export default mongoose.model("Conversation", conversationSchema);