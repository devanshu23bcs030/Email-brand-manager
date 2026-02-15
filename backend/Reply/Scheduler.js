import cron from "node-cron";
import { google } from "googleapis";
import { getOAuthClient } from "../Oauth2/oauth2client.js";
import { classifyEmail } from "../classification/classify.js";
import { generateNegotiationReply, extractOfferDetails } from "./aiReply.js";
import { sendReply } from "./gmailReply.js";
import User from "../Models/UserModel.js";
import Conversation from "../Models/ConversationModel.js";
import { io } from "../server.js";

function removeQuotedText(body) {
  const replyHeaderRegex = /^\s*On .*, .* wrote:/m;
  const parts = body.split(replyHeaderRegex);
  let newBody = parts[0];
  const lines = newBody.split("\n");
  const filteredLines = lines.filter((line) => !line.trim().startsWith(">"));
  return filteredLines.join("\n").trim();
}

async function fetchAndProcessNewEmails() {
  console.log("CRON: Running 'fetchAndProcessNewEmails' task...");
  const allUsers = await User.find({ hasCompletedOnboarding: true });
  if (allUsers.length === 0) {
    console.log(
      "No users found with completed onboarding. Skipping email fetch."
    );
    return;
  }
  for (const user of allUsers) {
    try {
      const oauth2Client = await getOAuthClient(user.googleId);
      const gmail = google.gmail({ version: "v1", auth: oauth2Client });

      const listResponse = await gmail.users.messages.list({
        maxResults: 5,
        userId: "me",
        q: "in:inbox is:unread",
      });

      const messages = listResponse.data.messages;
      if (!messages || messages.length === 0) {
        continue;
      }

      const emailPromises = messages.map((message) =>
        gmail.users.messages.get({ userId: "me", id: message.id })
      );
      const emailResponses = await Promise.all(emailPromises);

      const parsedEmails = emailResponses.map((response) => {
        const { payload, id, threadId } = response.data;
        const headers = payload.headers;
        const subject =
          headers.find((h) => h.name === "Subject")?.value || "No Subject";
        const from =
          headers.find((h) => h.name === "From")?.value || "Unknown Sender";
        const fromEmail = from.match(/<(.*?)>/)?.[1] || from;
        const messageIdHeader = headers.find(
          (h) => h.name === "Message-ID" || h.name === "Message-Id"
        )?.value;

        let body = "";
        if (payload.parts) {
          const part = payload.parts.find((p) => p.mimeType === "text/plain");
          if (part?.body?.data) {
            body = Buffer.from(part.body.data, "base64").toString("utf8");
          }
        } else if (payload.body?.data) {
          body = Buffer.from(payload.body.data, "base64").toString("utf8");
        }

        return {
          id,
          threadId,
          subject,
          from: fromEmail,
          body: removeQuotedText(body),
          messageIdHeader,
        };
      });

      for (const email of parsedEmails) {
        if (!email.threadId || !email.messageIdHeader) continue;

        const existingConversation = await Conversation.findOne({
          threadId: email.threadId,
        });

        if (existingConversation) {
          const messageExists = existingConversation.messages.some(
            (msg) => msg.gmailMessageId === email.id
          );

          if (!messageExists) {
            const newMessage = {
              // For replies, the sender is always the external brand/person
              sender: "brand",
              content: email.body,
              gmailMessageId: email.id,
              messageIdHeader: email.messageIdHeader,
              createdAt: new Date(),
            };
            existingConversation.messages.push(newMessage);
            const lockedStates = [
              "ready-to-review",
              "didnt-match",
              "successful",
              "rejected",
              "personal",
            ];
            if (!lockedStates.includes(existingConversation.status)) {
              existingConversation.status = "ongoing";
            }

            existingConversation.lastActivity = new Date();
            await existingConversation.save();

            const savedMessage =
              existingConversation.messages[
                existingConversation.messages.length - 1
              ];

            io.emit("newMessage", {
              threadId: existingConversation.threadId,
              message: savedMessage,
            });

            io.emit("conversationUpdated", existingConversation);
          }
        } else {
          // This is a new email thread, classify it
          const classification = await classifyEmail(email);

          // Handle based on classification
          if (classification.category === "Sponsor") {
            const newConversation = await Conversation.create({
              userId: user._id,
              threadId: email.threadId,
              subject: email.subject,
              participantEmail: email.from,
              status: "pending", // Default status for sponsor emails
              isPersonal: false, // Explicitly set as not personal
              messages: [
                {
                  sender: "brand", // The first message is from the brand
                  content: email.body,
                  gmailMessageId: email.id,
                  messageIdHeader: email.messageIdHeader,
                  createdAt: new Date(),
                },
              ],
              lastActivity: new Date(),
            });
            io.emit("newConversation", newConversation);
          } else if (classification.category === "Personal") {
            // Create a new "Personal" conversation as requested
            const newConversation = await Conversation.create({
              userId: user._id,
              threadId: email.threadId,
              subject: email.subject,
              participantEmail: email.from,
              status: "personal", // Use the new default status "personal"
              isPersonal: true, // Mark this conversation as personal
              messages: [
                {
                  sender: "user", // The sender of the first message is the user
                  content: email.body,
                  gmailMessageId: email.id,
                  messageIdHeader: email.messageIdHeader,
                  createdAt: new Date(),
                },
              ],
              lastActivity: new Date(),
            });
            io.emit("newConversation", newConversation);
          }
          // Note: If the classification is neither "Sponsor" nor "Personal",
          // no conversation will be created, but the email will still be marked as read.
        }

        try {
          await gmail.users.messages.modify({
            userId: "me",
            id: email.id,
            requestBody: {
              removeLabelIds: ["UNREAD"],
            },
          });
        } catch (modifyError) {
          console.error(
            `Failed to mark email ${email.id} as read:`,
            modifyError
          );
        }
      }
    } catch (error) {
      console.error(
        `Error processing emails for user ${user._id}:`,
        error.message
      );
    }
  }
}

