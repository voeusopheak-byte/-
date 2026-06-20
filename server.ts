/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini Client Lazily/Safely
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY" || apiKey.trim() === "") {
    return null;
  }
  return new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
}

// API endpoint to generate MCQs based on a user-provided topic
app.post("/api/generate-quiz", async (req, res): Promise<any> => {
  const { topic, difficulty = "medium", numQuestions = 5 } = req.body;

  if (!topic || typeof topic !== "string" || topic.trim() === "") {
    return res.status(400).json({ error: "សូមបញ្ចូលប្រធានបទសំណួរ!" });
  }

  const ai = getGeminiClient();
  if (!ai) {
    return res.status(400).json({
      error: "សូមកំណត់កូនសោសម្ងាត់ GEMINI_API_KEY នៅក្នុងប្រព័ន្ធជាមុនសិន (Settings > Secrets panel)។"
    });
  }

  // Difficulty mapping for instructional prompt
  let difficultyKhmer = "មធ្យម";
  if (difficulty === "easy") difficultyKhmer = "ងាយស្រួល";
  if (difficulty === "hard") difficultyKhmer = "ពិបាក/កម្រិតខ្ពស់";

  const num = Math.min(Math.max(Number(numQuestions) || 5, 2), 15); // limit between 2 and 15

  const prompt = `បង្កើតសំណួរប្រឡងបែបជ្រើសរើសចម្លើយច្រើន (MCQ Quiz) ចំនួន ${num} សំណួរ ជាភាសាខ្មែរ (Cambodian Khmer Language) តាមប្រធានបទកំណត់ដូចខាងក្រោម៖
ប្រធានបទ៖ ${topic}
កម្រិតលំបាក៖ ${difficultyKhmer}

លក្ខខណ្ឌបញ្ជាក់៖
១. រាល់សំណួរនីមួយៗត្រូវមានជម្រើសចម្លើយចំនួន ៤ (A, B, C, D) ជានិច្ច។
២. ត្រូវមានចម្លើយត្រឹមត្រូវតែមួយគត់សម្រាប់សំណួរនីមួយៗ។ correctOptionIndex គឺជាលិបិក្រមពី ០ ដល់ ៣ (0=ជម្រើសទី១, 1=ជម្រើសទី២, 2=ជម្រើសទី៣, 3=ជម្រើសទី៤)។
៣. ត្រូវផ្តល់នូវការបកស្រាយលម្អិត និងច្បាស់លាស់ (explanation) ជាភាសាខ្មែរថាហេតុអ្វីបានជាចម្លើយនោះត្រឹមត្រូវ ដើម្បីឱ្យអ្នករៀនងាយយល់។
៤. ចំណងជើង (title) និងសេចក្តីពិពណ៌នា (description) របស់តេស្តទាំងមូលត្រូវតែស្របនឹងប្រធានបទ ហើយសរសេរជាភាសាខ្មែរ។
៥. រាល់អក្សរ និងវិចារណញ្ញាណទាំងអស់ត្រូវតែមានអក្ខរាវិរុទ្ធត្រឹមត្រូវជាភាសាខ្មែរ។`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are an expert exam creator and educational specialist in Cambodia. Your goal is to write highly educational, engaging, and accurate multiple choice quiz questions in Cambodian Khmer language. Follow the specified JSON output schema strictly.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: {
              type: Type.STRING,
              description: "ចំណងជើងខ្លីទាក់ទាញនៃតេស្ត MCQ នេះជារបៀបភាសាខ្មែរ"
            },
            description: {
              type: Type.STRING,
              description: "សេចក្តីពិពណ៌នាសង្ខេបអំពីគោលបំណងនៃវិញ្ញាសានេះ"
            },
            questions: {
              type: Type.ARRAY,
              description: "បញ្ជីសំណួរ MCQ ទាំងអស់",
              items: {
                type: Type.OBJECT,
                properties: {
                  questionText: {
                    type: Type.STRING,
                    description: "អត្ថបទសំណួរជាភាសាខ្មែរ"
                  },
                  options: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.STRING
                    },
                    description: "ជម្រើសចម្លើយពិតជាមាន ៤ ជម្រើសជានិច្ច"
                  },
                  correctOptionIndex: {
                    type: Type.INTEGER,
                    description: "លិបិក្រមនៃចម្លើយត្រឹមត្រូវ (០ សំដៅលើជម្រើស១, ១ សំដៅលើជម្រើស២, ២ សំដៅលើជម្រើស៣, ៣ សំដៅលើជម្រើស៤)"
                  },
                  explanation: {
                    type: Type.STRING,
                    description: "ការពន្យល់លម្អិតរបស់ចម្លើយដែលត្រូវ ជួយដល់ការយល់ដឹងជាភាសាខ្មែរ"
                  }
                },
                required: ["questionText", "options", "correctOptionIndex", "explanation"]
              }
            }
          },
          required: ["title", "description", "questions"]
        }
      }
    });

    const jsonText = response.text;
    if (!jsonText) {
      throw new Error("Empty response from AI model");
    }

    const quizData = JSON.parse(jsonText.trim());
    
    // Inject custom ID and meta-parameters
    const generatedQuiz = {
      id: "ai-" + Date.now(),
      title: quizData.title || `តេស្តអនុវត្ត៖ ${topic}`,
      description: quizData.description || `វិញ្ញាសាដែលបង្កើតឡើងដោយ AI សម្រាប់ប្រធានបទ៖ ${topic}`,
      questions: quizData.questions,
      durationMinutes: num * 2, // 2 minutes per question
      subject: topic,
      isAI: true
    };

    return res.json(generatedQuiz);
  } catch (error: any) {
    console.error("Gemini Generation Error:", error);
    return res.status(500).json({
      error: `ការបង្កើតសំណួរពី AI បានបរាជ័យ៖ ${error.message || error}`
    });
  }
});

// Vite middleware flow for development or Static builds
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
