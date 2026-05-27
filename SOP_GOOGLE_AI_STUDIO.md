# Standard Operating Procedure (SOP): Building Full-Stack Apps on Google AI Studio

**Document Reference:** SOP-AIS-001  
**Version:** 1.0.0  
**Effective Date:** May 20, 2026  
**Subject:** Building and Deploying "Goldman Prompt Refiner" Full-Stack Application  
**Target Audience:** Prompt Engineers, Developers, and App Designers  

---

## 1. Executive Summary & Purpose

The purpose of this Standard Operating Procedure (SOP) is to provide an end-to-end guide on configuring, coding, testing, and deploying high-performance web applications using **Google AI Studio (AIS) Build**. 

To illustrate this, we walk through the creation of the **Goldman Prompt Refiner**—a professional, zero-slop utility designed to engineer, structure, and optimize raw prompts using sophisticated engineering templates backed by server-side Gemini 1.5/2.5/3 Pro & Flash models.

---

## 2. Understanding the Google AI Studio Environment

Google AI Studio provides a sandboxed, containerized development environment coupled with a live preview iframe, automatic dependency installs, and instantaneous hot-reloads.

### 2.1 The Port & Routing Constraint
* **Strict Port Binding:** AIS expects development servers to bind to **Port 3000** and **Host `0.0.0.0`**. 
* **Reverse Proxy:** Incoming preview iframe connections are routed through an Nginx proxy layers explicitly hitting Port 3000. Do not attempt to bind to alternative ports (e.g., 5173, 8080) as they will result in rendering timeouts.

### 2.2 Security Architecture (Server-Side Proxy Pattern)
* **Secret Storage:** Sensitive API keys (such as `GEMINI_API_KEY`) are entered once in the **Secrets/Settings panel** of the AIS User Interface. They are injected as environment variables.
* **No Client Keys:** You must never expose secret keys to the browser.
* **Full-Stack Architecture:** The application must run an **Express.js server** that proxies requests to the Gemini API, returning only safe public response payloads back to the React Vite web app.

---

## 3. Project Configuration Files

To build a secure full-stack React app, we maintain a small but specific set of configuration manifests.

### 3.1 Metadata Mapping (`metadata.json`)
The `metadata.json` file controls permissions and platform declarations. We must declare our major capability to utilize server-side APIs:

```json
{
  "name": "Goldman Prompt Refiner",
  "description": "Precision engineering and optimization for AI prompts by Goldman.",
  "requestFramePermissions": [],
  "majorCapabilities": ["MAJOR_CAPABILITY_SERVER_SIDE_GEMINI_API"]
}
```

### 3.2 Main Manifest & Build Targets (`package.json`)
We configure `tsx` to run the active TypeScript Express server in development, and bundle it cleanly using `esbuild` for production:

```json
{
  "name": "goldman-prompt-refiner",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "tsx server.ts",
    "build": "vite build && esbuild server.ts --bundle --platform=node --format=cjs --packages=external --sourcemap --outfile=dist/server.cjs",
    "start": "node dist/server.cjs",
    "lint": "tsc --noEmit"
  }
}
```

---

## 4. Step-by-Step Implementation

### Step 4.1: Establish Environment Templates (`.env.example`)
Create a public `.env.example` to document required values. *DO NOT put real secrets in this file.*

```env
# GEMINI_API_KEY: Automatically loaded from your AIS Secrets Manager at runtime.
GEMINI_API_KEY="YOUR_KEY_HERE"
```

### Step 4.2: Build the Backend proxy (`server.ts`)
Create a secure NodeJS Express server that initializes the `@google/genai` client lazily to avoid initialization failures starting up empty.

```typescript
import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

// Lazily initialized Gemini SDK client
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

  // API Route - Processes the optimization pipeline
  app.post("/api/improve-prompt", async (req, res) => {
    const { prompt, style = "professional" } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: "Prompt is required" });
    }

    try {
      const systemInstruction = `
        You are an expert Prompt Engineer. Your task is to transform a simple, often vague user prompt into a high-quality, structured, and effective prompt for a Large Language Model.
        
        Style: ${style}
        
        Frameworks to consider:
        - RTF (Role, Task, Format)
        - Chain of Thought (Encourage step-by-step thinking)
        - Constraint Engineering (Specific limitations, examples)
        
        Output only the improved prompt text formatted in clean Markdown. Do not include conversational filler unless requested.
      `;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview", // Optimal high-speed model
        contents: prompt,
        config: {
          systemInstruction,
          temperature: 0.7,
        },
      });

      res.json({ improvedPrompt: response.text });
    } catch (error: any) {
      console.error("Gemini API Error:", error);
      res.status(500).json({ error: "Failed to improve prompt", details: error.message });
    }
  });

  // Client Assets Routing Control
  if (process.env.NODE_ENV !== "production") {
    // Development Node - Vite live compiler handles route resolution
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Production Mode - Serve static pre-built assets
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
```

### Step 4.3: Define Visual Styles (`src/index.css`)
Configure Tailwind CSS utilizing clean, high-contrast display typography. Import Inter and JetBrains Mono fonts:

```css
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500;700&display=swap');
@import "tailwindcss";

@theme {
  --font-sans: "Inter", ui-sans-serif, system-ui, sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, SFMono-Regular, monospace;
}

@layer base {
  body {
    @apply bg-[#F0F0EE] text-[#141414] antialiased;
  }
}
```

### Step 4.4: Craft UI Shell Experience (`src/App.tsx`)
Create the main interface matching a Swiss/Minimalist grid. This includes:
1. **Dynamic Layout Toggle:** Swap between Split or Grid view configurations.
2. **Strategy Selectors:** Select Refinement modes (Professional, Creative, Concise, etc.).
3. **Session History:** Side Drawer keeping track of the local prompts array.
4. **Copy-to-Clipboard Flow:** Direct copy feedback mechanism with states.

---

## 5. Deployment & Workspace Actions

Once your code files compile without type errors:

1. **Test Linter Locally:** Run `npm run lint` inside the command bar or workspace panel to confirm no loose imports or trailing expressions break structural builds.
2. **Compile Check:** Build with `npm run build` to verify the bundling structure outputs server.cjs safely.
3. **Connect Secrets:** Click **Secrets** inside Google AI Studio, insert your `GEMINI_API_KEY`, and secure the environment.
4. **Publish / Share:** Click **Share** in the upper right-hand corner of the workspace to expose the development app link, allowing stakeholders to run prompt diagnostics instantly.

---
*Created by Goldman Systems Engineering under AIS Standard Guidelines.*
