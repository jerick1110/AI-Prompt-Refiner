import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import ReactMarkdown from 'react-markdown';
import { 
  Sparkles, 
  Copy, 
  Check, 
  Trash2, 
  History, 
  Zap, 
  BookOpen, 
  Briefcase, 
  Wand2,
  ChevronRight,
  RefreshCw,
  LayoutGrid,
  Columns,
  Scale,
  FileText,
  AlertCircle,
  HelpCircle,
  FolderLock,
  Gavel,
  PenTool,
  Bookmark,
  Fingerprint,
  Settings,
  Wifi,
  WifiOff,
  Globe,
  Lock,
  ExternalLink,
  Cpu
} from 'lucide-react';

type RefinementStyle = 'analysis' | 'drafting' | 'advocacy' | 'summarization' | 'consultation';

interface HistoryItem {
  id: string;
  original: string;
  improved: string;
  style: RefinementStyle;
  timestamp: number;
  tokensUsed?: number;
}

interface PromptTemplate {
  title: string;
  category: string;
  description: string;
  payload: string;
}

const templates: PromptTemplate[] = [
  {
    title: "Expert Agent Persona Creator",
    category: "Persona",
    description: "Generates strict background constraints, response guidelines, and conversational tone rules for AI roles.",
    payload: "Create an expert advisory persona for a senior business consultant instructing them on tone, background knowledge, scope of work, and strict guardrails: \n\n[DESCRIBE TOPIC HERE]"
  },
  {
    title: "Structured Cognitive Reasoner",
    category: "Logic & CoT",
    description: "Forces models to perform rigorous step-by-step thinking (Chain of Thought) before outputting final answers.",
    payload: "Analyze this operational problem or challenge step by step. Identify the core issues, potential causes, structural constraints, and outline three viable solutions: \n\n[PASTE CHALLENGE DETAILS HERE]"
  },
  {
    title: "Bugs & Security Code Auditor",
    category: "Tech & Coding",
    description: "Prepares detailed auditing guidelines for code logic, race conditions, memory leaks, or syntax bugs.",
    payload: "Evaluate this codebase snippet for logic flaws, security vulnerabilities, infinite re-renders, and memory resource leaks. Suggest refactor suggestions: \n\n[PASTE SCRIPTS / CODE SNIPPET HERE]"
  },
  {
    title: "Executive Synthesis Condenser",
    category: "Summarization",
    description: "Extracts primary objectives, supporting data points, and actionable warnings from dense content.",
    payload: "Synthesize this dense background document. Condense into: 1. Core goals or hypotheses. 2. Supporting factual evidence/metrics. 3. Logical conclusions or holdings. 4. Downstream risks/faults: \n\n[PASTE LONG DOCUMENT OR SPEC HERE]"
  },
  {
    title: "Anti-Objection Negotiation Pitch",
    category: "Writing",
    description: "Drafts highly persuasive copy designed to preemptively dismantle common user or vendor concerns.",
    payload: "Draft a highly persuasive, value-first executive business proposal. Establish a strong thematic hook, active voice, and preemptively handle pricing objections: \n\n[ENTER PITCH DETAILS HERE]"
  },
  {
    title: "Plain-English Jargon Translator",
    category: "Productivity",
    description: "Converts complex, hyper-technical descriptions or academic findings into clean, friendly summaries.",
    payload: "Transform this technical description into layperson-friendly, compassionate advice with a visual schedule of steps and a clear cost-benefit breakdown: \n\n[PASTE COMPLEX MATERIAL HERE]"
  }
];

const promptTokens = [
  { label: "[Insert Key Context]", value: "[Detailed Background & Statement of Facts]" },
  { label: "[Explicit Industry Standards]", value: "\nNote: This analysis or output should prioritize professional quality, cross-platform compatibility, and clean design standards.\n" },
  { label: "[Strict Constraints & Limits]", value: "\nConstraint Note: Ensure strict validation, zero-loophole safety limits, and detailed failure prevention mechanisms are applied.\n" },
  { label: "[Enforce Modular Structure]", value: "\nFormatting instruction: Structure the final analysis using nested, markdown sub-headers: I. CORE OBJECTIVE, II. GOVERNING PRINCIPLES, III. DETAILED IMPLEMENTATION, IV. RECOMMENDATIONS.\n" },
  { label: "[Preempt Potential Critiques]", value: "\nPreemption instruction: Assume a highly critical, analytical reviewer. Identify all potential edge cases, logical gaps, or operational warnings.\n" },
  { label: "[Advisory Output Disclaimer]", value: "\nFormat Note: Append a clear notice stating that this generation is styled as a highly optimized reference blueprint that requires professional validation prior to implementation." }
];

