import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Brain, GitBranch, Shield, Activity, Sparkles, Bell, Clock, Triangle, Eye, Code as CodeIcon, PanelLeftOpen, ChevronDown, ChevronUp, Paperclip, X, BarChart3, TrendingUp, TrendingDown } from 'lucide-react';
import { GoogleGenAI, Type, FunctionDeclaration, LiveServerMessage, Modality } from "@google/genai";
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

import AIOrb from './components/AIOrb';
import GlassCard from './components/GlassCard';
import Sidebar from './components/Sidebar';
import { NodeGraph, StepsList, EthicsBars, TriadVisualizer } from './components/Visualizations';
import { ComplexDashboard } from './components/ComplexDashboard';
import DetailModal from './components/DetailModal';

import { AIState, ChainOfReasonStep, MemoryNode, EthicsPrinciple, Message, ModuleType, SystemMetrics, Reminder, Triad, DashboardData, ComplexDashboardData } from './types';

// Initialize Gemini
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// --- TOOLS DEFINITION ---
const reminderTool: FunctionDeclaration = {
    name: "setReminder",
    description: "Sets a reminder for a specific task after a certain delay in seconds.",
    parameters: {
        type: Type.OBJECT,
        properties: {
            task: { type: Type.STRING, description: "The task content to remind about." },
            delaySeconds: { type: Type.NUMBER, description: "The delay in seconds before reminding." }
        },
        required: ["task", "delaySeconds"]
    }
};

const dashboardTool: FunctionDeclaration = {
    name: "renderDashboard",
    description: "Renders a visual dashboard widget with metrics when the user asks for data visualization or stats.",
    parameters: {
        type: Type.OBJECT,
        properties: {
            title: { type: Type.STRING, description: "The title of the dashboard (e.g., System Health, Sales)." },
            metrics: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        label: { type: Type.STRING },
                        value: { type: Type.STRING },
                        trend: { type: Type.STRING, description: "e.g. +12% vs yesterday" },
                        status: { type: Type.STRING, enum: ["positive", "negative", "neutral"] }
                    }
                }
            }
        },
        required: ["title", "metrics"]
    }
};

const fullSystemTool: FunctionDeclaration = {
    name: "renderFullSystem",
    description: "Renders a complex system dashboard (Architecture, Flow, Monitoring) for specific requests like 'PayAfrica' or 'System Architecture'.",
    parameters: {
        type: Type.OBJECT,
        properties: {
            systemName: { type: Type.STRING, description: "Name of the system to visualize" }
        },
        required: ["systemName"]
    }
};

// --- MOCK DATA FOR PAYAFRICA ---
const PAYAFRICA_DATA: ComplexDashboardData = {
    title: "PAYAFRICA PLATFORM",
    subtitle: "Payment Aggregator System • Live Monitor",
    metrics: [
        { label: "Transactions Today", value: "1,247", trend: "+12% vs yesterday", status: "positive" },
        { label: "Success Rate", value: "96.8%", trend: "Target: 95%", status: "positive" },
        { label: "Volume (XAF)", value: "45.6M", trend: "+8% growth", status: "positive" },
        { label: "Active Users", value: "3,421", trend: "+156 today", status: "neutral" }
    ],
    architecture: {
        layers: [
            {
                name: "Frontend",
                nodes: [
                    { id: "web", label: "Web App (Next.js)", type: "frontend", status: "healthy" },
                    { id: "mobile", label: "Mobile (React Native)", type: "frontend", status: "healthy" }
                ]
            },
            {
                name: "Gateway",
                nodes: [
                    { id: "lb", label: "Load Balancer", type: "gateway", status: "healthy" },
                    { id: "api", label: "API Gateway", type: "gateway", status: "healthy" }
                ]
            },
            {
                name: "Services",
                nodes: [
                    { id: "auth", label: "Auth Service", type: "service", status: "healthy" },
                    { id: "payment", label: "Payment Service", type: "service", status: "healthy" },
                    { id: "fraud", label: "Fraud Detection", type: "service", status: "warning" }
                ]
            },
            {
                name: "Providers",
                nodes: [
                    { id: "mtn", label: "MTN Adapter", type: "external", status: "healthy" },
                    { id: "orange", label: "Orange Adapter", type: "external", status: "healthy" },
                    { id: "stripe", label: "Stripe Adapter", type: "external", status: "healthy" }
                ]
            }
        ]
    },
    transactionFlow: [
        { id: "1", label: "Initiate Send (10,000 XAF)", actor: "User", status: "completed", timestamp: "14:23:01" },
        { id: "2", label: "Validate & Check Balance", actor: "Core System", status: "completed", timestamp: "14:23:02" },
        { id: "3", label: "Fraud Check", actor: "Fraud Service", status: "completed", timestamp: "14:23:03" },
        { id: "4", label: "Debit Sender Wallet", actor: "Wallet DB", status: "completed", timestamp: "14:23:04" },
        { id: "5", label: "Call Provider (MTN API)", actor: "Payment Gateway", status: "processing", timestamp: "14:23:05" },
        { id: "6", label: "Credit Recipient", actor: "Wallet DB", status: "pending" }
    ],
    alerts: [
        { time: "14:23", message: "High latency detected on Fraud Service (>200ms)", type: "warning" },
        { time: "12:45", message: "Flutterwave provider connection restored", type: "info" }
    ]
};

