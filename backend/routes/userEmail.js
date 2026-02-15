import express from "express";
import mongoose from "mongoose";
import { authMiddleware } from "../Middleware/authMiddleWare.js";
import { getOAuthClient } from "../Oauth2/oauth2client.js";
import ConversationModel from "../Models/ConversationModel.js";
import { sendReply } from "../Reply/gmailReply.js";
import { io } from "../server.js"; // Assuming io is exported from your main server file

export const router = express.Router();

/**
 * @route   GET /api/conversations
 * @desc    Get all conversations for a user, with optional status filtering
 * @access  Private
 * @query   status (optional) - e.g., /api/conversations?status=user
 */
router.get('/', authMiddleware, async (req, res) => {
    try {
        const { status } = req.query;
        const query = { userId: req.user.id };

        if (status) {
            query.status = status;
        }

        const conversations = await ConversationModel.find(query)
            .select('subject participantEmail status lastActivity threadId')
            .sort({ lastActivity: -1 });
            
        res.json(conversations);
    } catch (error) {
        console.error("Error fetching conversations:", error);
        res.status(500).json({ message: "Internal server error" });
    }
});

/**
 * @route   GET /api/conversations/:id
 * @desc    Get a single conversation by its ID
 * @access  Private
 */
router.get('/:id', authMiddleware, async (req, res) => {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: "Invalid conversation ID format" });
    }
    try {
        const conversation = await ConversationModel.findOne({
            _id: id,
            userId: req.user.id,
        });
        if (!conversation) {
            return res.status(404).json({ message: "Conversation not found" });
        }
        res.json(conversation);
    } catch (error) {
        console.error("Error fetching conversation:", error);
        res.status(500).json({ message: "Internal server error" });
    }
});

/**
 * @route   POST /api/conversations/:id/reply
 * @desc    Post a reply to a conversation
 * @access  Private
 */
router.post('/:id/reply', authMiddleware, async (req, res) => {
    const { message } = req.body;
    const { id: conversationId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(conversationId)) {
        return res.status(400).json({ message: "Invalid conversation ID format" });
    }
    if (!message) {
        return res.status(400).json({ message: "Message content is required" });
    }

    try {
        const conversation = await ConversationModel.findOne({ _id: conversationId, userId: req.user.id });
        if (!conversation) return res.status(404).json({ message: "Conversation not found" });
        
        const oauth2Client = await getOAuthClient(req.user.googleId);
        const lastMessage = conversation.messages[conversation.messages.length - 1];
        if (!lastMessage?.messageIdHeader) return res.status(400).json({ message: "Cannot find a previous message to reply to." });

        const sentMessageData = await sendReply(oauth2Client, {
            to: conversation.participantEmail,
            subject: conversation.subject,
            replytext: message,
            threadId: conversation.threadId,
            originalMessageId: lastMessage.messageIdHeader,
        });

        if (sentMessageData) {
            const newMessage = { sender: 'creator', content: message, gmailMessageId: sentMessageData.id, messageIdHeader: sentMessageData.messageIdHeader, createdAt: new Date() };
            conversation.messages.push(newMessage);
            
            const lockedStates = ['successful', 'rejected', 'didnt-match','ready-to-review', 'personal'];
            if (!lockedStates.includes(conversation.status)) {
                conversation.status = "ongoing";
            }
            conversation.lastActivity = new Date();
            await conversation.save();

            io.emit("newMessage", { threadId: conversation.threadId, message: newMessage });
            io.emit("conversationUpdated", conversation);
            res.status(200).json({ message: "Reply sent successfully", data: newMessage });
        } else {
            throw new Error("Failed to send email via Gmail API.");
        }
    } catch (error) {
        console.error("Error sending manual reply:", error);
        res.status(500).json({ message: "Internal server error." });
    }
});

/**
 * @route   PATCH /api/conversations/:id/status
 * @desc    Update the status of a conversation
 * @access  Private
 */
router.patch('/:id/status', authMiddleware, async (req, res) => {
    const { status } = req.body;
    const { id: conversationId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(conversationId)) {
        return res.status(400).json({ message: "Invalid conversation ID format" });
    }
    // Add any other valid statuses to this array
    if (!['successful', 'rejected', 'personal', 'ongoing'].includes(status)) {
        return res.status(400).json({ message: 'Invalid status provided.' });
    }

    try {
        const conversation = await ConversationModel.findOne({ _id: conversationId, userId: req.user.id });
        if (!conversation) {
            return res.status(404).json({ message: 'Conversation not found.' });
        }

        conversation.status = status;
        conversation.lastActivity = new Date();
        const updatedConversation = await conversation.save();

        io.emit("conversationUpdated", updatedConversation);
        res.status(200).json({ message: `Conversation marked as ${status}.`, data: updatedConversation });
    } catch (error) {
        console.error('Error updating conversation status:', error);
        res.status(500).json({ message: 'Server error while updating status.' });
    }
});