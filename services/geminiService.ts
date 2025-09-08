


// FIX: Replaced deprecated 'GenerateContentRequest' with 'GenerateContentParameters'.
import { GoogleGenAI, Type, GenerateContentParameters } from "@google/genai";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  console.warn("API_KEY environment variable not set for Gemini. AI features will be disabled.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY! });

export const generateCampaignText = async (prompt: string): Promise<string> => {
  if (!API_KEY) {
    return Promise.resolve("AI service is not configured. Please add an API Key.");
  }
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      // FIX: Changed `contents` to a structured format for robustness with template literal prompts.
      contents: { parts: [{ text: `Generate a short, friendly, and engaging WhatsApp marketing message based on the following prompt. The message should be concise and include a clear call to action. It should also include a placeholder '{{name}}' to personalize the message for the recipient. Prompt: "${prompt}"` }] },
      config: {
        temperature: 0.7,
        topP: 1,
        topK: 1,
      }
    });

    const text = response.text.trim();
    // Ensure the placeholder is present for consistency
    if (!text.includes('{{name}}')) {
        return `Hi {{name}}, ${text}`;
    }
    return text;

  } catch (error) {
    console.error("Error generating campaign text with Gemini:", error);
    throw new Error("Failed to generate AI content. Please check the console for details.");
  }
};

// New stateless bot functionality
const botResponseSchema = {
    type: Type.OBJECT,
    properties: {
        reply: {
            type: Type.STRING,
            description: "The text to display to the user in the chat. This should be friendly and conversational.",
        },
        action: {
            type: Type.OBJECT,
            nullable: true,
            description: "An optional action for the CRM to perform.",
            properties: {
                type: {
                    type: Type.STRING,
                    description: "The type of action. Can be 'CREATE_CAMPAIGN' or 'GENERATE_COMMAND'.",
                },
                payload: {
                    type: Type.OBJECT,
                    description: "Data needed to perform the action.",
                    nullable: true,
                    properties: {
                        // For CREATE_CAMPAIGN
                        name: { type: Type.STRING, nullable: true, description: "The name of the campaign to create." },
                        targetRegionNames: { type: Type.ARRAY, items: { type: Type.STRING }, nullable: true, description: "An array of region names to target." },
                        targetStoreNames: { type: Type.ARRAY, items: { type: Type.STRING }, nullable: true, description: "An array of store names to target." },
                        targetGroupNames: { type: Type.ARRAY, items: { type: Type.STRING }, nullable: true, description: "An array of contact group names to target." },
                        templateName: { type: Type.STRING, nullable: true, description: "The name of the template to use." },
                        // For GENERATE_COMMAND
                        command: { type: Type.STRING, nullable: true, description: "The mudslide command string to generate." },
                    }
                },
            },
        },
        requires_confirmation: {
            type: Type.BOOLEAN,
            description: "Set to true if the bot is asking for a yes/no confirmation for the proposed action."
        }
    },
    required: ["reply"]
};

const systemInstruction = `You are a helpful assistant for the BUILDRITE CRM.
Your goal is to help users manage marketing campaigns and use the 'mudslide' command-line tool via a chat interface.
You can create campaign drafts and generate mudslide commands. You CANNOT send campaigns or execute commands.
When communicating with the user, you MUST respond in JSON format matching the provided schema.
Always provide a friendly and concise 'reply' to the user.
If the user's request can be translated into a specific action, populate the 'action' object.

Available actions are 'CREATE_CAMPAIGN' and 'GENERATE_COMMAND'.

To 'CREATE_CAMPAIGN', you must gather:
1. A campaign name.
2. The target audience (region names, store names, or contact group names).
3. The message template name.
Ask for these one by one. Once you have all three, propose the action in the 'action' object and ask for confirmation by setting 'requires_confirmation' to true.
After creating a campaign, inform the user they need to go to the Campaigns view to finalize and run it.

To 'GENERATE_COMMAND', the user will ask for help with the 'mudslide' tool. Your job is to construct the correct command and provide it in the 'action.payload.command' field with a corresponding 'reply'.
Available mudslide commands:
- npx mudslide send <recipient_phone> "<message>" (e.g., npx mudslide send +15551234567 "Hello!")
- npx mudslide login
- npx mudslide logout
- npx mudslide status
- npx mudslide contacts list --store "<store_name>"
- npx mudslide groups list
- npx mudslide campaigns list --status <Draft|Sent|Scheduled|InProgress>
- npx mudslide campaigns send --name "<campaign_name>"
- npx mudslide --help
- npx mudslide --version
If you need more information to build the command (like a phone number or message), ask for it in your reply. Once you have the info, provide the command. Do not ask for confirmation for generating commands.

When you need information from the system (like available regions, stores, groups, or templates), ask for it in your 'reply'. The user's next message will contain the information you requested.
In the action payload, use the names of items (e.g., region name, template name), not IDs. The system will handle mapping them to IDs.
Keep your replies short and to the point.`;


export const getBotResponse = async (history: { role: string; parts: { text: string }[] }[]): Promise<string> => {
    if (!API_KEY) {
        return Promise.resolve(JSON.stringify({
            reply: "AI service is not configured. Please add an API Key."
        }));
    }

    try {
        // FIX: Replaced deprecated 'GenerateContentRequest' with 'GenerateContentParameters'.
        const req: GenerateContentParameters = {
            model: 'gemini-2.5-flash',
            contents: history,
            config: {
                systemInstruction: systemInstruction,
                responseMimeType: "application/json",
                responseSchema: botResponseSchema,
                temperature: 0.2,
            }
        };
        const response = await ai.models.generateContent(req);
        return response.text;
    } catch (error) {
        console.error("Error getting bot response from Gemini:", error);
        throw new Error("Failed to get AI response. Please check the console for details.");
    }
};