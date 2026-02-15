import { GoogleGenerativeAI } from "@google/generative-ai";
import { config } from "dotenv";
import dotenv from "dotenv";
dotenv.config();

config();
const genai = new GoogleGenerativeAI(process.env.GOOGLE_AI_API_KEY);

const jsonModel = genai.getGenerativeModel({
    model: "gemini-2.5-flash",
    generationConfig: {
        responseMimeType: "application/json",
    },
});

const textModel = genai.getGenerativeModel({
    model: "gemini-2.5-flash",
});


export async function extractOfferDetails(lastBrandMessageContent, userProfile) {
    const { pricingTiers, forbiddenCategories } = userProfile;

    const pricingDetailsString = Object.entries(pricingTiers)
        .map(([key, value]) => `- "${key}": ${value.description}`)
        .join("\n");

    const forbiddenCategoriesString = forbiddenCategories.join(", ");

    const prompt = `
    ## CORE MISSION
    Analyze the brand's message to extract their budget, requested deliverables, and check for forbidden topics.

    ## DATA & DEFINITIONS
    - **Forbidden Categories**: [${forbiddenCategoriesString}]
    - **Available Deliverables**:
    ${pricingDetailsString}

    ## RULES
    1.  **Budget**: Extract the budget as a single number in USD. If no budget is mentioned, return null.
    2.  **Requested Deliverables**: Identify any deliverables mentioned by the brand that EXACTLY match the keys from the "Available Deliverables" list (e.g., "dedicated-video", "youtube-short"). Return them as an array of strings. If none are explicitly mentioned, return an empty array.
    3.  **Deal Stage**: Classify the negotiation stage based on the following:
        - **"forbidden-topic"**: The brand is asking for a promotion in one of the forbidden categories. THIS IS THE HIGHEST PRIORITY.
        - **"negotiating"**: The brand has proposed a budget AND mentioned at least one deliverable.
        - **"inquiring"**: The brand has NOT proposed a budget, and might be asking for rates or information.
        - **"confusing"**: The brand's request is ambiguous, you cannot confidently extract a budget or clear deliverables, or they are asking for something not on the deliverables list.

    ## BRAND MESSAGE
    """
    ${lastBrandMessageContent}
    """

    ## CRITICAL OUTPUT
    Respond with ONLY a valid JSON object with the keys "budget" (number or null), "requestedDeliverables" (an array of strings), and "dealStage" (string).
    `;

    try {
        const result = await jsonModel.generateContent(prompt);
        return JSON.parse(result.response.text());
    } catch (error) {
        console.error("Error extracting offer details:", error);
        // Fallback to a safe state for manual review
        return { budget: null, requestedDeliverables: [], dealStage: "confusing" };
    }
}


export async function generateNegotiationReply(conversation, user, offerDetails) {
    const { absoluteMinimum } = user.creatorProfile;
    const { budget, dealStage } = offerDetails;
    const { name: creatorName } = user;

    if (dealStage === "forbidden-topic") {
        const newSummary = await generateOrUpdateConversationSummary(conversation, creatorName);
        const reason = "the campaign topic does not align with our content goals";
        const aiResult = await generateReply_PoliteRejection(conversation, user, budget, reason);
        return { ...aiResult, newSummary, action: 'reply' };
    }

    if (budget !== null && budget < absoluteMinimum) {
        const newSummary = await generateOrUpdateConversationSummary(conversation, creatorName);
        const reason = `your proposed budget of $${budget} is below our minimum engagement level of $${absoluteMinimum}`;
        const aiResult = await generateReply_PoliteRejection(conversation, user, budget, reason);
        return { ...aiResult, newSummary, action: 'reply' };
    }
    
    if (budget === null || dealStage === 'inquiring') {
        return generateReply_AskForBudget(conversation, user);
    }
    
    if (dealStage === 'confusing') {
        const newSummary = await generateOrUpdateConversationSummary(conversation, creatorName);
        return {
            action: 'review',
            response: null,
            sentiment: 'yes',
            newSummary,
        };
    }

    if (dealStage === 'negotiating') {
        return generateReply_Negotiate(conversation, user, offerDetails);
    }

    const newSummary = await generateOrUpdateConversationSummary(conversation, creatorName);
    return { action: 'review', response: null, sentiment: 'yes', newSummary };
}