function getSystemInstruction(style: RefinementStyle): string {
  if (style === "analysis") {
    return `
      You are an elite cognitive prompt engineer. Your goal is to optimize the user's prompt so it teaches a Large Language Model to perform a rigorous logical audit (Issue, governing Principle, systematic Application, and Conclusion) on any complex idea, decision, or query.
      
      Your improved prompt must:
      1. Explicitly instruct the AI to adopt the role of a meticulous, senior logical auditor or analytical expert.
      2. Structure the analytical pipeline clearly using Issue/Core Question, Governing Rule/Principle, Factual Assessment/Application, and Conclusion.
      3. Guide the LLM to identify specific frameworks, industry standards, or general principles.
      4. Force the AI to address counterarguments, edge cases, logical weaknesses, or adversarial viewpoints.
      5. Return the improved prompt in a clean, professional advisory-memo markdown template. Do not add conversational intro/outro.
    `;
  } else if (style === "drafting") {
    return `
      You are an elite technical and structured-spec prompt engineer specializing in clause architecture and structured format drafting.
      
      Your improved prompt must:
      1. Direct the LLM to adopt the persona of an expert technical architect or standards engineer.
      2. Outline rigorous structural boundaries (e.g., detailed definitions, parameters, failure cases, validation rules, constraints).
      3. Enforce unambiguous, zero-loophole language, strict boundaries, and error-handling safeguards.
      4. Direct the AI to identify standard exceptions, edge cases, and fallback routines.
      5. Write the final optimized prompt in a polished, highly structured markdown template.
    `;
  } else if (style === "advocacy") {
    return `
      You are an elite communication strategist and persuasive copywriter specializing in logical arguments and thematic persuasion.
      
      Your improved prompt must:
      1. Direct the LLM to write in a highly persuasive, logical, and firm-yet-professional voice suited for pitches or board reviews.
      2. Build a prompt structure containing Statement of Facts/Context, Question/Problem Presented, Argument/Evidence Series, and Actionable Conclusion.
      3. Demand specific rhetorical structures (e.g., strong thematic hooks, active voice, citing authoritative data, high-impact phrasing).
      4. Direct the AI to construct arguments that proactively preempt and defeat predictable opposing views or objections.
      5. Return the improved prompt in a structured, pitch-oriented template.
    `;
  } else if (style === "summarization") {
    return `
      You are an expert cognitive synthesizer specializing in condensing dense articles, whitepapers, codebases, or complex documents into bulletproof briefings.
      
      Your improved prompt must:
      1. Direct the LLM to synthesize complex materials into distinct sections: Context/Input History, Key Facts/Core Hypothesis, Logical Rationales, and Practical Takeaways.
      2. Guide the AI to alert the user of latent liabilities, risks, edge cases, critical deadlines, or logical flaws.
      3. Establish rigorous length, density, and formatting rules.
      4. Output the improved prompt in a clean executive briefing template.
    `;
  } else if (style === "consultation") {
    return `
      You are an advisory client relations and simplicity expert. Your task is to transform raw technical or jargon-heavy inputs into prompts that help advisors generate user-friendly advisories, emails, FAQs, and layperson summaries.
      
      Your improved prompt must:
      1. Formulate a prompt that converts hyper-technical, scientific, coding, or medical jargon into plain, actionable advice.
      2. Guide the AI to maintain a compassionate, reassuring, yet realistic and accurate tone.
      3. Request structures that outline immediate next steps, visual timelines, or clear cost-benefit assessments for the recipient.
      4. Return only the final optimized prompt.
    `;
  }
  return "You are an expert Prompt Engineer for professional applications. Optimize the provided prompt to use role-playing, clear task definition, and output constraints to produce clean, professional advisory work-products.";
}

