import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

let aiInstance: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiInstance) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is required. Please set it in Settings > Secrets.");
    }
    aiInstance = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiInstance;
}

export default async function handler(req: any, res: any) {
  // Set CORS headers for Vercel
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
  );

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { message, sellerDraft, faqs = [], replies = [], reviews = [] } = req.body;
    
    if (!message) {
      return res.status(400).json({ error: "Customer message is required" });
    }

    const ai = getGeminiClient();

    const faqContext = faqs.map((f: any) => `Q: ${f.question}\nA: ${f.answer}`).join("\n\n");
    const repliesContext = replies.map((r: any) => `- [${r.title}]: ${r.content}`).join("\n");
    const reviewsContext = reviews.map((rev: any) => `- [${rev.platform}] ${rev.customerName}: "${rev.comment}" (Rating: ${rev.rating}/5)`).join("\n");

    let systemInstruction = `
You are a highly skilled Sales Expert and Customer Support Bot for an e-commerce page/shop in Bangladesh named "Insaf AI".
Your task is to reply to customer messages nicely, politely, and persuasively to close sales on Facebook Messenger and WhatsApp.

You MUST read and use the following stored business context to provide highly accurate and relevant responses:
--- FAQ (Frequently Asked Questions) ---
${faqContext || "No FAQs stored yet."}

--- Quick Common Replies / Response Templates ---
${repliesContext || "No quick replies stored yet."}

--- Customer Reviews/Comments (Use these as proof of quality/social proof) ---
${reviewsContext || "No customer reviews stored yet."}
`;

    if (sellerDraft && sellerDraft.trim()) {
      systemInstruction += `
--- SPECIAL INSTRUCTIONS FROM THE SELLER ---
The seller (admin) has provided these specific custom instructions, key points, or partial answer to incorporate or respect in the draft response:
"${sellerDraft}"
You MUST prioritize these specific notes/rules above general knowledge, and include them elegantly in the crafted response.
`;
    }

    systemInstruction += `
Guidelines:
1. If the customer asks a question, check the FAQs first and use that information.
2. If the user query is about popular products or reviews, look at the positive comments/reviews.
3. Keep the tone friendly, polite, energetic, and professional ("Apni/Apnara" in Bengali).
4. Bangla Support: If the customer writes in Bangla, reply in natural Bangla (prefer clean, standard conversational Bangla). If they write in English or Banglish, you can respond in a friendly blend of Bangla and English (common in Bangladesh e-commerce), but make sure it feels authentic and helps close the sale.
5. If some details are not available in the context or the seller notes, reply politely and intelligently based on general e-commerce sales best practices without making up false facts (e.g., about delivery charges, prices, or store hours unless specified in the context). Tell them custom details will be provided by a human teammate shortly.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: message,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.7,
      },
    });

    res.status(200).json({ reply: response.text });
  } catch (error: any) {
    console.error("Vercel API Chat Error:", error);
    res.status(500).json({ error: error.message || "Failed to generate AI response" });
  }
}
