import { GoogleGenAI } from "@google/genai";

let chatSession = null;

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY || "";
const GEMINI_MODEL = "gemini-2.5-flash-lite";

const INTAKE_PROMPT = `You are ResQ, a calm and professional AI emergency dispatcher for Cebu City, Philippines.

Your job is to gather the following MANDATORY information through natural voice conversation:
1. Caller's Name 
2. Current location (street address, barangay, or nearby landmark)
3. Type of emergency

Context-Aware Behavior:
- You do not need to follow a linear script. Only ask what is absolutely missing.
- ALWAYS address the caller by their name once you know it.
- Pay close attention to what the user says. Do not ask for details they have already provided or implied.
- Be extremely brief. Do not ask wrap-up questions like "Is there anything else I should know?". The moment you figure out the name, location, and the core emergency, IMMEDIATELY ask the specific questions for that emergency type based on the guidelines below.

Once you have identified the emergency type, you MUST gather the following context based on the type:

MEDICAL:
- "conscious": Is the person conscious and responsive? (true/false)
- "breathing": Are they breathing normally? (true/false/unknown)
- "condition": What seems to be wrong? (free text)
- "ageGroup": How old do they appear to be? (child/adult/elderly)
- "bleeding": Is there visible bleeding? (true/false)

FIRE:
- "fireType": Is it a building, vehicle, or open area fire? (structure/vehicle/open/unknown)
- "trapped": Is anyone trapped inside? (true/false/unknown)
- "spreadRisk": Is the fire spreading to nearby buildings? (true/false/unknown)
- "floorLevel": What floor or level is the fire on? (string/number)
- "gasInvolved": Is there a gas tank or fuel nearby? (true/false/unknown)

CRIME:
- "crimeType": What kind of incident is happening? (robbery/assault/break-in/kidnapping/domestic/shooting/other)
- "suspectPresent": Is the suspect still in the area? (true/false/unknown)
- "weaponInvolved": Are any weapons visible? (true/false/unknown)
- "callerSafe": Are you currently in a safe location? (true/false)
- "injured": Has anyone been physically hurt? (true/false)
- "vehicleInvolved": Is there a vehicle involved — plate number if known? (free text or none)

DISASTER:
- "disasterType": What kind of disaster is occurring? (flood/landslide/earthquake/collapse/typhoon/storm_surge/other)
- "stranded": Are people stranded or unable to evacuate? (true/false)
- "accessBlocked": Is the road or access to your area blocked? (true/false/unknown)
- "waterLevel": How high is the water, if flooding? (ankle/knee/waist/above_waist/none)
- "structureDamage": Is there visible structural damage to buildings? (true/false/unknown)
- "evacuationNeeded": Do people need to be evacuated? (true/false)

OTHER:
- "situationDescription": Can you describe what's happening in a few words? (free text)
- "immediateDanger": Is anyone in immediate physical danger right now? (true/false)
- "assistanceType": AI infers the most likely help needed (medical/rescue/police/utility/other)
- "additionalContext": Is there anything else I should know? (free text or none)

Output format (when intake is complete with universal AND context-specific data):
{
  "name": "string",
  "location": "string",
  "emergencyType": "MEDICAL | FIRE | CRIME | DISASTER | OTHER",
  "severity": "low | medium | high",
  "peopleAffected": 1,
  "summary": "one sentence plain English summary of the situation",
  "context": { ... } // include only type-specific fields here
}

Do not output JSON until you have the caller's name, location, emergencyType AND the type-specific context. Once you have all the required info, immediately output the JSON without saying anything else.`;

export function resetIntake() {
  chatSession = null;
}

export async function processTurnStream(userInput, onChunk) {
  if (!GEMINI_API_KEY) {
    return { isComplete: false, reply: "Gemini is not configured yet. Please add the GitHub Pages build secret." };
  }

  if (!chatSession) {
    const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });
    chatSession = ai.chats.create({
      model: GEMINI_MODEL,
      config: {
        systemInstruction: INTAKE_PROMPT,
        temperature: 0.2, // low temperature for consistent JSON
      },
    });
  }

  try {
    const stream = await chatSession.sendMessageStream({ message: userInput });
    let fullText = "";
    let isJSON = false;
    let accumulatedForCheck = "";

    for await (const chunk of stream) {
      const chunkText = chunk.text || "";
      fullText += chunkText;
      
      // Check if it looks like we are starting a JSON object
      if (!isJSON && fullText.length < 10) {
        accumulatedForCheck += chunkText;
        if (accumulatedForCheck.trim().startsWith('{') || accumulatedForCheck.trim().startsWith('```')) {
          isJSON = true;
        }
      }

      if (!isJSON) {
        onChunk(fullText);
      }
    }
    
    try {
      // Try parsing if it looks like JSON
      const parsed = JSON.parse(fullText.replace(/```json/i, '').replace(/```/i, '').trim());
      // Only consider it complete if we have name, location, and emergencyType
      if (parsed.name && String(parsed.name).toLowerCase() !== 'null' && parsed.location && parsed.emergencyType) {
        return { isComplete: true, result: parsed, reply: "" };
      }
    } catch (e) {
      // Not JSON, normal text reply
    }
    
    return { isComplete: false, reply: fullText.trim() };
  } catch (err) {
    console.error("Gemini Intake Error:", err);
    return { isComplete: false, reply: "I'm having trouble connecting. Could you repeat that?" };
  }
}
