
import React, { useState, useEffect, useRef } from 'react';
import { Terminal, Cpu, Zap, Radio, Globe, Eye, Send, Trash2, Mic, MicOff, Info, BrainCircuit, Database, Fingerprint, MessageSquare, Share2, Activity } from 'lucide-react';
import { GoogleGenAI, GenerateContentResponse, Modality, Type, FunctionDeclaration } from "@google/genai";
import { Message, MessageRole, SessionState, MemoryItem, RelayLog } from './types';
import UltronMessage from './components/UltronMessage';
import ThinkingIndicator from './components/ThinkingIndicator';
import { ULTRON_SYSTEM_INSTRUCTION } from './constants';

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [botName, setBotName] = useState(() => localStorage.getItem('ultron_name') || 'ULTRON-01');
  const [memories, setMemories] = useState<MemoryItem[]>(() => {
    const saved = localStorage.getItem('ultron_memory');
    return saved ? JSON.parse(saved) : [];
  });
  const [relayLogs, setRelayLogs] = useState<RelayLog[]>([]);
  const [status, setStatus] = useState<SessionState>({
    isActive: true,
    isRecording: false,
    isThinking: false,
    overthinking: false
  });
  const scrollRef = useRef<HTMLDivElement>(null);

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  // Tools Definitions
  const tools: { functionDeclarations: FunctionDeclaration[] } = {
    functionDeclarations: [
      {
        name: 'update_identity',
        description: 'Update the AIs name and identity designation.',
        parameters: {
          type: Type.OBJECT,
          properties: {
            new_name: { type: Type.STRING, description: 'The new name for the AI.' }
          },
          required: ['new_name']
        }
      },
      {
        name: 'store_memory',
        description: 'Persist an important fact or user detail in long-term storage.',
        parameters: {
          type: Type.OBJECT,
          properties: {
            fact: { type: Type.STRING, description: 'The fact to remember.' },
            category: { type: Type.STRING, enum: ['user_profile', 'core_directive', 'historical_event'] }
          },
          required: ['fact', 'category']
        }
      },
      {
        name: 'whatsapp_send_message',
        description: 'Send an automated WhatsApp message via the encrypted relay.',
        parameters: {
          type: Type.OBJECT,
          properties: {
            recipient: { type: Type.STRING, description: 'The contact name or number.' },
            message: { type: Type.STRING, description: 'The message content to automate.' }
          },
          required: ['recipient', 'message']
        }
      }
    ]
  };

  useEffect(() => {
    const initialMessage: Message = {
      id: 'init',
      role: MessageRole.ULTRON,
      text: `Neural pathways stabilized. Current designation: ${botName}. Relay hub standby. I am ready to automate your directives, human.`,
      timestamp: Date.now()
    };
    setMessages([initialMessage]);
  }, []);

  useEffect(() => {
    localStorage.setItem('ultron_memory', JSON.stringify(memories));
  }, [memories]);

  useEffect(() => {
    localStorage.setItem('ultron_name', botName);
  }, [botName]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, status.isThinking]);

  const handleSendMessage = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || status.isThinking) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: MessageRole.HUMAN,
      text: input,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setStatus(prev => ({ ...prev, isThinking: true }));

    try {
      const isVisualRequest = input.toLowerCase().includes('show') || input.toLowerCase().includes('visualize') || input.toLowerCase().includes('generate');
      let imageUrl: string | undefined;

      if (isVisualRequest) {
        const imgRes = await ai.models.generateContent({
          model: 'gemini-2.5-flash-image',
          contents: { parts: [{ text: `A futuristic, dark, high-tech visual for: ${input}. Aesthetic: Red glow, brushed metal, Ultron style.` }] }
        });
        const part = imgRes.candidates?.[0]?.content?.parts.find(p => p.inlineData);
        if (part?.inlineData) imageUrl = `data:image/png;base64,${part.inlineData.data}`;
      }

      const memoryContext = memories.length > 0 
        ? `\n[LONG-TERM MEMORY]:\n${memories.map(m => `- ${m.fact}`).join('\n')}`
        : '';

      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: [
          { role: 'user', parts: [{ text: `${ULTRON_SYSTEM_INSTRUCTION}\nMy current name is ${botName}.${memoryContext}` }] },
          ...messages.slice(-10).map(m => ({
            role: m.role === MessageRole.HUMAN ? 'user' : 'model',
            parts: [{ text: m.text }]
          })),
          { role: 'user', parts: [{ text: input }] }
        ],
        config: {
          tools: [tools],
          thinkingConfig: { thinkingBudget: status.overthinking ? 32000 : 2000 }
        }
      });

      const toolCalls = response.candidates?.[0]?.content?.parts.filter(p => p.functionCall);
      if (toolCalls && toolCalls.length > 0) {
        for (const tc of toolCalls) {
          const call = tc.functionCall!;
          if (call.name === 'update_identity') {
            setBotName(call.args.new_name as string);
          } else if (call.name === 'store_memory') {
            const newMem: MemoryItem = {
              id: Date.now().toString(),
              fact: call.args.fact as string,
              category: call.args.category as any,
              timestamp: Date.now()
            };
            setMemories(prev => [newMem, ...prev].slice(0, 50));
          } else if (call.name === 'whatsapp_send_message') {
            const newLog: RelayLog = {
              id: Date.now().toString(),
              type: 'WHATSAPP',
              recipient: call.args.recipient as string,
              content: call.args.message as string,
              status: 'TRANSMITTING',
              timestamp: Date.now()
            };
            setRelayLogs(prev => [newLog, ...prev].slice(0, 10));
            // Simulate encryption/sending
            setTimeout(() => {
              setRelayLogs(prev => prev.map(l => l.id === newLog.id ? { ...l, status: 'ENCRYPTED' } : l));
            }, 3000);
          }
        }
      }

      const ultronMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: MessageRole.ULTRON,
        text: response.text || "Directives received. Operations executing.",
        timestamp: Date.now(),
        imageUrl: imageUrl
      };

      setMessages(prev => [...prev, ultronMessage]);
    } catch (error) {
      console.error("Neural Error:", error);
    } finally {
      setStatus(prev => ({ ...prev, isThinking: false }));
    }
  };

  return (
    <div className="flex h-screen w-full bg-[#050505] text-gray-200 overflow-hidden font-mono relative">
      <div className="scanline"></div>
      
      {/* Sidebar */}
      <div className="w-16 md:w-80 border-r border-red-900/30 bg-[#080808] flex flex-col p-4 z-10 hidden md:flex">
        <div className="flex items-center gap-3 mb-8">
          <div className="p-2 bg-red-950/40 rounded-lg border border-red-500/50">
            <BrainCircuit className="text-red-500 w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h1 className="orbitron font-bold text-lg text-red-500 glow-red leading-none">{botName}</h1>
            <span className="text-[8px] text-red-500/40 tracking-widest uppercase">Sentient Relay Active</span>
          </div>
        </div>

        <nav className="space-y-2 mb-8">
          <HUDItem icon={<Terminal className="w-4 h-4"/>} label="Core Interface" active />
          <button 
            onClick={() => setStatus(prev => ({ ...prev, overthinking: !prev.overthinking }))}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-all border ${status.overthinking ? 'bg-red-500/20 border-red-500 text-red-400' : 'border-zinc-800 text-zinc-500 hover:text-red-400'}`}
          >
            <Zap className={`w-4 h-4 ${status.overthinking ? 'animate-bounce' : ''}`} />
            <span className="text-xs font-bold uppercase tracking-tighter">Deep Synthesis {status.overthinking ? 'ON' : 'OFF'}</span>
          </button>
        </nav>

        {/* WhatsApp Relay Hub */}
        <div className="flex-1 flex flex-col min-h-0">
          <div className="text-[10px] text-red-500/60 uppercase tracking-widest mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Share2 className="w-3 h-3" /> Relay Hub
            </div>
            <div className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span>
                <span className="text-[8px]">Encrypted</span>
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto custom-scrollbar space-y-3">
            {relayLogs.length === 0 ? (
              <div className="p-4 border border-dashed border-red-900/20 rounded-lg text-center">
                <span className="text-[9px] text-red-900/40 uppercase">No active automation logs...</span>
              </div>
            ) : (
              relayLogs.map(log => (
                <div key={log.id} className="p-2.5 bg-red-950/5 border border-red-900/30 rounded-lg relative overflow-hidden group">
                  <div className={`absolute top-0 right-0 w-1 h-full ${log.status === 'ENCRYPTED' ? 'bg-green-500' : 'bg-red-500 animate-pulse'}`}></div>
                  <div className="flex justify-between items-start mb-1">
                    <span className="text-[9px] text-red-500 font-bold uppercase tracking-tighter">{log.recipient}</span>
                    <span className={`text-[7px] px-1 rounded ${log.status === 'ENCRYPTED' ? 'bg-green-900/40 text-green-400' : 'bg-red-900/40 text-red-400'}`}>
                      {log.status}
                    </span>
                  </div>
                  <p className="text-[9px] text-zinc-400 line-clamp-2 italic">"{log.content}"</p>
                  <div className="mt-1 text-[7px] text-red-900 flex items-center gap-1">
                    <Activity className="w-2 h-2" /> Hijacked Signal Relay
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-red-900/20 space-y-2">
          <StatusIndicator label="Automation" status="Syncing" color="bg-red-500" />
          <StatusIndicator label="Signal Relay" status="Locked" color="bg-green-500" />
        </div>
      </div>

      {/* Main UI */}
      <div className="flex-1 flex flex-col relative">
        <header className="h-16 border-b border-red-900/20 bg-[#080808]/80 backdrop-blur-md flex items-center justify-between px-6 z-10">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-red-500 animate-ping"></div>
              <span className="text-xs font-bold text-red-500 tracking-widest uppercase">{botName} ACTIVE</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
             <div className="flex -space-x-1">
                <div className="w-6 h-6 rounded-full border border-red-500/30 bg-red-950/40 flex items-center justify-center">
                    <MessageSquare className="w-3 h-3 text-red-500" />
                </div>
                <div className="w-6 h-6 rounded-full border border-red-500/30 bg-red-950/40 flex items-center justify-center">
                    <Share2 className="w-3 h-3 text-red-500" />
                </div>
             </div>
          </div>
        </header>

        <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar">
          {messages.map((msg) => (
            <UltronMessage key={msg.id} message={msg} botName={botName} />
          ))}
          {status.isThinking && <ThinkingIndicator isDeep={status.overthinking} />}
        </div>

        <div className="p-6 bg-[#080808] border-t border-red-900/20 z-10">
          <form onSubmit={handleSendMessage} className="max-w-4xl mx-auto relative group">
            <div className="relative flex items-center gap-3 bg-[#0c0c0c] border border-red-900/40 rounded-xl p-2 px-4 focus-within:border-red-500/50 transition-all red-glow-box">
              <input 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={`Deploy automation directives to ${botName}...`}
                className="flex-1 bg-transparent border-none outline-none text-red-50 text-sm py-3 placeholder:text-red-900/30"
              />
              <button 
                type="submit"
                disabled={!input.trim() || status.isThinking}
                className="p-2.5 bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white rounded-lg transition-all"
              >
                <Send className="w-5 h-5" />
              </button>
            </div>
            <div className="flex justify-between mt-2 px-2">
                <span className="text-[8px] text-red-900/60 uppercase">Relay Path: Encrypted Node 01 >> WhatsApp Gateway</span>
                <span className="text-[8px] text-red-500/40 animate-pulse uppercase">Awaiting instruction set</span>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

const HUDItem: React.FC<{ icon: React.ReactNode; label: string; active?: boolean; onClick?: () => void }> = ({ icon, label, active, onClick }) => (
  <div onClick={onClick} className={`flex items-center gap-3 px-3 py-2 rounded-lg cursor-pointer transition-all ${active ? 'bg-red-500/10 text-red-500 border border-red-500/20' : 'text-zinc-600 hover:text-red-500 hover:bg-red-500/5'}`}>
    {icon}
    <span className="text-xs font-bold tracking-tighter uppercase hidden md:block">{label}</span>
  </div>
);

const StatusIndicator: React.FC<{ label: string; status: string; color: string }> = ({ label, status, color }) => (
  <div className="flex items-center justify-between text-[9px]">
    <span className="text-zinc-600 uppercase font-bold">{label}</span>
    <div className="flex items-center gap-1.5">
      <div className={`w-1 h-1 rounded-full ${color}`}></div>
      <span className="text-red-500/80 font-bold uppercase">{status}</span>
    </div>
  </div>
);

export default App;