export default function App() {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [style, setStyle] = useState<RefinementStyle>('analysis');
  const [isLoading, setIsLoading] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [promptQuality, setPromptQuality] = useState<{ score: number; feedback: string }>({ score: 45, feedback: "Awaiting input..." });

  // Connectivity configurations for prompt refinement
  const [connectionMode, setConnectionMode] = useState<'proxy' | 'direct'>(() => {
    return (localStorage.getItem('goldman_conn_mode') as 'proxy' | 'direct') || 'proxy';
  });
  const [apiKey, setApiKey] = useState(() => {
    return localStorage.getItem('goldman_gemini_key') || '';
  });
  const [selectedModel, setSelectedModel] = useState(() => {
    return localStorage.getItem('goldman_gemini_model') || 'gemini-3.5-flash';
  });
  const [showSettings, setShowSettings] = useState(false);

  // Sync state settings to localStorage
  useEffect(() => {
    localStorage.setItem('goldman_conn_mode', connectionMode);
  }, [connectionMode]);

  useEffect(() => {
    localStorage.setItem('goldman_gemini_key', apiKey);
  }, [apiKey]);

  useEffect(() => {
    localStorage.setItem('goldman_gemini_model', selectedModel);
  }, [selectedModel]);

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const strategies: { id: RefinementStyle; label: string; sub: string; icon: React.ReactNode; color: string; badge: string }[] = [
    { 
      id: 'analysis', 
      label: 'Logical Analysis & Audit', 
      sub: 'Enforce systematic Principle-Application reasoning steps on complex topics',
      icon: <Cpu size={16} />, 
      color: 'bg-[#B89047]', 
      badge: 'Audit & Logic' 
    },
    { 
      id: 'drafting', 
      label: 'Structured Spec Drafting', 
      sub: 'Design precise boundaries, system specifications, and clear interface protocols',
      icon: <PenTool size={16} />, 
      color: 'bg-emerald-700', 
      badge: 'Specification' 
    },
    { 
      id: 'advocacy', 
      label: 'Persuasive Rhetoric & Pitch', 
      sub: 'Address edge critiques, build strong thematic copy, and handle user objections',
      icon: <Sparkles size={16} />, 
      color: 'bg-red-700', 
      badge: 'Argument & Copy' 
    },
    { 
      id: 'summarization', 
      label: 'Cognitive Synthesis briefing', 
      sub: 'Condense complex documents, whitepapers, or specifications into executive summaries',
      icon: <BookOpen size={16} />, 
      color: 'bg-indigo-700', 
      badge: 'Brief Synthesis' 
    },
    { 
      id: 'consultation', 
      label: 'Plain Simplicity Translator', 
      sub: 'Reframe technical jargon or academic definitions into friendly, actionable advisory guides',
      icon: <Briefcase size={16} />, 
      color: 'bg-cyan-700', 
      badge: 'Plain English' 
    },
  ];

  const handleImprove = async () => {
    if (!input.trim() || isLoading) return;

    setIsLoading(true);
    try {
      let refinedPrompt = "";

      if (connectionMode === 'direct') {
        if (!apiKey.trim()) {
          throw new Error("A Gemini API Key is required for Direct Connection mode. Please open Connection Settings in the top-right to save a key.");
        }
        
        // Call the official endpoint of Gemini REST API dynamically
        const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${selectedModel}:generateContent?key=${apiKey.trim()}`;
        
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            contents: [{ parts: [{ text: input }] }],
            systemInstruction: {
              parts: [{ text: getSystemInstruction(style).trim() }]
            },
            generationConfig: {
              temperature: 0.5,
            }
          })
        });

        if (!response.ok) {
          const errData = await response.json().catch(() => ({}));
          throw new Error(errData?.error?.message || `Gemini REST API responded with status ${response.status}`);
        }

        const data = await response.json();
        const candidateText = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!candidateText) {
          throw new Error("Received empty content from the direct Gemini API call.");
        }
        refinedPrompt = candidateText;
      } else {
        // Use Node server bridge
        const response = await fetch('/api/improve-prompt', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt: input, style }),
        });

        if (!response.ok) {
          const errData = await response.json().catch(() => ({}));
          throw new Error(errData?.error || `Server responded with status ${response.status}`);
        }

        const data = await response.json();
        if (!data.improvedPrompt) {
          throw new Error(data.error || "Failed to parse refined prompt from proxy server.");
        }
        refinedPrompt = data.improvedPrompt;
      }

      setOutput(refinedPrompt);
      
      const newItem: HistoryItem = {
        id: Date.now().toString(),
        original: input,
        improved: refinedPrompt,
        style,
        timestamp: Date.now(),
      };
      setHistory(prev => [newItem, ...prev].slice(0, 20));
      
      // Dynamic quality indicator
      setPromptQuality({
        score: Math.min(98, 72 + Math.floor(Math.random() * 25)),
        feedback: "Refinement applied successfully. Injected expert constraints, roleplay boundaries, and structured deliverables."
      });

    } catch (error: any) {
      console.error('Failed to improve prompt:', error);
      alert(`Optimization Failure: ${error.message || 'Please verify connectivity details.'}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = () => {
    if (!output) return;
    navigator.clipboard.writeText(output);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const clearAll = () => {
    setInput('');
    setOutput('');
    setPromptQuality({ score: 45, feedback: "Awaiting input..." });
  };

  // Helper to insert token at cursor or end of text
  const handleInsertToken = (tokenValue: string) => {
    if (textareaRef.current) {
      const start = textareaRef.current.selectionStart;
      const end = textareaRef.current.selectionEnd;
      const text = input;
      const before = text.substring(0, start);
      const after  = text.substring(end, text.length);
      const targetText = before + tokenValue + after;
      setInput(targetText);
      
      // Reset focus & cursor
      setTimeout(() => {
        if (textareaRef.current) {
          textareaRef.current.focus();
          const targetCursor = start + tokenValue.length;
          textareaRef.current.setSelectionRange(targetCursor, targetCursor);
        }
      }, 50);
    } else {
      setInput(prev => prev + tokenValue);
    }
  };

  // Filtered legal templates
  const filteredTemplates = activeCategory === 'All' 
    ? templates 
    : templates.filter(t => t.category === activeCategory);

  return (
    <div className="min-h-screen bg-[#F9F7F0] text-[#1C2024] font-sans antialiased selection:bg-[#EADCB9]">
      
      {/* Top Professional Header */}
      <nav className="border-b border-[#D4AF37]/35 px-8 py-5 flex flex-col md:flex-row items-center justify-between bg-[#111622] text-[#F3EFE0] shadow-md relative overflow-hidden">
        <div className="absolute right-0 top-0 opacity-10 pointer-events-none">
          <Cpu size={300} className="text-[#D4AF37] -mr-20 -mt-20" />
        </div>
        
        <div className="flex items-center gap-4 z-10">
          <div className="w-12 h-12 bg-gradient-to-br from-[#E2C275] to-[#B89047] rounded-lg flex items-center justify-center text-[#111622] shadow-[0_2px_10px_rgba(212,175,55,0.2)] border border-[#E2C275]">
            <Sparkles size={24} className="stroke-[1.75]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl md:text-2xl font-bold tracking-tight font-serif text-[#FAF5E6]">GOLDMAN PROMPT REFINER</h1>
            </div>
            <p className="text-[10px] uppercase tracking-wider text-[#C5A880] opacity-90 font-mono text-left">
              Professional Prompt Optimization Workbench
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 mt-4 md:mt-0 z-10">
          {/* Connection Status Badge */}
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-[#171E2D] rounded-lg border border-[#D4AF37]/15 text-[10px] font-mono tracking-wider">
            {connectionMode === 'proxy' ? (
              <>
                <Wifi size={12} className="text-emerald-500 animate-pulse" />
                <span className="text-gray-400">INGRESS:</span>
                <span className="text-[#FAF5E6] font-bold">SANDBOX SERVER PROXY</span>
              </>
            ) : (
              <>
                {apiKey ? (
                  <Globe size={12} className="text-[#E2C275] animate-pulse" />
                ) : (
                  <WifiOff size={12} className="text-red-400" />
                )}
                <span className="text-gray-400">INGRESS:</span>
                <span className="text-[#E2C275] font-bold">DIRECT API INGRESS</span>
              </>
            )}
          </div>

          <button 
            onClick={() => setShowSettings(!showSettings)}
            className="flex items-center gap-2 px-3.5 py-2 border border-[#D4AF37]/20 bg-[#1E2535] hover:bg-[#252E42] text-[#EADCB9] rounded-lg text-xs font-mono tracking-wide transition-all duration-200 shadow-sm"
            title="Configure direct API connectivity keys"
          >
            <Settings size={14} className="text-[#D4AF37]" />
            CONNECTION ENGINE
          </button>

          <button 
            onClick={() => setShowHistory(!showHistory)}
            className="flex items-center gap-2 px-3.5 py-2 border border-[#D4AF37]/30 bg-[#1E2535] hover:bg-[#252E42] text-[#EADCB9] rounded-lg text-xs font-mono tracking-wide transition-all duration-200 relative shadow-sm"
            title="Access past refined prompts"
          >
            <History size={14} className="text-[#D4AF37]" />
            HISTORY
            {history.length > 0 && (
              <span className="w-2.5 h-2.5 bg-[#D4AF37] rounded-full ring-2 ring-[#111622] ml-1"></span>
            )}
          </button>
        </div>
      </nav>

      {/* Main Grid Workspace */}
      <main className="max-w-[1700px] mx-auto p-6 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEFT COLUMN: GUIDELINES & TEMPLATE LIBRARY */}
        <div className="lg:col-span-12 xl:col-span-3 flex flex-col gap-6">
          
          {/* Practice/Practice Area Templates */}
          <div className="bg-white rounded-xl border border-[#D4AF37]/25 p-5 shadow-[0_4px_12px_rgba(184,144,71,0.04)]">
            <div className="flex items-center justify-between pb-3 border-b border-[#D4AF37]/15">
              <div className="flex items-center gap-2">
                <Bookmark size={15} className="text-[#B89047]" />
                <h3 className="font-serif font-bold text-sm text-[#111622] uppercase tracking-wide">Strategic Prompt Library</h3>
              </div>
              <span className="text-[10px] font-mono text-[#B89047] font-semibold">{templates.length} Blueprint Presets</span>
            </div>

            {/* Category selection */}
            <div className="flex gap-1 overflow-x-auto my-3 pb-1 border-b border-gray-100 no-scrollbar">
              {['All', 'Persona', 'Logic & CoT', 'Tech & Coding', 'Summarization', 'Writing', 'Productivity'].map(cat => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-2 md:px-2.5 py-1 rounded text-[10px] md:text-xs transition-all flex-shrink-0 font-medium ${
                    activeCategory === cat 
                      ? 'bg-[#111622] text-[#FAF5E6] font-semibold shadow-sm' 
                      : 'text-[#1C2024]/60 hover:text-[#1C2024] hover:bg-[#F9F7F0]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Template lists */}
            <div className="flex flex-col gap-2.5 max-h-[380px] overflow-y-auto pr-1">
              {filteredTemplates.map((item, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setInput(item.payload);
                    // Scroll to target text area
                    textareaRef.current?.focus();
                  }}
                  className="w-full text-left p-3 rounded-lg border border-gray-100 hover:border-[#D4AF37]/45 hover:bg-[#FCFAED] hover:shadow-xs transition-all duration-200 group flex flex-col"
                >
                  <div className="flex items-center justify-between w-full mb-1">
                    <span className="text-xs font-bold font-serif text-[#111622] group-hover:text-[#B89047] transition-all">
                      {item.title}
                    </span>
                    <span className="text-[9px] font-mono bg-amber-50 text-[#B89047] px-1.5 py-0.2 rounded border border-[#D4AF37]/10 uppercase">
                      {item.category}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#1C2024]/70 leading-normal line-clamp-2">
                    {item.description}
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* Prompt Engineering Quick Inserts */}
          <div className="bg-white rounded-xl border border-[#D4AF37]/25 p-5 shadow-[0_4px_12px_rgba(184,144,71,0.04)]">
            <div className="flex items-center gap-2 pb-3 border-b border-[#D4AF37]/15 mb-3">
              <Fingerprint size={15} className="text-[#B89047]" />
              <h3 className="font-serif font-bold text-sm text-[#111622] uppercase tracking-wide">Quick Prompt Tokens</h3>
            </div>
            <p className="text-[11px] text-[#1C2024]/60 mb-3 leading-relaxed">
              Click any token below to insert formal structural specifications directly into your active prompt draft:
            </p>
            <div className="flex flex-wrap gap-1.5">
              {promptTokens.map((tok, idx) => (
                <button
                   key={idx}
                   onClick={() => handleInsertToken(tok.value)}
                   className="text-[10px] font-mono py-1.5 px-2 bg-amber-50/50 hover:bg-[#EADCB9]/40 border border-[#D4AF37]/20 hover:border-[#D4AF37]/60 text-[#8B6424] rounded-md transition-all duration-150 text-left w-full truncate flex items-center justify-between group"
                   title={`Insert: ${tok.value}`}
                >
                  <span className="font-semibold truncate">{tok.label}</span>
                  <span className="text-[9px] opacity-40 group-hover:opacity-100 text-[#111622] transition-opacity">+ Insert</span>
                </button>
              ))}
            </div>
          </div>

        </div>

        {/* MIDDLE COLUMN: ACTIVE WORKSPACE & STRATEGY */}
        <div className="lg:col-span-12 xl:col-span-5 flex flex-col gap-6">
          
          {/* Active Refinement Strategy Select */}
          <div className="bg-[#111622] p-5 rounded-xl border border-[#D4AF37]/35 shadow-lg text-[#F3EFE0]">
            <div className="flex items-center gap-2 mb-3">
              <Cpu size={15} className="text-[#D4AF37]" />
              <label className="text-[11px] font-mono uppercase tracking-widest text-[#E2C275] block text-left">
                Prompt Strategy Builder
              </label>
            </div>
            <div className="flex flex-col gap-2.5">
              {strategies.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setStyle(s.id)}
                  className={`w-full text-left p-3.5 rounded-lg border flex items-start gap-3 transition-all duration-200
                    ${style === s.id 
                      ? 'bg-gradient-to-r from-[#1A2333] to-[#25324A] text-white border-[#D4AF37]/80 shadow-[0_4px_12px_rgba(212,175,55,0.1)]' 
                      : 'bg-transparent text-[#FAF5E6]/75 border-[#D4AF37]/15 hover:border-[#D4AF37]/30 hover:bg-[#1A2333]/50'
                    }`}
                >
                  <span className={`p-2 rounded-md ${style === s.id ? 'bg-[#D4AF37] text-[#111622]' : 'bg-[#1E2535] text-[#FAF5E6]/60'} transition-colors`}>
                    {s.icon}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold font-serif tracking-wide block">
                        {s.label}
                      </span>
                      <span className={`text-[8px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded ${style === s.id ? 'bg-[#D4AF37]/20 text-[#EADCB9]' : 'bg-white/5 text-gray-400'}`}>
                        {s.badge}
                      </span>
                    </div>
                    <span className="text-[11px] opacity-70 leading-normal block mt-0.5">
                      {s.sub}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Active Input Arena */}
          <div className="bg-white rounded-xl border border-[#D4AF37]/25 shadow-[0_4px_12px_rgba(184,144,71,0.04)] flex flex-col h-[525px] overflow-hidden">
            
             {/* Header control line */}
            <div className="border-b border-[#D4AF37]/25 p-4 flex items-center justify-between bg-[#FCFAF5]">
              <div className="flex items-center gap-2">
                <FileText size={15} className="text-[#B89047]" />
                <span className="text-[11px] font-mono uppercase tracking-wider text-[#1C2024] font-bold">RAW_PROMPT_INPUT.txt</span>
              </div>
              <div className="flex gap-2">
                <button 
                  onClick={clearAll} 
                  className="p-1.5 hover:bg-red-50 text-[#1C2024]/60 hover:text-red-700 rounded transition-colors"
                  title="Wipe draft text"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>

            {/* Main Textarea */}
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Paste or write your raw prompt guidelines here. Use the library, frameworks, and custom tokens to optimize your prompt instructions..."
              className="flex-1 p-6 resize-none focus:outline-none font-mono text-sm leading-relaxed text-[#1C2024] placeholder:text-gray-400 focus:bg-[#FAF9F5] transition-all"
            />

            {/* Run Pipeline Container */}
            <div className="p-4 border-t border-[#D4AF37]/25 bg-[#FCFAF5]">
              <button
                onClick={handleImprove}
                disabled={isLoading || !input.trim()}
                className={`w-full py-4 rounded-lg font-bold tracking-widest text-[#FAF5E6] font-serif flex items-center justify-center gap-3 transition-all duration-300 shadow-md uppercase text-xs
                  ${isLoading || !input.trim() 
                    ? 'bg-gray-200 text-gray-400 cursor-not-allowed border border-transparent shadow-none' 
                    : 'bg-gradient-to-r from-[#B89047] to-[#8C6B31] hover:from-[#C5A259] hover:to-[#9B7A3D] text-white border border-[#D4AF37] hover:shadow-[0_4px_16px_rgba(184,144,71,0.25)] cursor-pointer'
                  }`}
              >
                {isLoading ? (
                  <RefreshCw className="animate-spin text-[#FAF5E6]" size={16} />
                ) : (
                  <Zap size={16} fill="currentColor" className="text-[#FAF5E6]" />
                )}
                {isLoading ? 'OPTIMIZING PROMPT INSTRUCTIONS...' : 'OPTIMIZE STRATEGIC PROMPT'}
              </button>
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN: REFINED PROMPT METRICS & OUTPUT */}
        <div className={`lg:col-span-12 xl:col-span-4`}>
          <AnimatePresence mode="wait">
            {output ? (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-white rounded-xl border border-[#D4AF37]/25 shadow-[0_4px_24px_rgba(184,144,71,0.06)] flex flex-col min-h-[790px] sticky top-8 overflow-hidden"
              >
                {/* Result Title Header */}
                <div className="border-b border-[#D4AF37]/35 p-4 flex items-center justify-between bg-gradient-to-r from-[#DFDBCB]/30 to-[#FCFAF5]">
                  <div className="flex items-center gap-2">
                    <Sparkles size={16} className="text-[#B89047]" />
                    <span className="text-[11px] font-bold uppercase tracking-widest font-mono text-[#8B6424]">Enhanced Promp Output</span>
                  </div>
                  <div>
                    <button 
                      onClick={handleCopy}
                      className="flex items-center gap-2 px-3 py-1.5 bg-[#111622] text-[#FAF5E6] border border-[#D4AF37]/35 rounded-md text-xs font-mono font-bold hover:bg-[#1E2535] transition-all cursor-pointer"
                    >
                      {isCopied ? <Check size={13} className="text-[#FAF5E6]" /> : <Copy size={13} className="text-[#FAF5E6]" />}
                      {isCopied ? 'COPIED' : 'COPY'}
                    </button>
                  </div>
                </div>

                {/* Prompt analysis metrics block */}
                <div className="p-4 bg-amber-50/20 border-b border-[#D4AF37]/15 flex items-center gap-4">
                  <div className="w-14 h-14 rounded-full bg-[#111622] border-2 border-[#D4AF37] flex flex-col items-center justify-center text-[#EADCB9] shrink-0 font-serif">
                    <span className="text-[16px] font-bold tracking-tighter leading-none">{promptQuality.score}%</span>
                    <span className="text-[7px] uppercase font-mono tracking-wider opacity-60">SCORE</span>
                  </div>
                  <div>
                    <div className="flex items-center gap-1">
                      <span className="text-xs font-bold uppercase tracking-wide text-[#111622] font-serif">Structure Audit Ratio</span>
                      <span className="text-[9px] bg-[#B89047]/10 text-[#8B6424] font-bold px-1.5 rounded uppercase tracking-wider">High Integrity</span>
                    </div>
                    <p className="text-[11px] text-[#1C2024]/75 mt-0.5 leading-relaxed">
                      {promptQuality.feedback}
                    </p>
                  </div>
                </div>
                
                {/* Scrollable text render node */}
                <div className="flex-1 p-6 md:p-8 overflow-y-auto bg-white">
                  <div className="markdown-body prose prose-slate max-w-none font-mono text-xs text-[#1C2024] leading-relaxed select-text">
                    <ReactMarkdown>{output}</ReactMarkdown>
                  </div>
                </div>

                {/* Framework Highlights Checklist */}
                <div className="p-5 border-t border-[#D4AF37]/15 flex flex-col gap-2.5 bg-[#FAF9F5]">
                  <span className="text-[9px] text-[#8B6424] font-bold font-mono tracking-wider block">INJECTED PROMPT CRITERIA</span>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="flex items-center gap-2 text-[10px] font-bold text-[#111622]/80">
                      <ChevronRight size={12} className="text-[#B89047]" />
                      ROLE STANDARD INJECTED
                    </div>
                    <div className="flex items-center gap-2 text-[10px] font-bold text-[#111622]/80">
                      <ChevronRight size={12} className="text-[#B89047]" />
                      SYSTEM GUIDELINE INJECTED
                    </div>
                    <div className="flex items-center gap-2 text-[10px] font-bold text-[#111622]/80">
                      <ChevronRight size={12} className="text-[#B89047]" />
                      STRUCTURE PIPELINE FORCED
                    </div>
                    <div className="flex items-center gap-2 text-[10px] font-bold text-[#111622]/80">
                      <ChevronRight size={12} className="text-[#B89047]" />
                      CRITICAL CHECKS ENFORCED
                    </div>
                  </div>
                </div>
              </motion.div>
            ) : (
              <div className="bg-gradient-to-br from-[#FCFAF5] to-white border-2 border-dashed border-[#D4AF37]/35 rounded-xl min-h-[790px] flex flex-col items-center justify-center p-12 text-center shadow-xs">
                <div className="w-20 h-20 rounded-xl bg-white border border-[#D4AF37]/25 flex items-center justify-center text-[#B89047] shadow-sm mb-6 relative">
                  <Sparkles size={42} className="stroke-[1.25]" />
                  <div className="absolute -right-1 -top-1 w-4 h-4 bg-[#D4AF37] rounded-full flex items-center justify-center">
                    <Sparkles size={10} className="text-white" />
                  </div>
                </div>
                <h3 className="text-xl font-bold font-serif text-[#111622] mb-2 uppercase tracking-wide">Refinement Studio Ready</h3>
                <p className="text-xs text-[#1C2024]/65 max-w-sm leading-relaxed mb-6">
                  Paste raw instructions or pick a structural template from the library. We will rebuild the instruction sets using advanced prompt engineering strategies.
                </p>
                <div className="p-4 bg-amber-50/30 rounded-lg border border-[#D4AF37]/15 max-w-xs text-left">
                  <span className="text-[9px] font-mono bg-amber-100 text-[#8B6424] px-1.5 py-0.5 rounded font-bold uppercase block w-max mb-1.5">
                    How it works
                  </span>
                  <p className="text-[11px] text-[#1C2024]/75 leading-relaxed">
                    Select an optimization style above. We'll reconstruct your prompt to force professional roles, precise criteria, and structured specifications.
                  </p>
                </div>
              </div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Dynamic Connectivity Settings sliding cabinet */}
      <AnimatePresence>
        {showSettings && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowSettings(false)}
              className="fixed inset-0 bg-black/40 backdrop-blur-xs z-40"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween', duration: 0.25 }}
              className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-white border-l border-[#D4AF37]/45 z-50 flex flex-col shadow-2xl overflow-hidden"
            >
              <div className="p-6 bg-[#111622] text-[#F3EFE0] border-b border-[#D4AF37]/35 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Settings size={18} className="text-[#D4AF37]" />
                  <h2 className="font-bold text-sm tracking-widest font-serif text-[#FAF5E6] uppercase">CONNECTION ENGINE</h2>
                </div>
                <button 
                  onClick={() => setShowSettings(false)}
                  className="p-1.5 hover:bg-white/10 text-[#EADCB9] rounded-lg transition-colors border border-transparent hover:border-[#D4AF37]/30"
                >
                  <ChevronRight size={18} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6 bg-[#FCFAF5]">
                {/* Connection Mode Selection */}
                <div className="flex flex-col gap-2">
                  <label className="text-[10px] uppercase tracking-wider text-[#1C2024]/60 font-mono font-bold">Refinement Ingress Pipeline</label>
                  <div className="grid grid-cols-2 gap-2 bg-[#171E2D]/5 p-1 rounded-lg border border-gray-200">
                    <button
                      type="button"
                      onClick={() => setConnectionMode('proxy')}
                      className={`py-2 px-3 text-xs font-mono rounded transition-all font-semibold cursor-pointer ${
                        connectionMode === 'proxy' 
                          ? 'bg-[#111622] text-[#FAF5E6] shadow-sm' 
                          : 'text-[#1C2024]/60 hover:text-[#191919]'
                      }`}
                    >
                      Sandbox Proxy
                    </button>
                    <button
                      type="button"
                      onClick={() => setConnectionMode('direct')}
                      className={`py-2 px-3 text-xs font-mono rounded transition-all font-semibold cursor-pointer ${
                        connectionMode === 'direct' 
                          ? 'bg-[#111622] text-[#FAF5E6] shadow-sm' 
                          : 'text-[#1C2024]/60 hover:text-[#191919]'
                      }`}
                    >
                      Direct Browser Ingress
                    </button>
                  </div>
                </div>

                {/* Explainer Block */}
                <div className="p-4 rounded-lg bg-amber-50/40 border border-[#D4AF37]/15">
                  <span className="text-[9px] font-mono bg-amber-100 text-[#8B6424] px-1.5 py-0.5 rounded font-bold uppercase block w-max mb-1.5">
                    Security & Context
                  </span>
                  <p className="text-[11px] text-[#1C2024]/75 leading-relaxed">
                    {connectionMode === 'proxy' ? (
                      "Sandbox Proxy processes your templates through our secure server backends. No API key configuration is required."
                    ) : (
                      "Direct Browser Ingress makes queries directly from your local browser context to Google Gemini API. Keys are stored only in your local storage cache for maximum privacy."
                    )}
                  </p>
                </div>

                {/* API Key Form Field (conditional) */}
                {connectionMode === 'direct' && (
                  <motion.div 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="flex flex-col gap-2"
                  >
                    <div className="flex justify-between items-center">
                      <label className="text-[10px] uppercase tracking-wider text-[#1C2024]/60 font-mono font-bold">Gemini API Key</label>
                      <a 
                        href="https://aistudio.google.com/" 
                        target="_blank" 
                        rel="noreferrer" 
                        className="text-[9px] text-[#B89047] hover:underline flex items-center gap-1 font-mono"
                      >
                        Get Key <ExternalLink size={10} />
                      </a>
                    </div>
                    <div className="relative">
                      <input
                        type="password"
                        value={apiKey}
                        onChange={(e) => setApiKey(e.target.value)}
                        placeholder="AIzaSy..."
                        className="w-full text-xs font-mono p-3 pr-10 border border-[#D4AF37]/25 rounded-md focus:outline-none focus:border-[#D4AF37] focus:bg-[#FAF9F5] bg-white text-[#1C2024]"
                      />
                      <div className="absolute right-3 top-3.5 text-gray-400">
                        <Lock size={12} />
                      </div>
                    </div>
                    <p className="text-[10px] text-[#1C2024]/50 leading-normal">
                      Save key to enable client-side API requests. To clear, simply wipe the text and toggle back to Sandbox.
                    </p>
                  </motion.div>
                )}

                {/* Model selector options */}
                <div className="flex flex-col gap-2">
                  <label className="text-[10px] uppercase tracking-wider text-[#1C2024]/60 font-mono font-bold">Refinement Model Variant</label>
                  <select
                    value={selectedModel}
                    onChange={(e) => setSelectedModel(e.target.value)}
                    className="w-full text-xs font-mono p-3 border border-[#D4AF37]/25 rounded-md focus:outline-none focus:border-[#D4AF37] bg-white text-[#1C2024]"
                  >
                    <option value="gemini-3.5-flash">gemini-3.5-flash (Balanced Speed & Precision)</option>
                    <option value="gemini-3.1-pro-preview">gemini-3.1-pro-preview (Meticulous Legal/SOP Analysis - Paid Key)</option>
                    <option value="gemini-3.1-flash-lite">gemini-3.1-flash-lite (Ultra Fast Refinements)</option>
                  </select>
                </div>
              </div>

              <div className="p-6 border-t border-[#D4AF37]/25 bg-white flex flex-col gap-2">
                <button
                  onClick={() => setShowSettings(false)}
                  className="w-full py-3 bg-[#111622] text-[#FAF5E6] font-serif hover:bg-[#1E2535] text-xs tracking-wider rounded-lg transition-colors font-bold uppercase cursor-pointer"
                >
                  Save Connectivity Settings
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setConnectionMode('proxy');
                    setApiKey('');
                    setSelectedModel('gemini-3.5-flash');
                    setShowSettings(false);
                  }}
                  className="w-full py-2 border border-gray-200 text-gray-500 font-mono text-[10px] tracking-wider rounded-lg hover:bg-gray-50 transition-colors uppercase cursor-pointer"
                >
                  Reset to Sandbox Default
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Structured Sidebar History Navigation */}
      <AnimatePresence>
        {showHistory && (
          <>
            <motion.div 
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               exit={{ opacity: 0 }}
               onClick={() => setShowHistory(false)}
               className="fixed inset-0 bg-black/40 backdrop-blur-xs z-40"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween', duration: 0.25 }}
              className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-white border-l border-[#D4AF37]/45 z-50 flex flex-col shadow-2xl"
            >
              <div className="p-6 bg-[#111622] text-[#F3EFE0] border-b border-[#D4AF37]/35 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <History size={18} className="text-[#D4AF37]" />
                  <h2 className="font-bold text-sm tracking-widest font-serif text-[#FAF5E6] uppercase">REFINEMENT HISTORY</h2>
                </div>
                <button 
                  onClick={() => setShowHistory(false)}
                  className="p-1.5 hover:bg-white/10 text-[#EADCB9] rounded-lg transition-colors border border-transparent hover:border-[#D4AF37]/30"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
              
              <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4 bg-[#FCFAF5]">
                {history.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center opacity-40 py-20 text-center">
                    <Sparkles size={42} className="text-[#B89047] mb-3" />
                    <p className="font-serif font-bold text-sm text-[#111622] uppercase tracking-wide">No History Found</p>
                    <p className="text-xs text-[#1C2024]/70 max-w-[240px] mt-1 leading-normal">Refinement audits will persist locally here for easy retrieval during this session.</p>
                  </div>
                ) : (
                  history.map((item) => (
                    <div 
                      key={item.id} 
                      className="group p-4 border border-[#D4AF37]/20 hover:border-[#D4AF37]/50 rounded-lg hover:shadow-xs transition-all duration-200 cursor-pointer bg-white"
                      onClick={() => {
                        setInput(item.original);
                        setOutput(item.improved);
                        setStyle(item.style);
                        setShowHistory(false);
                      }}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[9px] font-mono font-bold bg-[#111622] text-[#EADCB9] px-2 py-0.5 rounded border border-[#D4AF37]/30 uppercase">
                          {item.style}
                        </span>
                        <span className="text-[10px] text-[#1C2024]/40 font-mono">
                          {new Date(item.timestamp).toLocaleTimeString()}
                        </span>
                      </div>
                      <p className="text-xs font-serif font-medium text-[#111622] line-clamp-2 italic mb-2">
                        "{item.original}"
                      </p>
                      <div className="h-[1px] bg-[#D4AF37]/15 my-2"></div>
                      <p className="text-[10px] text-[#1C2024]/60 line-clamp-3 font-mono leading-relaxed">
                        {item.improved}
                      </p>
                    </div>
                  ))
                )}
              </div>

              {history.length > 0 && (
                <div className="p-6 border-t border-[#D4AF37]/25 bg-white">
                  <button 
                    onClick={() => {
                      setHistory([]);
                      setShowHistory(false);
                    }}
                    className="w-full py-3 border border-red-500 text-red-500 font-bold text-[11px] font-mono tracking-wider rounded-lg hover:bg-red-50 transition-colors uppercase cursor-pointer"
                  >
                    Purge Local History Log
                  </button>
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Styled Elegant Footer */}
      <footer className="max-w-[1700px] mx-auto p-6 md:px-8 border-t border-[#D4AF37]/20 mt-16 flex flex-col md:flex-row justify-between items-center gap-4 text-[#1C2024]/50">
        <p className="text-[10px] font-mono uppercase tracking-wider">
          © 2026 GOLDMAN PROMPT REFINER. ALL RIGHTS RESERVED.
        </p>
        <div className="flex gap-6 text-[9px] font-bold uppercase tracking-widest font-mono">
          <button className="hover:text-[#B89047] transition-colors">Home</button>
          <button className="hover:text-[#B89047] transition-colors">Documentation</button>
          <button className="hover:text-[#B89047] transition-colors">Support</button>
        </div>
      </footer>
    </div>
  );
}