async function processPendingConversations() {
  console.log("CRON: Running 'processPendingConversations' task...");
  const conversationsToProcess = await Conversation.find({
    status: { $in: ["pending", "ongoing"] },
  }).populate("userId"); // Populate user to get creatorProfile easily

  for (const conversation of conversationsToProcess) {
    try {
      const user = conversation.userId; // User is already populated
      if (!user || !user.creatorProfile) {
        console.warn(
          `Skipping conversation ${conversation._id} due to missing user or creator profile.`
        );
        continue;
      }

      const lastMessage =
        conversation.messages[conversation.messages.length - 1];
      if (lastMessage && lastMessage.sender === "creator") {
        continue;
      }

      const lastBrandMessage = conversation.messages
        .slice()
        .reverse()
        .find((msg) => msg.sender === "brand");

      if (!lastBrandMessage) continue;

      // ✅ Pass the entire user.creatorProfile as requested by the new AI function
      const offerDetails = await extractOfferDetails(
        lastBrandMessage.content,
        user.creatorProfile
      );

      // ✅ Call the main reply generator which now contains all logic
      const aiResponse = await generateNegotiationReply(
        conversation,
        user,
        offerDetails
      );

      if (!aiResponse) {
        console.error(
          `Error: aiResponse is null for conversation ${conversation._id}`
        );
        continue;
      }

      // ✅ NEW LOGIC: Check the action returned by the AI
      // This handles cases where the offer is good (within 10%) or confusing
      if (aiResponse.action === "review") {
        conversation.status = "ready-to-review";
        conversation.summary = aiResponse.newSummary || conversation.summary;
        conversation.lastActivity = new Date();
        await conversation.save();

        console.log(
          `- Action for ${conversation._id} is 'review'. Status set to 'ready-to-review'.`
        );
        io.emit("conversationUpdated", conversation);
        continue; // Skip to the next conversation, no reply is sent
      }

      // If the action is 'reply', proceed to send the email
      if (aiResponse.action === "reply" && aiResponse.response) {
        const oauth2Client = await getOAuthClient(user.googleId);
        const sentMessageData = await sendReply(oauth2Client, {
          to: conversation.participantEmail,
          subject: `Re: ${conversation.subject}`,
          replytext: aiResponse.response,
          threadId: conversation.threadId,
          originalMessageId: lastBrandMessage.messageIdHeader,
        });

        if (sentMessageData) {
          const creatorMessage = {
            sender: "creator",
            content: aiResponse.response,
            gmailMessageId: sentMessageData.id,
            messageIdHeader: sentMessageData.messageIdHeader,
            createdAt: new Date(),
          };
          conversation.messages.push(creatorMessage);
          conversation.summary = aiResponse.newSummary || conversation.summary;

          // Set status based on the final sentiment of the reply
          if (aiResponse.sentiment === "no") {
            conversation.status = "didnt-match";
            console.log(
              `- Reply sent for ${conversation._id}. Negotiation ended. Status: 'didnt-match'.`
            );
          } else {
            // For 'yes' or 'neutral', the conversation continues
            conversation.status = "ongoing";
            console.log(
              `- Reply sent for ${conversation._id}. Status remains 'ongoing'.`
            );
          }

          conversation.lastActivity = new Date();
          await conversation.save();

          const savedCreatorMessage =
            conversation.messages[conversation.messages.length - 1];
          io.emit("newMessage", {
            threadId: conversation.threadId,
            message: savedCreatorMessage,
          });
          io.emit("conversationUpdated", conversation);
        }
      }
    } catch (err) {
      console.error(
        `Error processing conversation ${conversation._id}:`,
        err.message
      );
    }
  }
}

export function schedule() {
  // ✅ REVERTED: Scheduling timings restored to your original version.

  // Fetch job runs every minute
  cron.schedule("* * * * *", async () => {
    console.log(
      `--- FETCH 📧 Job Running at ${new Date().toLocaleTimeString()} ---`
    );
    try {
      await fetchAndProcessNewEmails();
    } catch (error) {
      console.error("❌ Error in email fetching job:", error);
    }
  });

  // Process job runs every 2 minutes
  cron.schedule("*/2 * * * *", async () => {
    console.log(
      `--- PROCESS/REPLY 🤖 Job Running at ${new Date().toLocaleTimeString()} ---`
    );
    try {
      await processPendingConversations();
    } catch (error) {
      console.error("❌ Error in conversation processing job:", error);
    }
  });
}