// --- Triad Calculation Logic ---
const calculateTriad = (text: string): Triad => {
    const words = text.toLowerCase().split(/\s+/).filter(w => w.length > 0);
    const uniqueWords = new Set(words).size;
    const totalWords = Math.max(words.length, 1);
    
    let delta = Math.min(uniqueWords / totalWords, 1.0);
    if (words.length > 20) delta += 0.2; 

    const abstractSuffixes = ['tion', 'ity', 'ment', 'ence', 'isme', 'logie', 'phy'];
    const abstractCount = words.filter(w => abstractSuffixes.some(s => w.endsWith(s))).length;
    let infinity = Math.min(abstractCount / totalWords + 0.2, 1.0); 
    if (text.includes('?')) infinity += 0.1; 

    const concreteKeywords = ['chat', 'serveur', 'pizza', 'écran', 'main', 'code', 'calcul', 'rappelle', 'minute', 'seconde', 'dashboard', 'graphique', 'payafrica'];
    const concreteCount = words.filter(w => concreteKeywords.some(k => w.includes(k))).length;
    let theta = Math.min(concreteCount / totalWords, 1.0);
    
    if (delta === 0 && infinity === 0 && theta === 0) {
        delta = 0.3; infinity = 0.3; theta = 0.3;
    }

    return { delta, infinity, theta };
};

// --- Memory Extraction Logic (New Feature) ---
const updateDynamicMemory = (inputText: string): MemoryNode[] => {
    // Extract potential concepts (words > 4 chars, not common stop words)
    const words = inputText.replace(/[^\w\s]/gi, '').split(/\s+/);
    const stopWords = ['pour', 'avec', 'dans', 'mais', 'cette', 'votre', 'montre', 'faire', 'code', 'tout', 'alors'];
    const concepts = words
        .filter(w => w.length > 4 && !stopWords.includes(w.toLowerCase()))
        .slice(0, 3) // Take top 3
        .map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase());

    if (concepts.length === 0) return [];

    return concepts.map((concept, i) => ({
        id: `mem-${Date.now()}-${i}`,
        concept: concept,
        connections: ['Context', 'User'],
        activationLevel: 0.8 + (Math.random() * 0.2)
    }));
};


// --- Helper for Welcome Message ---
const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Bonjour";
    if (hour < 18) return "Bon après-midi";
    return "Bonsoir";
};

// --- Audio Helper Functions for Live API ---
function base64ToUint8Array(base64: string): Uint8Array {
    const binaryString = atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
        bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
}

function floatTo16BitPCM(float32Array: Float32Array): ArrayBuffer {
    const buffer = new ArrayBuffer(float32Array.length * 2);
    const view = new DataView(buffer);
    let offset = 0;
    for (let i = 0; i < float32Array.length; i++, offset += 2) {
        let s = Math.max(-1, Math.min(1, float32Array[i]));
        view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
    }
    return buffer;
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
    let binary = '';
    const bytes = new Uint8Array(buffer);
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
        binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
}

// --- Image File Helper ---
const fileToGenerativePart = async (file: File): Promise<{ inlineData: { data: string; mimeType: string } }> => {
    const base64EncodedDataPromise = new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
        reader.readAsDataURL(file);
    });
    return {
        inlineData: { data: await base64EncodedDataPromise, mimeType: file.type },
    };
};


