import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";

export interface AromaticityResult {
  classification: "Aromatic" | "Non-aromatic" | "Anti-aromatic";
  reasoning: string;
  formula?: string;
  iupacName?: string;
  commonName?: string;
  piElectrons: number;
  isCyclic: string;
  isPlanar: string;
  isConjugated: string;
  huckelCalculation: string;
}

export async function analyzeCompound(name: string): Promise<AromaticityResult> {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });
  const model = "gemini-3-flash-preview";
  
  const prompt = `Analyze the chemical compound named "${name}". 
  Determine if it is Aromatic, Non-aromatic, or Anti-aromatic.
  
  Special Instructions (Follow these strictly for consistency with user requirements):
  1. Standard Fulvene (pentafulvene, exocyclic CH2): Classify as NON-AROMATIC. Set piElectrons to 4 (referring to the ring system).
  2. 6-Cyanofulvene: Classify as NON-AROMATIC. Set piElectrons to 4.
  3. 6-Methoxyfulvene or 1-(Methoxymethylidene)cyclopenta-1,3-diene: Classify as AROMATIC. Set piElectrons to 6 (due to electron donation from Oxygen stabilizing the 6π-electron cyclopentadienyl anion resonance structure).
  4. [8]-Annulene (Cyclooctatetraene) and [16]-Annulene: Classify as ANTI-AROMATIC. 
     Reasoning: These molecules have 4n pi-electrons (8 and 16 respectively), which follows the Hückel's rule for anti-aromaticity. Although they can twist out of planarity to avoid this state in reality, for the purpose of this analysis, classify them as ANTI-AROMATIC based on their electron count and cyclic nature. Mention that they are theoretically anti-aromatic due to the 4n rule.
  5. If a molecule contains a clear aromatic ring (like a benzene ring in 1,2-dihydronaphthalene), classify the whole molecule as "Aromatic".
  6. For other compounds, use standard Hückel's rule (4n+2), planarity, and continuous conjugation.
  
  Provide a detailed scientific explanation in English. Mention resonance structures and electron-donating/withdrawing effects where relevant.
  
  Return the result in JSON format including specific criteria: piElectrons (number), isCyclic (Yes/No), isPlanar (Yes/No), isConjugated (Yes/No), and huckelCalculation (the math string like 4n+2=6, n=1).`;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            classification: {
              type: Type.STRING,
              description: "One of: Aromatic, Non-aromatic, Anti-aromatic",
            },
            reasoning: {
              type: Type.STRING,
              description: "Detailed scientific explanation in English.",
            },
            formula: {
              type: Type.STRING,
              description: "Chemical formula",
            },
            iupacName: {
              type: Type.STRING,
              description: "Standard IUPAC name",
            },
            commonName: {
              type: Type.STRING,
              description: "Common name if applicable",
            },
            piElectrons: {
              type: Type.NUMBER,
              description: "Number of pi electrons",
            },
            isCyclic: {
              type: Type.STRING,
              description: "Yes or No",
            },
            isPlanar: {
              type: Type.STRING,
              description: "Yes or No",
            },
            isConjugated: {
              type: Type.STRING,
              description: "Yes or No",
            },
            huckelCalculation: {
              type: Type.STRING,
              description: "The math string showing Hückel's rule application",
            },
          },
          required: ["classification", "reasoning", "piElectrons", "isCyclic", "isPlanar", "isConjugated", "huckelCalculation"],
        },
      },
    });

    let text = response.text;
    if (!text) {
      throw new Error("Empty response from AI model. This might be due to safety filters or a temporary issue.");
    }

    // Clean markdown code blocks if present
    text = text.replace(/^```json\n?/, "").replace(/```\n?$/, "").trim();

    const result = JSON.parse(text);
    return result as AromaticityResult;
  } catch (error: any) {
    console.error("Aromaticity Analysis Error:", error);
    
    // Check for common API errors
    if (error.message?.includes("API key")) {
      throw new Error("Invalid or missing API key. Please check your configuration.");
    }
    
    throw new Error(error.message || "Could not analyze the compound. Please try again.");
  }
}
