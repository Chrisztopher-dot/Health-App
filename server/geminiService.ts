import { GoogleGenAI, Type, Schema } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const apiKey = process.env.GEMINI_API_KEY || '';
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

export const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

const FOOD_ANALYSIS_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    name: { type: Type.STRING },
    detectedCategory: {
      type: Type.STRING,
      enum: ['protein', 'grain', 'salad', 'soup', 'pasta', 'dessert', 'beverage', 'mixed'],
    },
    baseServingDescription: { type: Type.STRING },
    calories: { type: Type.NUMBER },
    carbsGrams: { type: Type.NUMBER },
    fiberGrams: { type: Type.NUMBER },
    proteinGrams: { type: Type.NUMBER },
    fatGrams: { type: Type.NUMBER },
    saturatedFatGrams: { type: Type.NUMBER },
    sodiumMg: { type: Type.NUMBER },
    potassiumMg: { type: Type.NUMBER },
    glycemicLoad: {
      type: Type.STRING,
      enum: ['low', 'medium', 'high'],
    },
    confidenceScore: { type: Type.NUMBER },
    emoji: { type: Type.STRING },
    ingredients: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          category: { type: Type.STRING },
          estimatedAmount: { type: Type.STRING },
          isHealthyHighlight: { type: Type.BOOLEAN },
        },
        required: ['name', 'category', 'estimatedAmount', 'isHealthyHighlight'],
      },
    },
    bloodPressureAssessment: {
      type: Type.OBJECT,
      properties: {
        status: {
          type: Type.STRING,
          enum: ['safe', 'caution', 'high_risk'],
        },
        sodiumLevelDescription: { type: Type.STRING },
        details: { type: Type.STRING },
      },
      required: ['status', 'sodiumLevelDescription', 'details'],
    },
    bloodSugarAssessment: {
      type: Type.OBJECT,
      properties: {
        status: {
          type: Type.STRING,
          enum: ['good', 'moderate', 'watch_out'],
        },
        details: { type: Type.STRING },
      },
      required: ['status', 'details'],
    },
    diningOutSmartTips: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
  },
  required: [
    'name',
    'detectedCategory',
    'baseServingDescription',
    'calories',
    'carbsGrams',
    'fiberGrams',
    'proteinGrams',
    'fatGrams',
    'saturatedFatGrams',
    'sodiumMg',
    'potassiumMg',
    'glycemicLoad',
    'confidenceScore',
    'emoji',
    'ingredients',
    'bloodPressureAssessment',
    'bloodSugarAssessment',
    'diningOutSmartTips',
  ],
};

const PILL_BOTTLE_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    name: { type: Type.STRING },
    dosage: { type: Type.STRING },
    instructions: { type: Type.STRING },
    timeOfDay: {
      type: Type.STRING,
      enum: ['morning', 'afternoon', 'evening', 'bedtime'],
    },
    pillsRemaining: { type: Type.NUMBER },
  },
  required: ['name', 'dosage', 'instructions', 'timeOfDay'],
};

export class GeminiBackendService {
  public static isConfigured(): boolean {
    return !!ai && !!apiKey;
  }

  public static getModelName(): string {
    return GEMINI_MODEL;
  }

  /**
   * Analyze food image or video frame with Google Gemini Vision AI
   */
  public static async analyzeFood(
    imageDataBase64: string,
    mimeType: string = 'image/jpeg',
    hint?: string,
    profileContext?: { age?: number; hasHypertension?: boolean }
  ) {
    if (!ai) {
      throw new Error('GEMINI_API_KEY is not configured in server environment.');
    }

    // Clean base64 header if present (e.g. data:image/jpeg;base64,...)
    const cleanBase64 = imageDataBase64
      .replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '')
      .replace(/^data:video\/[a-zA-Z0-9+.-]+;base64,/, '');