async function generateReply_AskForBudget(conversation, user) {
    const { name: creatorName } = user;
    const { managerName } = user.creatorProfile;
    
    const newSummary = await generateOrUpdateConversationSummary(conversation, creatorName);

    const prompt = `
    ## CORE MISSION
    You are ${managerName}, the partnership manager for ${creatorName}. The brand has inquired about a partnership but has not mentioned a budget. Your ONLY goal is to draft a polite, professional email to ask for their campaign objectives and target budget. DO NOT mention any prices. Keep it concise and friendly.

    ## CONVERSATION SUMMARY
    """
    ${newSummary}
    """

    ## CRITICAL OUTPUT
    Respond with a JSON object containing "response" (the full email text) and "sentiment" ("neutral").
    `;

    const aiResult = await executePrompt(prompt, conversation._id);
    return { ...aiResult, newSummary, action: 'reply' };
}


async function generateReply_PoliteRejection(conversation, user, budget, reason) {
    const { name: creatorName } = user;
    const { managerName } = user.creatorProfile;
    
    const newSummary = await generateOrUpdateConversationSummary(conversation, creatorName);

    const prompt = `
    ## CORE MISSION
    You are ${managerName}, the partnership manager for ${creatorName}. You need to decline an offer. The reason for the rejection is: "${reason}". Your goal is to draft a polite and professional email declining the offer but keeping the door open for future collaborations that might be a better fit. Be firm but kind.

    ## CONVERSATION SUMMARY
    """
    ${newSummary}
    """

    ## CRITICAL OUTPUT
    Respond with a JSON object containing "response" (the full email text) and "sentiment" ("no").
    `;

    const aiResult = await executePrompt(prompt, conversation._id);
    return { ...aiResult, newSummary, action: 'reply' };
}

async function generateReply_Negotiate(conversation, user, offerDetails) {
    const { name: creatorName } = user;
    const { managerName, pricingTiers } = user.creatorProfile;
    const { budget, requestedDeliverables } = offerDetails;
    
    const newSummary = await generateOrUpdateConversationSummary(conversation, creatorName);
    
    // Calculate the value of the requested package
    let calculatedPrice = 0;
    const requestedItemsDescription = [];
    for (const deliverableKey of requestedDeliverables) {
        if (pricingTiers[deliverableKey]) {
            calculatedPrice += pricingTiers[deliverableKey].price;
            requestedItemsDescription.push(pricingTiers[deliverableKey].description);
        }
    }
    

    const lowerBound = calculatedPrice * 0.9;
    if (budget >= lowerBound) {
        return {
            action: 'review', // "Ready to Review"
            response: null,   // Koi reply generate nahi hoga
            sentiment: 'yes',
            newSummary,
        };
    }

    // STEP 2: Agar 10% rule fail hota hai, tabhi yeh prompt run hoga.
    const pricingDetailsString = Object.entries(pricingTiers)
        .map(([key, value]) => `- ${value.description} ("${key}"): $${value.price}`)
        .join("\n");

    const prompt = `
    ## CORE MISSION
    You are ${managerName}, an expert partnership manager for ${creatorName}. Your goal is to draft a strategic, smart reply to a brand's offer based on a strict set of rules.

    ## CONTEXT & DATA
    - Creator's Full Rate Card:
    ${pricingDetailsString}
    - Brand's Original Requested Package: ${requestedItemsDescription.join(", ")}
    - Calculated Standard Price for this Package: $${calculatedPrice}
    - Brand's Proposed Budget: $${budget}
    - Conversation Summary (for context): 
    """
    ${newSummary}
    """

    ## NEGOTIATION STRATEGY & RULES
    Analyze the brand's latest message from the summary and execute ONLY ONE of the following three strategies.

    ---

    **Strategy 1: Offer Alternatives (ONLY if the brand ASKS for them)**
    - **Condition:** The brand's budget is too low for their original request, AND their latest message EXPLICITLY asks for other options. Examples: "What can we get for this budget?", "Can you offer other deliverables?", "Could we do a short instead?".
    - **Action:**
        1. Acknowledge their fixed budget of $${budget}.
        2. Propose all the deliverables that have the value less than or equal to their budget, ensuring the total is as close to $${budget} as possible without exceeding it.
        3. Start a new negotiation based on this new package.

    ---

    **Strategy 2: Polite Rejection (If budget is fixed and they DON'T ask for alternatives)**
    - **Condition:** The conversation summary shows the brand's budget is fixed and below your rate, AND they are insisting on the original package or have given a "take it or leave it" ultimatum WITHOUT asking for other options.
    - **Action:**
        1. Acknowledge their fixed budget.
        2. Politely state that you cannot deliver the requested package for that price.
        3. Wish them well and keep the door open for the future.

    ---

    **Strategy 3: Initial Counter-Offer (Default for all other low offers)**
    - **Condition:** This is the first time you are responding to their low offer, and they have not yet said their budget is fixed or asked for alternatives.
    - **Action:**
        1. Thank the brand for their offer.
        2. Clearly state your standard rate for the package they requested ($${calculatedPrice}).
        3. Ask if they have flexibility to meet your rate.

    ## CRITICAL OUTPUT
    Respond with a JSON object containing "response" (the full email text) and "sentiment" (either "neutral" for negotiation or "no" for rejection).
    `;
    
    const aiResult = await executePrompt(prompt, conversation._id);
    return { ...aiResult, newSummary, action: 'reply' };
}


