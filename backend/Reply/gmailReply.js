import { google } from "googleapis";
import { io } from "../server.js";
function encodeSubject(subject) {
  const encoded = Buffer.from(subject).toString('base64');
  return `=?UTF-8?B?${encoded}?=`;
}


export async function sendReply(auth, options) {
    const { to, subject, replytext, threadId, originalMessageId } = options;
    const gmail = google.gmail({ version: "v1", auth });
    const Finalsubject = subject.startsWith("Re:") ? subject : `Re: ${subject}`;
    const encodedSubject = encodeSubject(Finalsubject);
    const rawMessage = [
        `To: ${to}`,
        `Subject: Re: ${encodedSubject}`,
        'Content-Type: text/plain; charset=utf-8',
        `In-Reply-To: ${originalMessageId}`,
        `References: ${originalMessageId}`,
        '',
        replytext,
    ].join('\n');
    const encodedMessage = Buffer.from(rawMessage).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

    try {
        // --- STEP 1: SEND ---
        const sendResponse = await gmail.users.messages.send({
            userId: 'me',
            requestBody: { raw: encodedMessage, threadId: threadId },
        });
        const sentMessageId = sendResponse.data.id;
        console.log("✅ (1) Reply sent to Gmail API. Sent Message ID:", sentMessageId);

        // --- STEP 2: GET METADATA ---
        const getResponse = await gmail.users.messages.get({
            userId: 'me',
            id: sentMessageId,
            format: 'metadata',
            metadataHeaders: ['Message-ID'],
        });
        console.log("✅ (2) Received metadata response from Gmail.");
        // This log will show us the exact data structure Google is sending back
        console.log("Full 'getResponse.data.payload':", JSON.stringify(getResponse.data.payload, null, 2));

        // --- STEP 3: PARSE HEADER ---
        const messageIdHeader = getResponse.data.payload.headers.find(
            (h) => h.name.toLowerCase() === 'message-id'
        )?.value;
        // This is the most important log. It will show if we found the header or not.
        console.log("✅ (3) Parsed Message-ID Header:", messageIdHeader);

        // --- STEP 4: PREPARE RETURN OBJECT ---
        const result = {
            id: sentMessageId,
            threadId: sendResponse.data.threadId,
            messageIdHeader: messageIdHeader,
        };
        console.log("✅ (4) Returning this object from sendReply:", result);
        return result;

    } catch (error) {
        // --- STEP 5: CATCH ERRORS ---
        console.error("❌ (5) ERROR inside sendReply function:", error.message);
        return null;
    }
}