import express from "express";
import { google } from "googleapis";
import { authMiddleware } from "../Middleware/authMiddleWare.js";
import { classifyEmail } from "../classification/classify.js";
import ConversationModel from "../Models/ConversationModel.js";

export const router = express.Router();

router.get('/fetchmail', authMiddleware, async (req, res) => {
    try {
        const accessToken = req.user.accessToken;
        const oauth2Client = new google.auth.OAuth2();
        oauth2Client.setCredentials({
            access_token: accessToken
        });

        const gmail = google.gmail({ version: "v1", auth: oauth2Client });

        
        const listResponse = await gmail.users.messages.list({
            userId: "me",
            maxResults: 5, // Fetches up to 5 unread emails
            q: "in:inbox is:unread"
        });

        const messages = listResponse.data.messages;
        if (!messages || messages.length === 0) {
            return res.status(200).json({ message: "No unread messages found", data: [] });
        }

        // Fetch full email details for each message ID
        const emailPromises = messages.map(message =>
            gmail.users.messages.get({
                userId: "me",
                id: message.id
            })
        );
        const emailResponses = await Promise.all(emailPromises);

        // 1. PARSE EMAILS: Convert raw email data into a structured format
        const parsedEmails = emailResponses.map(response => {
            const { payload, snippet, id, threadId } = response.data;
            const headers = payload.headers;

            const subject = headers.find(h => h.name === 'Subject')?.value || 'No Subject';
            const from = headers.find(h => h.name === 'From')?.value || 'Unknown Sender';
            const referenceHeader = headers.find(h => h.name === 'References')?.value ;
            const fromEmail = from.match(/<(.*?)>/)?.[1] || from;
            const messageIdHeader = headers.find(h => h.name === 'Message-ID')?.value || 'Unknown Message-ID';

            let body = '';
            if (payload.parts) {
                const part = payload.parts.find(p => p.mimeType === 'text/plain');
                if (part?.body?.data) {
                    body = Buffer.from(part.body.data, 'base64').toString('utf8');
                }
            } else if (payload.body?.data) {
                body = Buffer.from(payload.body.data, 'base64').toString('utf8');
            }
            const formattedBody = body.replace(/\r\n/g, '\n').replace(/\n{2,}/g, '\n\n').trim();

            return {
                id,
                threadId,
                messageIdHeader,
                subject,
                from: fromEmail,
                originalReferences: referenceHeader,
                snippet,
                body: formattedBody,
                status: "pending"
            };
        });
        //console.log("Parsed Emails:", parsedEmails);

        // 2. CLASSIFY EMAILS: Run classification on all parsed emails
        const classificationPromises = parsedEmails.map(email => classifyEmail(email));
        const classifications = await Promise.all(classificationPromises);

        // Combine emails with their classification
        const allClassifiedEmails = parsedEmails.map((email, index) => ({
            ...email,
            classification: classifications[index]
        }));
        // console.log("Classified Emails:", allClassifiedEmails);
        // 3. FILTER for "Sponsor" emails
        const sponsorEmails = allClassifiedEmails.filter(
            email => email.classification.category === 'Sponsor'
        );

        // 4. SAVE the new sponsor emails to the database
        if (sponsorEmails.length > 0) {
            await Promise.all(sponsorEmails.map(async (email) => {
               const existingConversation = await ConversationModel.findOne({threadId: email.threadId});
               if(existingConversation){
                const  messageExists = existingConversation.messages.some(msg => msg.messageIdHeader === email.id);
                if(!messageExists){
                    existingConversation.messages.push({
                        sender:'brand',
                        content : email.body,
                        gmailMessageId: email.id,
                        timestamp: new Date(),
                    });
                    existingConversation.status = 'pending';
                    existingConversation.lastActivity = new Date();
                    await existingConversation.save();
                    console.log("Updated existing conversation with new message:", email.messageIdHeader);
                }
               }else{
                    await ConversationModel.create({
                        userId : req.user.id,
                        threadId: email.threadId,
                        subject: email.subject,
                        status: 'pending',
                        participantEmail: fromEmail,
                        lastActivity: new Date(),
                        messages:[{
                            sender: 'brand',
                            content: email.body,
                            gmailMessageId: email.id,
                            timestamp: new Date(),
                        }]

                    });
                    console.log("Created new conversation for email:", email.threadId);
               }
            }));
        }

        res.json(sponsorEmails);

    } catch (error) {
        console.error("Error fetching or processing emails:", error);
        res.status(500).json({ message: "An error occurred while processing emails." });
    }
});