    const prompt = `You are a clinical geriatric dietitian and nutritionist AI assistant.
Analyze this meal photo/video frame.
User context: Senior citizen (${profileContext?.age || 75} years old), focusing on cardiovascular health, hypertension management, and stable blood sugar.
Estimate portion sizes, calories, macros, sodium (mg), and potassium (mg) accurately.
Provide practical dining-out and senior-friendly tips.
${hint ? `User context/filename hint: ${hint}` : ''}`;

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: [
        {
          role: 'user',
          parts: [
            { text: prompt },
            {
              inlineData: {
                data: cleanBase64,
                mimeType: mimeType.startsWith('video/') ? 'image/jpeg' : mimeType,
              },
            },
          ],
        },
      ],
      config: {
        responseMimeType: 'application/json',
        responseSchema: FOOD_ANALYSIS_SCHEMA,
        temperature: 0.2,
      },
    });

    const textResponse = response.text || '{}';
    return JSON.parse(textResponse);
  }

  /**
   * Conversational Health Check-In assistant response
   */
  public static async generateCheckInResponse(
    messages: { sender: 'ai' | 'user'; text: string }[],
    userMessage: string,
    profileContext?: any
  ) {
    if (!ai) {
      throw new Error('GEMINI_API_KEY is not configured in server environment.');
    }

    const conversationHistory = messages
      .map((m) => `${m.sender === 'user' ? 'Senior User' : 'Health Companion AI'}: ${m.text}`)
      .join('\n');

    const prompt = `You are a warm, gentle, empathetic AI health companion for a senior citizen named ${profileContext?.name || 'Friend'}.
You are conducting a quick morning health check-in.
The conversation history so far:
${conversationHistory}

Latest message from senior: "${userMessage}"

Respond in 1 to 3 comforting, clear, spoken-friendly sentences.
Ask gently about any missing check-in details (mood, energy 1-10, sleep 1-10, blood pressure numbers if measured, medications taken, or symptoms).
If they shared their health status, acknowledge it with warmth and praise them for keeping track.`;

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        temperature: 0.7,
        maxOutputTokens: 300,
      },
    });

    return response.text || '';
  }

  /**
   * Answer retrospective health queries
   */
  public static async answerHealthHistoryQuery(
    question: string,
    recordsSummary: any[],
    profileContext?: any
  ) {
    if (!ai) {
      throw new Error('GEMINI_API_KEY is not configured in server environment.');
    }

    const prompt = `You are a senior-focused clinical analytics assistant.
User Profile: ${profileContext?.name || 'Senior'}, target blood pressure: max ${profileContext?.targetSystolicMax || 130}/${profileContext?.targetDiastolicMax || 85} mmHg.
Past Health History Records:
${JSON.stringify(recordsSummary.slice(-30), null, 2)}

Question: "${question}"

Provide a clear, comforting, and direct 2-3 sentence summary answer based on their actual logged check-in data. Highlight dates and blood pressure trends if applicable.`;

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        temperature: 0.3,
        maxOutputTokens: 400,
      },
    });

    return response.text || '';
  }

  /**
   * Scan a prescription bottle label photo to extract medication details
   */
  public static async scanPillBottle(imageDataBase64: string, mimeType: string = 'image/jpeg') {
    if (!ai) {
      throw new Error('GEMINI_API_KEY is not configured in server environment.');
    }

    const cleanBase64 = imageDataBase64
      .replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '');

    const prompt = `Read this prescription medication bottle label carefully for a senior citizen.
Extract the medication name, dosage strength (e.g. "10 mg"), clear plain-English instructions, best time of day (morning, afternoon, evening, or bedtime), and pill quantity if visible.`;

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: [
        {
          role: 'user',
          parts: [
            { text: prompt },
            {
              inlineData: {
                data: cleanBase64,
                mimeType,
              },
            },
          ],
        },
      ],
      config: {
        responseMimeType: 'application/json',
        responseSchema: PILL_BOTTLE_SCHEMA,
        temperature: 0.1,
      },
    });

    return JSON.parse(response.text || '{}');
  }

  /**
   * Discover real-world senior-friendly outings, accessible gardens, farmers markets,
   * and low-sodium / vegetarian dining for any city worldwide.
   */
  public static async discoverLocalEvents(
    city: string,
    country?: string,
    lat?: number,
    lon?: number
  ) {
    if (!ai) {
      throw new Error('GEMINI_API_KEY is not configured in server environment.');
    }

    const locationDesc = country ? `${city}, ${country}` : city;
    const coordsHint =
      Number.isFinite(lat) && Number.isFinite(lon)
        ? ` (approximate coordinates: ${lat}, ${lon})`
        : '';

    const prompt = `Suggest 4 real, well-known, senior-friendly outings in ${locationDesc}${coordsHint}:
1. One vegetarian or low-sodium friendly restaurant/café
2. One flat, accessible park, promenade, or botanical garden walk
3. One farmers market or cultural museum/concert hall
4. One calm community or heritage gathering spot

Return a JSON array of objects with these exact fields:
- title (string)
- category (one of: "restaurant", "nature_walk", "farmers_market", "art_culture", "music_concert", "community")
- locationName (string: neighborhood/address in ${locationDesc})
- dateRange (string: typical open days)
- time (string: typical daytime hours)
- description (string: 1-2 warm sentences for older adults)
- highlights (array of 3-4 short strings)
- admission (string: e.g. "Free Entry", "Senior Discount", or typical price range)
- emoji (single emoji)
- seniorFriendlyNotes (string: step-free access, seating, quiet times)
- weatherTip (string: brief seasonal tip for ${locationDesc})`;

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        temperature: 0.4,
      },
    });

    const parsed = JSON.parse(response.text || '[]');
    return Array.isArray(parsed) ? parsed : [];
  }
}
