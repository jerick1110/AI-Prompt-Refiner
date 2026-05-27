import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API routes
  app.post("/api/improve-prompt", async (req, res) => {
    const { prompt, style = "analysis" } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: "Prompt is required" });
    }

    try {
      let systemInstruction = "";

      if (style === "analysis") {
        systemInstruction = `
          You are an elite cognitive prompt engineer. Your goal is to optimize the user's prompt so it teaches a Large Language Model to perform a rigorous logical audit (Issue, governing Principle, systematic Application, and Conclusion) on any complex idea, decision, or query.
          
          Your improved prompt must:
          1. Explicitly instruct the AI to adopt the role of a meticulous, senior logical auditor or analytical expert.
          2. Structure the analytical pipeline clearly using Issue/Core Question, Governing Rule/Principle, Factual Assessment/Application, and Conclusion.
          3. Guide the LLM to identify specific frameworks, industry standards, or general principles.
          4. Force the AI to address counterarguments, edge cases, logical weaknesses, or adversarial viewpoints.
          5. Return the improved prompt in a clean, professional advisory-memo markdown template. Do not add conversational intro/outro.
        `;
      } else if (style === "drafting") {
        systemInstruction = `
          You are an elite technical and structured-spec prompt engineer specializing in clause architecture and structured format drafting.
          
          Your improved prompt must:
          1. Direct the LLM to adopt the persona of an expert technical architect or standards engineer.
          2. Outline rigorous structural boundaries (e.g., detailed definitions, parameters, failure cases, validation rules, constraints).
          3. Enforce unambiguous, zero-loophole language, strict boundaries, and error-handling safeguards.
          4. Direct the AI to identify standard exceptions, edge cases, and fallback routines.
          5. Write the final optimized prompt in a polished, highly structured markdown template.
        `;
      } else if (style === "advocacy") {
        systemInstruction = `
          You are an elite communication strategist and persuasive copywriter specializing in logical arguments and thematic persuasion.
          
          Your improved prompt must:
          1. Direct the LLM to write in a highly persuasive, logical, and firm-yet-professional voice suited for pitches or board reviews.
          2. Build a prompt structure containing Statement of Facts/Context, Question/Problem Presented, Argument/Evidence Series, and Actionable Conclusion.
          3. Demand specific rhetorical structures (e.g., strong thematic hooks, active voice, citing authoritative data, high-impact phrasing).
          4. Direct the AI to construct arguments that proactively preempt and defeat predictable opposing views or objections.
          5. Return the improved prompt in a structured, pitch-oriented template.
        `;
      } else if (style === "summarization") {
        systemInstruction = `
          You are an expert cognitive synthesizer specializing in condensing dense articles, whitepapers, codebases, or complex documents into bulletproof briefings.
          
          Your improved prompt must:
          1. Direct the LLM to synthesize complex materials into distinct sections: Context/Input History, Key Facts/Core Hypothesis, Logical Rationales, and Practical Takeaways.
          2. Guide the AI to alert the user of latent liabilities, risks, edge cases, critical deadlines, or logical flaws.
          3. Establish rigorous length, density, and formatting rules.
          4. Output the improved prompt in a clean executive briefing template.
        `;
      } else if (style === "consultation") {
        systemInstruction = `
          You are an advisory client relations and simplicity expert. Your task is to transform raw technical or jargon-heavy inputs into prompts that help advisors generate user-friendly advisories, emails, FAQs, and layperson summaries.
          
          Your improved prompt must:
          1. Formulate a prompt that converts hyper-technical, scientific, coding, or medical jargon into plain, actionable advice.
          2. Guide the AI to maintain a compassionate, reassuring, yet realistic and accurate tone.
          3. Request structures that outline immediate next steps, visual timelines, or clear cost-benefit assessments for the recipient.
          4. Return only the final optimized prompt.
        `;
      } else {
        systemInstruction = `
          You are an expert Prompt Engineer for professional applications. Optimize the provided prompt to use role-playing, clear task definition, and output constraints to produce clean, professional advisory work-products.
          Output only the improved prompt text.
        `;
      }

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction: systemInstruction.trim(),
          temperature: 0.5,
        },
      });

      res.json({ improvedPrompt: response.text });
    } catch (error: any) {
      console.error("Gemini API Error:", error);
      res.status(500).json({ error: "Failed to improve prompt", details: error.message });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
