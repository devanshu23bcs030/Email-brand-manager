import { userInfo } from "os";
import { getOAuthClient } from "../Oauth2/oauth2client.js";
import { classifyEmail } from "../classification/classify.js";
import Conversation from "../Models/ConversationModel.js";
import { google } from "googleapis";
import User from "../Models/UserModel.js";
import ConversationModel from "../Models/ConversationModel.js";
import { io } from "../server.js";

export async function fetchandProcessEmails(user){
    try {
        if(user.hasCompletedOnboarding !== true){
            console.log(`User ${user.email} has not completed onboarding. Skipping email fetch.`);
            return ;
        }
        const oauth2client = await getOAuthClient(user.googleId);
        const gmail = google.gmail({ version: "v1", auth: oauth2client });

        const listResponse = await gmail.users.messages.list({
            userId: "me",
            maxResults: 5, // Fetches up to 5 unread emails
            q: "in:inbox is:unread"
        });

        const messages = listResponse.data.messages;
        if (!messages || messages.length === 0) {
            return { message: "No unread messages found", data: [] };
        }
        const emailPromises = messages.map(message =>
                        gmail.users.messages.get({ userId: "me", id: message.id })
                    );
                    const emailResponses = await Promise.all(emailPromises);
        
                    const parsedEmails = emailResponses.map(response => {
                        const { payload, id, threadId } = response.data;
                        const headers = payload.headers;
                        const subject = headers.find(h => h.name === 'Subject')?.value || 'No Subject';
                        const from = headers.find(h => h.name === 'From')?.value || 'Unknown Sender';
                        const fromEmail = from.match(/<(.*?)>/)?.[1] || from;
                        const messageIdHeader = headers.find(h => h.name === 'Message-ID')?.value;
        
                        let body = '';
                        if (payload.parts) {
                            const part = payload.parts.find(p => p.mimeType === 'text/plain');
                            if (part?.body?.data) {
                                body = Buffer.from(part.body.data, 'base64').toString('utf8');
                            }
                        } else if (payload.body?.data) {
                            body = Buffer.from(payload.body.data, 'base64').toString('utf8');
                        }
                        
                        return { id, threadId, subject, from: fromEmail, body: body.trim() , messageIdHeader};
                    });
        
                    const classificationPromises = parsedEmails.map(email => classifyEmail(email));
                    const classifications = await Promise.all(classificationPromises);
        
                    const allClassifiedEmails = parsedEmails.map((email, index) => ({
                        ...email,
                        classification: classifications[index]
                    }));
                    
                    const sponsorEmails = allClassifiedEmails.filter(
                        email => email.classification.category === 'Sponsor'
                    );
        
                    if (sponsorEmails.length > 0) {
                        for (const email of sponsorEmails) {
                            const existingConversation = await Conversation.findOne({ threadId: email.threadId });
                            if (existingConversation) {
                                const messageExists = existingConversation.messages.some(msg => msg.gmailMessageId === email.id);
                                if (!messageExists) {
                                    existingConversation.messages.push({ sender: 'brand', content: email.body, gmailMessageId: email.id,messageIdHeader: email.messageIdHeader });
                                    existingConversation.status = 'pending';
                                    await existingConversation.save();
                                     const updatedMessage = existingConversation.messages[existingConversation.messages.length - 1];
                                    io.emit("newMessage", { threadId: existingConversation.threadId, message: updatedMessage});
                                }
                            } else {
                                const newConversation = await ConversationModel.create({
                                    userId: user._id,
                                    threadId: email.threadId,
                                    subject: email.subject,
                                    participantEmail: email.from,
                                    status: 'pending',
                                    messages: [
                                      { sender: 'brand', content: email.body, gmailMessageId: email.id,
                                      messageIdHeader: email.messageIdHeader
                                      },
                                    ],
                                });
                                io.emit("newMessage", {
                                        threadId: newConversation.threadId,
                                        message: newConversation.messages[newConversation.messages.length - 1]
                            });
                            }
                        }
                    }
                    return { message: "Unread messages fetched and processed", data: sponsorEmails };

    } catch (error) {
        console.error("Error fetching or processing emails:", error);
        throw error;
        
    }

}