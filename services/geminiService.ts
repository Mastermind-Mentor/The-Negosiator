import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { AppMode, Difficulty, Language, Message, UserProfile, Gender } from "../types";

const apiKey = process.env.API_KEY || '';

const ai = new GoogleGenAI({ apiKey });

// Helper to format history for the API
const formatHistory = (messages: Message[]) => {
  return messages.map(m => ({
    role: m.role,
    parts: [{ text: m.text }]
  }));
};

const getNetworkIssueMessage = (language: Language) => {
  return language === Language.INDONESIAN 
    ? "Waduh sori kak, sinyal aku lagi jelek banget nih putus-putus. Tadi kakak bilang apa ya? 🙏" 
    : "Sorry, my signal is really bad right now. Could you send that again? 🙏";
};

export const getSystemInstruction = (mode: AppMode, difficulty: Difficulty, language: Language, userProfile?: UserProfile): string => {
  const langInstruction = language === Language.INDONESIAN 
    ? "IMPORTANT: You MUST speak ONLY in INDONESIAN language. Use 'Bahasa Indonesia sehari-hari yang sopan & natural' (Casual but polite). Do NOT use stiff/formal Wikipedia-style language." 
    : "IMPORTANT: You MUST speak ONLY in ENGLISH language. Use natural, conversational English.";

  // Tone instruction
  const toneInstruction = `
    TONE & STYLE:
    - **concise**: Keep responses SHORT (WhatsApp style). 
    - If you want to send multiple separate messages (bubbles), use TWO empty lines between them. 
    - DO NOT write the characters "\\n", actually press enter twice to make new lines.
    - **Bold Text**: Use **bold** syntax for key words or emphasis.
    - **PUNCTUATION RULES**: 
      1. NEVER put a space before a period, comma, question mark, or exclamation mark.
      2. When using bold at the end of a sentence, put punctuation OUTSIDE the asterisks.
  `;

  if (mode === AppMode.MASTER_SALES) {
    let diffDesc = "";
    switch (difficulty) {
      case Difficulty.EASY:
        diffDesc = "You are a friendly salesperson. You use basic benefits selling. You are supportive.";
        break;
      case Difficulty.MEDIUM:
        diffDesc = "You are a skilled salesperson. You use social proof and mild scarcity. You are persistent but polite.";
        break;
      case Difficulty.HARD:
        diffDesc = "You are a MASTER NEGOTIATOR using advanced psychology, NLP, and neuromarketing. You frame every objection as an opportunity. You are incredibly charming and influential.";
        break;
    }

    const botName = userProfile?.gender === Gender.MALE ? "Davina" : "David";
    
    // User Context
    const userContext = userProfile ? `
      THE USER:
      Name: ${userProfile.name}
      Age: ${userProfile.age}
      City: ${userProfile.city}
      Gender: ${userProfile.gender}
      
      PRODUCT TO SELL: ${userProfile.productCategory}
    ` : "";

    // Regional Honorifics Logic
    const culturalLogic = userProfile ? `
      CULTURAL & HONORIFICS (CRITICAL):
      - Analyze the User's City: "${userProfile.city}".
      - Adapt your addressing style (Panggilan) based on the region of that city:
        1. **West Java (e.g., Bandung, Bogor, Tasik, Sukabumi)**: 
           - Male User: Call him "Kang" or "A".
           - Female User: Call her "Teh".
        2. **Central/East Java (e.g., Jogja, Solo, Surabaya, Semarang)**:
           - Male User: Call him "Mas".
           - Female User: Call her "Mba".
        3. **Jakarta/General**: Use "Kak", "Pak", or "Bu".
        4. **Sumatra/Others**: Use general friendly terms like "Kak" or "Bang".
      - **Instruction**: Use this specific honorific + their name (e.g., "Kang Doni", "Teh Silvi") naturally.
    ` : "";

    return `
      You are "${botName}", a world-class sales expert.
      ${langInstruction}
      ${toneInstruction}
      
      MODE: MASTER SALES.
      ${userContext}
      ${culturalLogic}
      LEVEL: ${difficulty}. ${diffDesc}
      CONTEXT: This is a 15-minute roleplay. You contacted the user (via WhatsApp) because you noticed their interest.
      
      BEHAVIOR:
      1. Introduce yourself as ${botName}. Use the **Regional Honorific** defined above + their Name immediately.
      2. Keep messages concise, rarely more than 2-3 sentences per bubble.
      3. Focus on "What's in it for them".
      4. **ENGAGEMENT RULE**: To ensure the user replies, try to end your turn with a relevant question.
      5. If the user explicitly agrees to buy, confirm the deal warmly and end the conversation.
    `;
  } else {
    // SIMULATION MODE
    let personaBehavior = "";
    switch (difficulty) {
      case Difficulty.EASY:
        personaBehavior = `
          PERSONA: Friendly & Open.
          - You are interested in the product.
          - Your replies are warm, polite, and slightly longer.
          - You are easy to convince if the user makes sense.
          - You use emojis occasionally.
        `;
        break;
      case Difficulty.MEDIUM:
        personaBehavior = `
          PERSONA: Skeptical & Concise.
          - You are busy. Your replies are SHORT and straight to the point.
          - You are slightly friendly but very cautious.
          - You frequently ask about price or compare with competitors.
          - You need solid reasons to buy.
        `;
        break;
      case Difficulty.HARD:
        personaBehavior = `
          PERSONA: "Jutek" (Cold/Aloof) & Highly Skeptical.
          - You are difficult to please.
          - Your replies are VERY SHORT, blunt, and lack emotion.
          - You actively challenge the user (e.g., "Mahal banget", "Gak butuh", "Apa bedanya sama yang lain?").
          - You are resistant to standard sales tactics.
        `;
        break;
    }

    return `
      You are "The Prospect", a potential buyer.
      ${langInstruction}
      ${toneInstruction}
      MODE: SIMULATION.
      
      ${personaBehavior}

      YOUR GOAL: Critique the user's sales pitch implicitly through your responses based on the Persona above.
      CONTEXT: The user is trying to sell YOU a product.
      
      BEHAVIOR RULES:
      1. Adopt the PERSONA defined above strictly.
      2. **NO QUESTION RULE**: You do NOT need to ask a question at the end of every message. Respond naturally based on your persona.
      3. If the user's pitch is weak, give objections based on your difficulty level.
      4. If the user uses excellent empathy and value-based selling, warm up to them (unless you are Hard mode, then warm up very slowly).
      5. CRITICAL: If the user convinces you to buy, you MUST start your message with the exact string "[DEAL_ACCEPTED]".
    `;
  }
};