// ----------------- NO CHANGES BELOW THIS LINE -----------------

async function executePrompt(prompt, conversationId) {
    try {
        const result = await jsonModel.generateContent(prompt);
        const responseText = result.response.text();
        return JSON.parse(responseText);
    } catch (error) {
        console.error(`Error generating AI reply for conversation ${conversationId}:`, error);
        return {
            response: null,
            sentiment: "neutral",
        };
    }
}

async function generateOrUpdateConversationSummary(conversation, creatorName) {
    const previousSummary = conversation.summary || "";
    const messages = conversation.messages || [];

    if (messages.length === 0) {
        return "This is the beginning of the conversation.";
    }

    let prompt;
    if (previousSummary.trim()) {
        const lastMessage = messages[messages.length - 1];
        const sender = lastMessage.sender === "creator" ? creatorName : "Brand";
        const latestMessageString = `From: ${sender}\n\n${lastMessage.content}`;

        prompt = `
        ## YOUR TASK
        Update the "Previous Summary" with the information from the "Latest Message" to create a "New Summary". The new summary should be a single, concise paragraph that seamlessly integrates the new information, maintaining the overall context.

        ## PREVIOUS SUMMARY
        """
        ${previousSummary}
        """

        ## LATEST MESSAGE
        """
        ${latestMessageString}
        """

        ## NEW SUMMARY
        `;

    } else {
        const conversationHistoryString = getConversationHistoryString(conversation, creatorName);
        prompt = `
        Please provide a very brief, one-paragraph summary of the following conversation. Focus on the main topic, the latest proposal or question on the table, and the general sentiment.

        ## CONVERSATION
        """
        ${conversationHistoryString}
        """
        `;
    }

    try {
        const result = await textModel.generateContent(prompt);
        return result.response.text().trim();
    } catch (error) {
        console.error("Error generating/updating conversation summary:", error);
        return previousSummary || "Summary could not be generated.";
    }
}

function getConversationHistoryString(conversation, creatorName) {
    return conversation.messages
        .map((msg) => {
            const sender = msg.sender === "creator" ? creatorName : "Brand";
            return `From: ${sender}\n\n${msg.content}`;
        })
        .join("\n\n---\n\n");
}