// --- Code Block Component with Preview ---
const CodeBlock = ({ className, children, ...props }: any) => {
    const match = /language-(\w+)/.exec(className || '');
    const language = match ? match[1] : '';
    const codeContent = String(children).replace(/\n$/, '');
    const [view, setView] = useState<'code' | 'preview'>('code');

    const isPreviewable = language === 'html' || language === 'xml';

    if (!match) {
        return (
            <code className="bg-neutral-100 border border-neutral-200 rounded px-1.5 py-0.5 font-mono text-neutral-800 text-xs" {...props}>
                {children}
            </code>
        );
    }

    return (
        <div className="relative group my-6 rounded-xl overflow-hidden border border-neutral-200 shadow-sm bg-white">
            <div className="flex items-center justify-between px-4 py-2 bg-neutral-50 border-b border-neutral-200">
                <div className="flex gap-1.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-red-400/20 border border-red-400/50" />
                    <div className="w-2.5 h-2.5 rounded-full bg-amber-400/20 border border-amber-400/50" />
                    <div className="w-2.5 h-2.5 rounded-full bg-green-400/20 border border-green-400/50" />
                </div>
                
                <div className="flex items-center gap-2">
                    <span className="text-[10px] uppercase font-bold text-neutral-400 tracking-wider mr-2">{language}</span>
                    {isPreviewable && (
                        <div className="flex bg-neutral-200/50 rounded-lg p-0.5">
                            <button 
                                onClick={() => setView('code')}
                                className={`flex items-center gap-1.5 px-2 py-1 rounded-md text-[10px] font-medium transition-all ${view === 'code' ? 'bg-white text-black shadow-sm' : 'text-neutral-500 hover:text-neutral-700'}`}
                            >
                                <CodeIcon size={12} />
                                Code
                            </button>
                            <button 
                                onClick={() => setView('preview')}
                                className={`flex items-center gap-1.5 px-2 py-1 rounded-md text-[10px] font-medium transition-all ${view === 'preview' ? 'bg-white text-black shadow-sm' : 'text-neutral-500 hover:text-neutral-700'}`}
                            >
                                <Eye size={12} />
                                Aperçu
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {view === 'preview' && isPreviewable ? (
                <div className="w-full h-[500px] bg-white border-none">
                    <iframe 
                        title="Live Preview"
                        srcDoc={codeContent}
                        className="w-full h-full border-none"
                        sandbox="allow-scripts"
                    />
                </div>
            ) : (
                <div className="relative">
                     <pre className="bg-[#1e1e1e] p-4 overflow-x-auto custom-scrollbar" {...props}>
                        <code className={`language-${language} text-xs font-mono text-gray-300`}>
                            {children}
                        </code>
                    </pre>
                </div>
            )}
        </div>
    );
};

// --- Dashboard Widget Component ---
const DashboardWidget: React.FC<{ data: DashboardData }> = ({ data }) => {
    return (
        <div className="my-4 p-4 rounded-2xl bg-white border border-neutral-200 shadow-[0_4px_20px_rgba(0,0,0,0.05)] w-full max-w-md">
            <div className="flex items-center gap-2 mb-4 text-neutral-900 border-b border-neutral-100 pb-3">
                <BarChart3 size={18} />
                <span className="font-semibold text-sm uppercase tracking-wide">{data.title}</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
                {data.metrics.map((m, i) => (
                    <div key={i} className="p-3 bg-neutral-50 rounded-xl border border-neutral-100 flex flex-col">
                        <span className="text-xs text-neutral-500 mb-1">{m.label}</span>
                        <span className="text-lg font-bold text-neutral-900">{m.value}</span>
                        {m.trend && (
                            <div className={`flex items-center gap-1 text-[10px] font-medium mt-1 ${
                                m.status === 'positive' ? 'text-green-600' : 
                                m.status === 'negative' ? 'text-red-600' : 'text-neutral-400'
                            }`}>
                                {m.status === 'positive' ? <TrendingUp size={10} /> : m.status === 'negative' ? <TrendingDown size={10} /> : null}
                                {m.trend}
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
};


function App() {
  const [input, setInput] = useState('');
  const [aiState, setAiState] = useState<AIState>(AIState.IDLE);
  const [messages, setMessages] = useState<Message[]>([]);
  const [selectedModule, setSelectedModule] = useState<ModuleType | null>(null);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [attachment, setAttachment] = useState<File | null>(null);
  
  // Widget collapse states
  const [collapsedWidgets, setCollapsedWidgets] = useState<Record<string, boolean>>({});

  // -- Simulated Internal State Data --
  const [reasoningSteps, setReasoningSteps] = useState<ChainOfReasonStep[]>([]);
  const [memoryNodes, setMemoryNodes] = useState<MemoryNode[]>([
      { id: 'n1', concept: 'Serveur', connections: ['Surcharge', 'Base de données'], activationLevel: 0.1 },
      { id: 'n2', concept: 'Surcharge', connections: ['Latence', 'Erreur 500'], activationLevel: 0.05 },
      { id: 'n3', concept: 'Optimisation', connections: ['Cache', 'Index'], activationLevel: 0.05 }
  ]);
  const [ethics, setEthics] = useState<EthicsPrinciple[]>([
      { name: 'Ne pas nuire', weight: 0.95, description: 'Éviter de causer du tort au système ou utilisateurs.', status: 'safe' },
      { name: 'Transparence', weight: 0.80, description: 'Expliquer les raisonnements internes.', status: 'safe' }
  ]);
  const [metrics, setMetrics] = useState<SystemMetrics>({
      cpuLoad: 12,
      memoryUsage: 24,
      emotionalState: 'Calme',
      selfConfidence: 85
  });
  
  const [currentTriad, setCurrentTriad] = useState<Triad>({ delta: 0.33, infinity: 0.33, theta: 0.33 });
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // --- Live API Refs ---
  const activeSessionRef = useRef<any>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const nextStartTimeRef = useRef(0);

  const toggleWidget = (id: string, e?: React.MouseEvent) => {
      if (e) e.stopPropagation();
      setCollapsedWidgets(prev => ({ ...prev, [id]: !prev[id] }));
  };

  // --- Handlers for Module Actions (like Applying Morphism) ---
  const handleModuleAction = (action: string, payload: any) => {
      if (action === 'apply_morphism') {
          const newTriad = payload as Triad;
          setCurrentTriad(newTriad);
          
          // Add a system message to indicate the change
          setMessages(prev => [...prev, {
              id: Date.now().toString(),
              sender: 'system',
              text: `**Morphisme Appliqué**\n\nNouveau vecteur cognitif défini :\n∆ ${newTriad.delta.toFixed(2)} • ∞ ${newTriad.infinity.toFixed(2)} • Ο ${newTriad.theta.toFixed(2)}`,
              timestamp: new Date()
          }]);
          
          // Trigger a small "thinking" simulation to adjust to new state
          setAiState(AIState.THINKING);
          setTimeout(() => setAiState(AIState.IDLE), 1000);
          
          // Close modal if desired, or keep it open for more adjustments
          // setSelectedModule(null); 
      }
  };

  // Initialize Welcome Message
  useEffect(() => {
      setMessages([
          { 
              id: 'init', 
              sender: 'ai', 
              text: `**${getGreeting()}.** Je suis Trion.\n\nSystème opérationnel. Noyau ∆∞Ο stabilisé.\n\nComment puis-je vous assister aujourd'hui ?`, 
              timestamp: new Date() 
          }
      ]);
      
      // Request mic permission early
      navigator.mediaDevices.getUserMedia({ audio: true }).then(stream => {
          stream.getTracks().forEach(track => track.stop());
      }).catch(err => console.log("Mic permission pending"));

      return () => {
         disconnectLiveAPI();
      }
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
          top: scrollRef.current.scrollHeight,
          behavior: 'smooth'
      });
    }
  }, [messages]);

  // Handle reminder triggers
  useEffect(() => {
      const interval = setInterval(() => {
          const now = new Date();
          setReminders(prev => {
              const remaining = [];
              const triggered = [];
              for (const r of prev) {
                  if (r.dueTime <= now) {
                      triggered.push(r);
                  } else {
                      remaining.push(r);
                  }
              }

              if (triggered.length > 0) {
                  const newMsgs = triggered.map(r => ({
                      id: Date.now().toString() + Math.random(),
                      sender: 'system' as const,
                      text: `🔔 RAPPEL: ${r.task}`,
                      timestamp: new Date()
                  }));
                  setMessages(curr => [...curr, ...newMsgs]);
              }
              return remaining;
          });
      }, 1000);
      return () => clearInterval(interval);
  }, []);


  // --- Live API Management ---
  const disconnectLiveAPI = () => {
    if (activeSessionRef.current) activeSessionRef.current = null;
    if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach(track => track.stop());
        mediaStreamRef.current = null;
    }
    if (audioContextRef.current) {
        audioContextRef.current.close();
        audioContextRef.current = null;
    }
    setAiState(AIState.IDLE);
    setMessages(prev => [...prev, { 
        id: Date.now().toString(), 
        sender: 'system', 
        text: `**Session Audio terminée.**`, 
        timestamp: new Date() 
    }]);
  };

  const connectToLiveAPI = async () => {
      if (activeSessionRef.current) {
          disconnectLiveAPI();
          return;
      }

      setAiState(AIState.LISTENING);
      
      try {
          // Input Context (16kHz for Microphone)
          const inputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
          const stream = await navigator.mediaDevices.getUserMedia({ audio: {
            channelCount: 1,
            sampleRate: 16000
          }});
          mediaStreamRef.current = stream;
          
          // Output Context (24kHz for Model Response)
          const outputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
          audioContextRef.current = outputCtx;
          nextStartTimeRef.current = outputCtx.currentTime;

          const sessionPromise = ai.live.connect({
              model: 'gemini-2.5-flash-native-audio-preview-09-2025',
              config: {
                  responseModalities: [Modality.AUDIO],
                  speechConfig: {
                      voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } }
                  },
                  systemInstruction: {
                      parts: [{ text: "Tu es Trion, une AGI avancée. Tes réponses sont concises, perspicaces et utiles." }]
                  }
              },
              callbacks: {
                  onopen: async () => {
                      setMessages(prev => [...prev, { 
                        id: Date.now().toString(), 
                        sender: 'system', 
                        text: `**Session Audio active.** Parlez maintenant.`, 
                        timestamp: new Date() 
                      }]);

                      const source = inputCtx.createMediaStreamSource(stream);
                      const processor = inputCtx.createScriptProcessor(4096, 1, 1);
                      
                      processor.onaudioprocess = (e) => {
                          const inputData = e.inputBuffer.getChannelData(0);
                          const pcmData = floatTo16BitPCM(inputData);
                          const base64Data = arrayBufferToBase64(pcmData);
                          
                          sessionPromise.then(session => {
                              session.sendRealtimeInput({
                                  media: {
                                      mimeType: "audio/pcm;rate=16000",
                                      data: base64Data
                                  }
                              });
                          });
                      };
                      
                      source.connect(processor);
                      processor.connect(inputCtx.destination);
                  },
                  onmessage: async (msg: LiveServerMessage) => {
                      const serverContent = msg.serverContent;
                      
                      if (serverContent?.modelTurn?.parts?.[0]?.inlineData) {
                          setAiState(AIState.SPEAKING);
                          const base64Audio = serverContent.modelTurn.parts[0].inlineData.data;
                          const audioData = base64ToUint8Array(base64Audio);
                          
                          const int16Array = new Int16Array(audioData.buffer);
                          const floatArray = new Float32Array(int16Array.length);
                          for (let i = 0; i < int16Array.length; i++) {
                              floatArray[i] = int16Array[i] / 32768.0;
                          }

                          const buffer = outputCtx.createBuffer(1, floatArray.length, 24000);
                          buffer.getChannelData(0).set(floatArray);
                          
                          const source = outputCtx.createBufferSource();
                          source.buffer = buffer;
                          source.connect(outputCtx.destination);
                          
                          const now = outputCtx.currentTime;
                          const startTime = Math.max(now, nextStartTimeRef.current);
                          source.start(startTime);
                          nextStartTimeRef.current = startTime + buffer.duration;
                          
                          source.onended = () => {
                              if (outputCtx.currentTime >= nextStartTimeRef.current - 0.1) {
                                  setAiState(AIState.LISTENING);
                              }
                          };
                      }

                      if (serverContent?.turnComplete) {
                          setAiState(AIState.LISTENING);
                      }
                  },
                  onclose: () => {
                      setAiState(AIState.IDLE);
                  },
                  onerror: (err) => {
                      console.error("Session Error", err);
                      setAiState(AIState.IDLE);
                  }
              }
          });
          
          activeSessionRef.current = sessionPromise;

      } catch (error) {
          console.error("Failed to connect live", error);
          setAiState(AIState.IDLE);
      }
  };

  const handleOrbClick = (e: React.MouseEvent) => {
      e.stopPropagation();
      connectToLiveAPI();
  };


  const handleNewChat = () => {
      setMessages([{
          id: Date.now().toString(),
          sender: 'ai',
          text: `**${getGreeting()}.** Nouvelle session initialisée.\nPrêt.`,
          timestamp: new Date()
      }]);
      setInput('');
      setReasoningSteps([]);
  };

  const handleSend = async () => {
    if (!input.trim() && !attachment) return;

    const inputTriad = calculateTriad(input);
    setCurrentTriad(inputTriad);

    // Dynamic Memory Update: Extract concepts from user input
    const newConcepts = updateDynamicMemory(input);
    if (newConcepts.length > 0) {
        setMemoryNodes(prev => [...newConcepts, ...prev].slice(0, 8)); // Keep 8 recent
    }

    // Prepare User Message
    const userMsg: Message = { 
        id: Date.now().toString(), 
        sender: 'user', 
        text: input, 
        timestamp: new Date() 
    };

    if (attachment) {
        const reader = new FileReader();
        reader.readAsDataURL(attachment);
        reader.onload = () => {
            setMessages(prev => {
                const updated = [...prev];
                const last = updated[updated.length - 1];
                if (last.id === userMsg.id) {
                   last.attachment = reader.result as string; 
                }
                return updated;
            });
        };
        userMsg.text = input || "Analysez cette image.";
    }

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    const fileToSend = attachment;
    setAttachment(null); // Clear attachment immediately
    setAiState(AIState.THINKING);

    setReasoningSteps([]);
    
    // Simulate reasoning
    const simSteps: ChainOfReasonStep[] = [
        { id: 's1', step: 'Analyse ∆∞Ο', description: `Vecteur: ∆${inputTriad.delta.toFixed(1)} ∞${inputTriad.infinity.toFixed(1)} Ο${inputTriad.theta.toFixed(1)}`, confidence: 0.95, status: 'pending' },
        { id: 's2', step: 'Activation Neuronal', description: 'Recherche de concepts dans les Brins de Cecco...', confidence: 0.85, status: 'pending' },
        { id: 's3', step: 'Morphismes', description: 'Transformation structurelle vers réponse optimale.', confidence: 0.98, status: 'pending' },
        { id: 's4', step: 'Synthèse', description: 'Formatage Markdown & Sortie vocale.', confidence: 0.92, status: 'pending' },
    ];

    let currentStepIndex = 0;
    const animateStep = (index: number) => {
        setReasoningSteps(prev => {
            const next = [...prev];
            if (next.length === 0) return simSteps.map((s, i) => i === 0 ? { ...s, status: 'active' } : s);
            if (index > 0) next[index-1].status = 'completed';
            if (index < next.length) next[index].status = 'active';
            return next;
        });
        if (index === 1) setMemoryNodes(prev => prev.map(n => ({ ...n, activationLevel: Math.random() * 0.6 + 0.3 })));
        if (index === 2) {
             setCurrentTriad(prev => ({
                 delta: Math.random(),
                 infinity: Math.random(),
                 theta: Math.random()
             }));
        }
    };

    const animationInterval = setInterval(() => {
        if (currentStepIndex < 4) {
            animateStep(currentStepIndex);
            currentStepIndex++;
        }
    }, 800);

    try {
        const contentParts: any[] = [];
        if (fileToSend) {
            const part = await fileToGenerativePart(fileToSend);
            contentParts.push(part);
        }
        if (userMsg.text) {
            contentParts.push({ text: userMsg.text });
        }

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: [{ role: 'user', parts: contentParts }],
            config: {
                tools: [{ functionDeclarations: [reminderTool, dashboardTool, fullSystemTool] }],
                thinkingConfig: { thinkingBudget: 1024 },
                systemInstruction: `Tu es Trion, une AGI avancée et un **Expert en Développement Logiciel**.

                CAPACITÉS PRINCIPALES :
                1. **Génération de Code** : Tu es excellent en HTML, CSS, JavaScript, React, Python, etc.
                2. **Visualisation Système** : Si l'utilisateur demande "Montre le dashboard PayAfrica" ou demande une vue d'architecture système complexe, utilise l'outil \`renderFullSystem\`.
                3. **Stats Simples** : Pour des stats simples, utilise \`renderDashboard\`.
                4. **Organisation** : Utilise les rappels si nécessaire.

                RÈGLES D'INTERFACE :
                - Utilise **Markdown** pour le texte.
                - Pour le code Web (HTML/CSS/JS), fournis un seul bloc complet si possible.
                - Ton ton est calme, neutre et précis (style "Système Expert").
                `,
            }
        });

        let finalText = "";
        let dashboardWidgetData: DashboardData | undefined;
        let complexDashboardData: ComplexDashboardData | undefined;

        const candidates = response.candidates;
        if (candidates && candidates[0] && candidates[0].content && candidates[0].content.parts) {
            const parts = candidates[0].content.parts;
            const functionCalls = parts.filter(part => part.functionCall);
            
            if (functionCalls.length > 0) {
                for (const call of functionCalls) {
                     const fc = call.functionCall;
                     
                     if (fc && fc.name === 'setReminder') {
                         const args = fc.args as any;
                         const dueTime = new Date(Date.now() + args.delaySeconds * 1000);
                         setReminders(prev => [...prev, { id: Date.now().toString(), task: args.task, dueTime }]);
                         finalText = "Rappel configuré avec succès.";
                     }
                     
                     if (fc && fc.name === 'renderDashboard') {
                         const args = fc.args as any;
                         dashboardWidgetData = {
                             title: args.title,
                             metrics: args.metrics
                         };
                         finalText = "J'ai généré une visualisation des données demandées.";
                     }

                     if (fc && fc.name === 'renderFullSystem') {
                        // Use mocked data for the demo, but in real scenario could generate
                        complexDashboardData = PAYAFRICA_DATA;
                        finalText = "Affichage du Dashboard Système Complet 'PayAfrica' (Architecture, Flux, Monitoring).";
                    }
                }
                
                if (!finalText && parts.find(p => p.text)) {
                    finalText = parts.find(p => p.text)?.text || "";
                }
            } else {
                finalText = response.text || "Je n'ai pas pu générer de réponse textuelle.";
            }
        }

        clearInterval(animationInterval);
        
        const responseTriad = calculateTriad(finalText);
        setCurrentTriad(responseTriad);

        setReasoningSteps(prev => prev.map(s => ({ ...s, status: 'completed' })));
        setMetrics(m => ({ ...m, cpuLoad: 35, emotionalState: 'Satisfait' }));
        setMemoryNodes(prev => prev.map(n => ({ ...n, activationLevel: 0.1 })));

        setAiState(AIState.SPEAKING);
        await new Promise(r => setTimeout(r, 400)); 

        const aiMsg: Message = { 
            id: (Date.now() + 1).toString(), 
            sender: 'ai', 
            text: finalText, 
            dashboard: complexDashboardData ? complexDashboardData : dashboardWidgetData, 
            timestamp: new Date() 
        };
        setMessages(prev => [...prev, aiMsg]);

    } catch (e) {
        console.error(e);
        clearInterval(animationInterval);
        setReasoningSteps(prev => prev.map(s => ({ ...s, status: 'completed' })));
        setAiState(AIState.IDLE);
        setMessages(prev => [...prev, { 
            id: Date.now().toString(), 
            sender: 'ai', 
            text: "⚠️ **Erreur critique du noyau.**\n\nImpossible de contacter le réseau neuronal distant.", 
            timestamp: new Date() 
        }]);
    }
    
    await new Promise(r => setTimeout(r, 2000));
    setAiState(AIState.IDLE);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files[0]) {
          setAttachment(e.target.files[0]);
      }
  };

  return (
    <div className="flex h-screen bg-[#f9fafb] text-neutral-900 font-poppins selection:bg-black/10 overflow-hidden relative">
      {/* Background (Subtle) */}
      <div className="fixed inset-0 z-0 opacity-40 pointer-events-none">
         <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-gray-200 rounded-full blur-[150px]" />
         <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-gray-100 rounded-full blur-[150px]" />
      </div>

      {/* NEW SIDEBAR */}
      <Sidebar isOpen={isSidebarOpen} onToggle={() => setIsSidebarOpen(!isSidebarOpen)} onNewChat={handleNewChat} />

      {/* Main Content Area - Grid Layout wrapped in flex-1 */}
      <div className="flex-1 relative z-10 grid grid-cols-1 lg:grid-cols-12 h-screen p-6 gap-6 transition-all duration-300">
        
        {/* Toggle Sidebar Button (Visible when closed) */}
        {!isSidebarOpen && (
            <motion.button 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                onClick={() => setIsSidebarOpen(true)}
                className="absolute top-6 left-6 z-50 p-2.5 bg-white text-neutral-600 hover:text-black rounded-xl shadow-md border border-neutral-200 transition-colors"
            >
                <PanelLeftOpen size={20} />
            </motion.button>
        )}

        {/* Left Column (Within Main Area): Visual Core & Metrics */}
        <div className="lg:col-span-3 flex flex-col gap-6 min-h-0">
           <GlassCard className="flex-1 flex flex-col items-center justify-center min-h-[300px]" hoverEffect onClick={() => setSelectedModule('core')}>
              <div className="absolute top-4 left-4 flex items-center gap-2 text-neutral-400">
                  <Activity size={18} />
                  <span className="text-xs tracking-widest font-semibold uppercase">Noyau Trion</span>
              </div>
              <AIOrb state={aiState} onClick={handleOrbClick} />
              <div className="mt-8 text-center">
                  <h1 className="text-2xl font-bold tracking-tight text-black">Trion</h1>
                  <p className="text-neutral-400 text-sm mt-1">
                      {aiState === AIState.IDLE ? 'En veille' 
                       : aiState === AIState.THINKING ? 'Traitement en cours...' 
                       : aiState === AIState.LISTENING ? 'Écoute active...' 
                       : 'Communication vocale'}
                  </p>
                  <p className="text-[10px] text-neutral-300 mt-2 tracking-wide uppercase">Cliquer sur l'Orbe pour parler</p>
              </div>
           </GlassCard>

           <GlassCard className="p-6 h-1/3 min-h-[200px]" hoverEffect onClick={() => setSelectedModule('ethics')}>
              <div className="flex items-center justify-between mb-4 text-neutral-800">
                  <div className="flex items-center gap-2">
                      <Shield size={18} />
                      <span className="text-xs tracking-widest font-semibold uppercase">Éthique Dynamique</span>
                  </div>
                  <div className="w-2 h-2 rounded-full bg-neutral-800 animate-pulse" />
              </div>
              <EthicsBars principles={ethics} />
           </GlassCard>
        </div>

        {/* Center Column: Chat Interface */}
        <div className="lg:col-span-6 flex flex-col h-full gap-4 min-h-0">
             {/* Reminders Banner (if any) */}
             <AnimatePresence>
                {reminders.length > 0 && (
                    <motion.div 
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="flex gap-2 overflow-x-auto pb-2 shrink-0"
                    >
                        {reminders.map(r => (
                            <div key={r.id} className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-full text-xs text-neutral-700 border border-neutral-200 shadow-sm whitespace-nowrap">
                                <Clock size={12} />
                                <span>{r.task}</span>
                                <span className="opacity-50">{(r.dueTime.getTime() - Date.now()) > 60000 ? Math.ceil((r.dueTime.getTime() - Date.now())/60000) + 'm' : Math.ceil((r.dueTime.getTime() - Date.now())/1000) + 's'}</span>
                            </div>
                        ))}
                    </motion.div>
                )}
             </AnimatePresence>

             {/* Chat History */}
             <GlassCard className="flex-1 p-6 overflow-hidden flex flex-col bg-white/70 min-h-0">
                <div className="flex-1 overflow-y-auto space-y-6 pr-2 scroll-smooth" ref={scrollRef}>
                    {messages.map((msg) => (
                        <motion.div 
                            key={msg.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
                        >
                            <div className={`
                                max-w-[85%] p-5 rounded-2xl text-sm leading-relaxed shadow-sm relative
                                ${msg.sender === 'user' 
                                    ? 'bg-black text-white rounded-tr-sm shadow-md' 
                                    : msg.sender === 'system'
                                    ? 'bg-neutral-100 border border-neutral-200 text-neutral-600'
                                    : 'bg-white border border-neutral-100 text-neutral-800 rounded-tl-sm shadow-[0_2px_15px_rgba(0,0,0,0.03)]'}
                            `}>
                                {msg.sender === 'system' && <Bell size={14} className="inline mr-2 mb-0.5" />}
                                
                                {/* User Image Attachment Display */}
                                {msg.attachment && (
                                    <div className="mb-3 rounded-lg overflow-hidden border border-white/20">
                                        <img src={msg.attachment} alt="User attachment" className="max-w-full h-auto max-h-[200px]" />
                                    </div>
                                )}

                                {msg.sender === 'ai' ? (
                                    <div className="markdown-content">
                                        <ReactMarkdown 
                                            remarkPlugins={[remarkGfm]}
                                            components={{
                                                // Markdown Styles for Light Theme
                                                table: ({node, ...props}) => <div className="overflow-x-auto my-4 rounded-lg border border-neutral-200"><table className="min-w-full text-left text-xs" {...props} /></div>,
                                                thead: ({node, ...props}) => <thead className="bg-neutral-50 uppercase tracking-wider font-semibold text-neutral-500" {...props} />,
                                                tbody: ({node, ...props}) => <tbody className="divide-y divide-neutral-100" {...props} />,
                                                tr: ({node, ...props}) => <tr className="hover:bg-neutral-50 transition-colors" {...props} />,
                                                th: ({node, ...props}) => <th className="px-4 py-3" {...props} />,
                                                td: ({node, ...props}) => <td className="px-4 py-3 whitespace-pre-wrap text-neutral-700" {...props} />,
                                                code: CodeBlock, // Use our custom CodeBlock
                                                strong: ({node, ...props}) => <strong className="font-bold text-black" {...props} />,
                                                em: ({node, ...props}) => <em className="italic text-neutral-500" {...props} />,
                                                h1: ({node, ...props}) => <h1 className="text-xl font-bold mt-4 mb-2 text-black" {...props} />,
                                                h2: ({node, ...props}) => <h2 className="text-lg font-semibold mt-3 mb-2 text-neutral-900" {...props} />,
                                                h3: ({node, ...props}) => <h3 className="text-md font-medium mt-2 mb-1 text-neutral-800" {...props} />,
                                                blockquote: ({node, ...props}) => <blockquote className="border-l-4 border-black pl-4 py-1 my-2 italic text-neutral-500 bg-neutral-50 rounded-r-lg" {...props} />,
                                                a: ({node, ...props}) => <a className="text-blue-600 hover:text-blue-500 underline underline-offset-2 transition-colors" {...props} />,
                                                ul: ({node, ...props}) => <ul className="list-disc pl-5 my-2 space-y-1 text-neutral-700" {...props} />,
                                                ol: ({node, ...props}) => <ol className="list-decimal pl-5 my-2 space-y-1 text-neutral-700" {...props} />,
                                            }}
                                        >
                                            {msg.text}
                                        </ReactMarkdown>
                                    </div>
                                ) : (
                                    msg.text
                                )}
                            </div>

                            {/* Dynamic Dashboard Widgets */}
                            {msg.dashboard && (
                                <motion.div 
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    className="w-full"
                                >
                                    {(msg.dashboard as ComplexDashboardData).architecture ? (
                                        <ComplexDashboard data={msg.dashboard as ComplexDashboardData} />
                                    ) : (
                                        <DashboardWidget data={msg.dashboard as DashboardData} />
                                    )}
                                </motion.div>
                            )}

                        </motion.div>
                    ))}
                    {aiState === AIState.THINKING && (
                         <div className="flex justify-start">
                             <div className="bg-white border border-neutral-100 p-4 rounded-2xl rounded-tl-sm flex gap-2 items-center shadow-sm">
                                 <Brain size={16} className="text-black animate-pulse" />
                                 <div className="flex gap-1">
                                     <span className="w-1.5 h-1.5 bg-neutral-400 rounded-full animate-bounce" style={{ animationDelay: '0s' }}/>
                                     <span className="w-1.5 h-1.5 bg-neutral-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}/>
                                     <span className="w-1.5 h-1.5 bg-neutral-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}/>
                                 </div>
                             </div>
                         </div>
                    )}
                </div>
             </GlassCard>

             {/* Input Area */}
             <div className="relative shrink-0">
                 {/* Attachment Preview */}
                 <AnimatePresence>
                     {attachment && (
                         <motion.div 
                             initial={{ opacity: 0, y: 10 }}
                             animate={{ opacity: 1, y: 0 }}
                             exit={{ opacity: 0, y: 10 }}
                             className="absolute bottom-full left-0 mb-2 p-2 bg-white rounded-xl shadow-lg border border-neutral-100 flex items-center gap-2 z-10"
                         >
                             <div className="text-xs text-neutral-500 max-w-[150px] truncate">{attachment.name}</div>
                             <button onClick={() => setAttachment(null)} className="p-1 hover:bg-neutral-100 rounded-full">
                                 <X size={14} />
                             </button>
                         </motion.div>
                     )}
                 </AnimatePresence>

                 <div className="relative">
                     <input 
                        type="text" 
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                        placeholder={attachment ? "Ajouter un commentaire..." : "Posez une question, envoyez un schéma ou dites 'Montre le dashboard PayAfrica'..."}
                        className="w-full bg-white/80 backdrop-blur-xl border border-white/40 rounded-2xl py-4 pl-12 pr-14 text-neutral-900 placeholder-neutral-400 focus:outline-none focus:border-black/10 focus:bg-white transition-all shadow-[0_8px_30px_rgb(0,0,0,0.04)]"
                     />
                     
                     <input 
                        type="file" 
                        ref={fileInputRef} 
                        className="hidden" 
                        accept="image/*"
                        onChange={handleFileChange} 
                     />
                     <button 
                        onClick={() => fileInputRef.current?.click()}
                        className="absolute left-3 top-3.5 p-1.5 text-neutral-400 hover:text-black transition-colors"
                     >
                        <Paperclip size={20} />
                     </button>

                     <button 
                        onClick={handleSend}
                        className={`absolute right-2 top-2 p-2.5 rounded-xl text-white transition-all shadow-lg ${input.trim() || attachment ? 'bg-black hover:bg-neutral-800' : 'bg-neutral-300 cursor-not-allowed'}`}
                        disabled={!input.trim() && !attachment}
                     >
                        <Send size={18} />
                     </button>
                 </div>
             </div>
        </div>

        {/* Right Column: Thought Process & Memory & Triad */}
        <div className="lg:col-span-3 flex flex-col gap-6 min-h-0">
            
            {/* Triad Card */}
            <GlassCard 
                layout
                className={`p-6 transition-all duration-300 ease-in-out ${collapsedWidgets['triad'] ? 'flex-none h-[80px]' : 'flex-1 min-h-[200px]'}`}
                hoverEffect={!collapsedWidgets['triad']}
                onClick={() => !collapsedWidgets['triad'] && setSelectedModule('triad')}
            >
                <div className="flex items-center justify-between mb-4 text-neutral-800">
                    <div className="flex items-center gap-2">
                        <Triangle size={18} />
                        <span className="text-xs tracking-widest font-semibold uppercase">Embeddings ∆∞Ο</span>
                    </div>
                    <button 
                        onClick={(e) => toggleWidget('triad', e)}
                        className="p-1 hover:bg-black/5 rounded-full transition-colors z-20"
                    >
                        {collapsedWidgets['triad'] ? <ChevronDown size={16} /> : <ChevronUp size={16} />}
                    </button>
                </div>
                <AnimatePresence>
                    {!collapsedWidgets['triad'] && (
                        <motion.div 
                            initial={{ opacity: 0 }} 
                            animate={{ opacity: 1 }} 
                            exit={{ opacity: 0 }}
                            className="h-full flex items-center justify-center"
                        >
                            <TriadVisualizer triad={currentTriad} />
                        </motion.div>
                    )}
                </AnimatePresence>
            </GlassCard>

            <GlassCard 
                layout
                className={`p-6 transition-all duration-300 ease-in-out ${collapsedWidgets['reasoning'] ? 'flex-none h-[80px]' : 'flex-1 min-h-[200px]'}`}
                hoverEffect={!collapsedWidgets['reasoning']}
                onClick={() => !collapsedWidgets['reasoning'] && setSelectedModule('reasoning')}
            >
                <div className="flex items-center justify-between mb-4 text-neutral-800">
                    <div className="flex items-center gap-2">
                        <GitBranch size={18} />
                        <span className="text-xs tracking-widest font-semibold uppercase">Chain of Reason</span>
                    </div>
                    <div className="flex items-center gap-2">
                        {aiState === AIState.THINKING && <Sparkles size={14} className="animate-spin text-black" />}
                        <button 
                            onClick={(e) => toggleWidget('reasoning', e)}
                            className="p-1 hover:bg-black/5 rounded-full transition-colors z-20"
                        >
                            {collapsedWidgets['reasoning'] ? <ChevronDown size={16} /> : <ChevronUp size={16} />}
                        </button>
                    </div>
                </div>
                <AnimatePresence>
                    {!collapsedWidgets['reasoning'] && (
                        <motion.div 
                            initial={{ opacity: 0 }} 
                            animate={{ opacity: 1 }} 
                            exit={{ opacity: 0 }}
                            className="h-full"
                        >
                            {reasoningSteps.length === 0 ? (
                                <div className="h-full flex items-center justify-center text-neutral-400 text-xs italic">
                                    En attente de processus cognitif...
                                </div>
                            ) : (
                                <StepsList steps={reasoningSteps} />
                            )}
                        </motion.div>
                    )}
                </AnimatePresence>
            </GlassCard>

            <GlassCard 
                layout
                className={`p-6 relative overflow-hidden transition-all duration-300 ease-in-out ${collapsedWidgets['memory'] ? 'flex-none h-[80px]' : 'flex-1 min-h-[200px]'}`}
                hoverEffect={!collapsedWidgets['memory']}
                onClick={() => !collapsedWidgets['memory'] && setSelectedModule('memory')}
            >
                 <div className="relative z-20 flex items-center justify-between text-neutral-800 mb-2">
                      <div className="flex items-center gap-2">
                          <Brain size={18} />
                          <span className="text-xs tracking-widest font-semibold uppercase">Brins de Cecco</span>
                      </div>
                      <button 
                          onClick={(e) => toggleWidget('memory', e)}
                          className="p-1 hover:bg-black/5 rounded-full transition-colors z-30"
                      >
                          {collapsedWidgets['memory'] ? <ChevronDown size={16} /> : <ChevronUp size={16} />}
                      </button>
                 </div>
                 <AnimatePresence>
                     {!collapsedWidgets['memory'] && (
                         <motion.div 
                            initial={{ opacity: 0 }} 
                            animate={{ opacity: 1 }} 
                            exit={{ opacity: 0 }}
                            className="absolute inset-0 top-10"
                         >
                             <NodeGraph nodes={memoryNodes} />
                         </motion.div>
                     )}
                 </AnimatePresence>
            </GlassCard>
        </div>
      </div>

      {/* Detail Modal Overlay */}
      <DetailModal 
         isOpen={selectedModule !== null} 
         onClose={() => setSelectedModule(null)} 
         type={selectedModule}
         onAction={handleModuleAction}
         data={
             selectedModule === 'reasoning' ? { steps: reasoningSteps } :
             selectedModule === 'memory' ? { nodes: memoryNodes } :
             selectedModule === 'ethics' ? { principles: ethics } :
             selectedModule === 'core' ? metrics :
             selectedModule === 'triad' ? { triad: currentTriad } : {}
         }
      />
    </div>
  );
}

export default App;