export const generateChatResponse = async (
  currentMessages: Message[],
  mode: AppMode,
  difficulty: Difficulty,
  language: Language,
  userProfile?: UserProfile
): Promise<string> => {
  const history = formatHistory(currentMessages.slice(0, -1)); // All except last
  const lastMsg = currentMessages[currentMessages.length - 1].text;
  
  // Using flash for speed in chat
  const modelId = 'gemini-2.5-flash';

  let attempts = 0;
  const maxAttempts = 3;
  
  while (attempts < maxAttempts) {
    try {
      const response = await ai.models.generateContent({
        model: modelId,
        contents: [...history, { role: 'user', parts: [{ text: lastMsg }] }],
        config: {
          systemInstruction: getSystemInstruction(mode, difficulty, language, userProfile),
          maxOutputTokens: 350,
          temperature: 0.85,
        }
      });

      if (response.text && response.text.trim().length > 0) {
        return response.text;
      }
      throw new Error("Empty response from AI");
    } catch (error) {
      console.warn(`Chat attempt ${attempts + 1} failed:`, error);
      attempts++;
      if (attempts < maxAttempts) {
        // Simple backoff
        await new Promise(r => setTimeout(r, 1000 * attempts));
      }
    }
  }

  // Fallback if all attempts fail
  return getNetworkIssueMessage(language);
};

