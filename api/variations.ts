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
    const { draft, faqs = [], replies = [] } = req.body;

    if (!draft) {
      return res.status(400).json({ error: "Draft message is required" });
    }

    const ai = getGeminiClient();

    const faqContext = faqs.map((f: any) => `Q: ${f.question}\nA: ${f.answer}`).join("\n\n");
    const repliesContext = replies.map((r: any) => `- [${r.title}]: ${r.content}`).join("\n");

    const systemInstruction = `
You are a brilliant sales content copywriter.
The user will provide a draft response or keyword list meant for a customer.
Your job is to rewrite this reply into Exactly 3 or 4 premium, professional, polite, and sales-focused variations in Bengali (Bangla/Banglish).

Context for terms/products:
--- FAQs ---
${faqContext || ""}
--- Response Templates ---
${repliesContext || ""}

Guidelines:
- Generate 3 or 4 diverse variations (e.g., one ultra-polite, one short & fast, one persuasive with call-to-action, one discount/urgency focused if appropriate).
- High-quality natural Bengali ("Apni" form) or sleek conversational Bengali-English blend suited for F-Commerce and WhatsApp sales in Bangladesh.
- Format the response strictly as a JSON list of strings (an array of strings), containing ONLY the variations. 
- Do not output markdown code blocks (like \`\`\`json ... \`\`\`) in your text unless they are within the response schema requirement, but to ensure perfect parsing: output a valid JSON array of strings.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Draft to rewrite: "${draft}"`,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.8,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.STRING
          },
          description: "A list of 3-4 professional alternative variations of the draft text."
        }
      },
    });

    let variations = [];
    try {
      variations = JSON.parse(response.text || "[]");
    } catch {
      variations = [response.text];
    }

    res.status(200).json({ variations });
  } catch (error: any) {
    console.error("Vercel API Variations Error:", error);
    res.status(500).json({ error: error.message || "Failed to generate variations" });
  }
}