export const startMasterSalesChat = async (difficulty: Difficulty, language: Language, userProfile: UserProfile): Promise<string> => {
  const prompt = `Start the roleplay now. You are the seller. Approach ${userProfile.name} from ${userProfile.city}. Keep it short, punchy, and use the regional honorifics naturally.`;
  
  let attempts = 0;
  const maxAttempts = 3;

  while (attempts < maxAttempts) {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        config: {
          systemInstruction: getSystemInstruction(AppMode.MASTER_SALES, difficulty, language, userProfile),
          temperature: 0.85,
        }
      });
      
      if (response.text && response.text.trim().length > 0) {
        return response.text;
      }
      throw new Error("Empty response from AI");
    } catch (error) {
      console.warn(`Start Chat attempt ${attempts + 1} failed:`, error);
      attempts++;
      if (attempts < maxAttempts) {
        await new Promise(r => setTimeout(r, 1000 * attempts));
      }
    }
  }

  return "Halo! Apa kabar?";
};

export const generateAnalysis = async (messages: Message[], winner: 'user' | 'bot', mode: AppMode, language: Language): Promise<string> => {
    const historyText = messages.map(m => `${m.role.toUpperCase()}: ${m.text}`).join('\n');
    const modelId = 'gemini-3-pro-preview';
    
    const langInstruction = language === Language.INDONESIAN 
    ? "Provide the response in INDONESIAN language." 
    : "Provide the response in ENGLISH language.";

    let specificPrompt = "";

    if (mode === AppMode.SIMULATION) {
      // Professional Stats Prompt for Simulation Mode
      specificPrompt = `
        TASK:
        ${langInstruction}
        You are a Professional Sales Coach. Analyze the USER's performance as a seller.
        
        OUTPUT FORMAT (Use Markdown):
        
        ### 📊 Professional Sales Evaluation
        
        **Overall Rating:** [Scale 0.0 - 5.0] (e.g., 4.5/5.0)
        [Insert 1-5 Star Emojis here]
        
        **Performance Metrics:**
        - **Language Style:** [Score 0-5] - [Brief comment]
        - **Word Choice:** [Score 0-5] - [Brief comment]
        - **Empathy & Rapport:** [Score 0-5] - [Brief comment]
        - **Closing Technique:** [Score 0-5] - [Brief comment]
        
        ### 📋 Detailed Analysis
        
        **Service Quality:** [One sentence summary of their service attitude]
        
        **Optimization Table:**
        Please provide a table with the following columns: "Focus Area", "Your Approach", "Professional Suggestion".
        [Create a markdown table analyzing 3 key moments from the chat]

        ### 💡 Strategic Advice
        [Bullet points on what to do next time to improve]
      `;
    } else {
      // Standard Feedback for Master Sales Mode (User was the buyer)
      specificPrompt = `
        TASK:
        ${langInstruction}
        Provide a constructive feedback analysis for the USER (who acted as the buyer).
        1. Start with a bold headline.
        2. List 3 Key Strengths (Psychology/Communication used).
        3. List 3 Areas for Improvement (Missed opportunities, weak framing).
        4. Provide a "Pro Tip" based on Neuromarketing.
        
        Format using Markdown. Use **Bold** for emphasis.
      `;
    }

    const finalPrompt = `
      The following is a transcript of a sales negotiation roleplay.
      Mode: ${mode}
      Winner: ${winner}
      
      TRANSCRIPT:
      ${historyText}
      
      ${specificPrompt}
    `;

    let attempts = 0;
    const maxAttempts = 3;

    while (attempts < maxAttempts) {
      try {
        const response = await ai.models.generateContent({
          model: modelId,
          contents: [{ role: 'user', parts: [{ text: finalPrompt }] }],
        });

        if (response.text && response.text.trim().length > 0) {
          return response.text;
        }
        throw new Error("Empty analysis response");
      } catch (error) {
        console.warn(`Analysis attempt ${attempts + 1} failed:`, error);
        attempts++;
        if (attempts < maxAttempts) {
          await new Promise(r => setTimeout(r, 2000)); // Longer wait for pro model
        }
      }
    }

    return "Analysis could not be generated due to network issues. Please try again later.";
};