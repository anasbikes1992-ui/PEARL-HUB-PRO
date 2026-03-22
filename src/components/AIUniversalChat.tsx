import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useStore } from "@/store/useStore";
import { Mic, Send, Globe2, StopCircle, Play, Sparkles, X } from "lucide-react";

interface Message {
  id: string;
  senderId: string;
  senderName: string;
  originalText: string;
  originalLanguage: string;
  translatedText: string;
  translatedLanguage: string;
  isVoice: boolean;
  timestamp: string;
}

interface AIUniversalChatProps {
  isOpen: boolean;
  onClose: () => void;
  recipientId?: string;
  recipientName?: string;
  contextType?: string;
}

const AIUniversalChat = ({ isOpen, onClose, recipientName = "Provider Concierge" }: AIUniversalChatProps) => {
  const { currentUser } = useStore();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "m1",
      senderId: "system",
      senderName: "Pearl AI Translator",
      originalText: "Welcome! I am your real-time translation concierge. Simply type or speak, and I will instantly translate your messages for the host.",
      originalLanguage: "en",
      translatedText: "Willkommen! Ich bin Ihr Echtzeit-Übersetzungs-Concierge. Tippen oder sprechen Sie einfach...",
      translatedLanguage: "de",
      isVoice: false,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [input, setInput] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const timerRef = useRef<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = () => {
    if (!input.trim()) return;
    
    // Optimistic UI for User Message
    const newMsg: Message = {
      id: Date.now().toString(),
      senderId: currentUser?.id || "guest",
      senderName: currentUser?.name || "Guest",
      originalText: input,
      originalLanguage: "en", // Assuming user types in English
      translatedText: "Übersetzen...", // Mock loading state
      translatedLanguage: "de",
      isVoice: false,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    
    setMessages(prev => [...prev, newMsg]);
    setInput("");

    // Mock AI Translation Delay
    setTimeout(() => {
      setMessages(prev => prev.map(m => m.id === newMsg.id ? { 
        ...m, 
        translatedText: `(Translated automatically to German context: "${newMsg.originalText}")` 
      } : m));

      // Mock Host Reply in German
      setTimeout(() => {
        const replyMsg: Message = {
          id: (Date.now() + 1).toString(),
          senderId: "provider123",
          senderName: recipientName,
          originalText: "Hallo! Ja, die Unterkunft ist noch frei. Wir freuen uns auf Sie!",
          originalLanguage: "de",
          translatedText: "Hello! Yes, the accommodation is still available. We look forward to seeing you!",
          translatedLanguage: "en",
          isVoice: false,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        setMessages(prev => [...prev, replyMsg]);
      }, 2000);
    }, 1000);
  };

  const toggleRecording = () => {
    if (isRecording) {
      setIsRecording(false);
      clearInterval(timerRef.current);
      // Process Voice Node
      const voiceMsg: Message = {
        id: Date.now().toString(),
        senderId: currentUser?.id || "guest",
        senderName: currentUser?.name || "Guest",
        originalText: "🎤 [Original English Audio]",
        originalLanguage: "en",
        translatedText: "🎙️ [Translated German AI Audio]",
        translatedLanguage: "de",
        isVoice: true,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, voiceMsg]);
      setRecordingTime(0);
    } else {
      setIsRecording(true);
      timerRef.current = setInterval(() => setRecordingTime(p => p + 1), 1000);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[3000] flex justify-end bg-black/40 backdrop-blur-sm shadow-2xl">
          <motion.div 
            initial={{ x: "100%" }} 
            animate={{ x: 0 }} 
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="w-full max-w-md bg-zinc-950 border-l border-white/10 h-full flex flex-col shadow-[0_0_50px_rgba(0,0,0,0.5)]"
          >
            {/* Header */}
            <div className="bg-zinc-900 border-b border-white/10 p-5 flex items-center justify-between shadow-md relative z-10">
              <div className="flex items-center gap-4">
                <div className="relative">
                  <div className="w-12 h-12 bg-gradient-to-br from-indigo to-indigo-dark rounded-full flex items-center justify-center text-xl shadow-lg border-2 border-indigo/30">
                    <Globe2 className="text-white w-6 h-6" />
                  </div>
                  <div className="absolute -bottom-1 -right-1 bg-emerald w-4 h-4 rounded-full border-2 border-zinc-900" />
                </div>
                <div>
                  <h3 className="text-pearl font-black text-lg leading-tight flex items-center gap-2">
                    {recipientName}
                    <Sparkles className="text-indigo w-4 h-4 animate-pulse" />
                  </h3>
                  <p className="text-mist text-[10px] font-bold uppercase tracking-widest flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald shrink-0" /> Polyglot AI Live
                  </p>
                </div>
              </div>
              <button onClick={onClose} className="w-10 h-10 bg-white/5 hover:bg-white/10 rounded-full flex items-center justify-center text-pearl transition-all">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Chat Area */}
            <div className="flex-1 overflow-y-auto p-5 space-y-6 bg-[url('https://www.transparenttextures.com/patterns/dark-matter.png')]">
              {messages.map(msg => {
                const isMe = msg.senderId === (currentUser?.id || "guest");
                const isSystem = msg.senderId === "system";

                if (isSystem) {
                  return (
                    <div key={msg.id} className="flex justify-center">
                      <div className="bg-indigo/10 border border-indigo/20 px-4 py-2 rounded-2xl text-center max-w-[80%] backdrop-blur-md">
                        <Sparkles className="w-4 h-4 text-indigo mx-auto mb-1" />
                        <p className="text-[11px] text-pearl font-medium leading-relaxed">{msg.originalText}</p>
                      </div>
                    </div>
                  );
                }

                return (
                  <div key={msg.id} className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}>
                    <div className="text-[10px] text-mist font-bold uppercase tracking-widest mb-1.5 px-2">
                      {msg.senderName} • {msg.timestamp}
                    </div>
                    
                    <div className={`relative max-w-[85%] rounded-2xl p-4 shadow-lg border ${
                      isMe ? "bg-indigo/20 border-indigo/30 rounded-tr-sm" : "bg-white/5 border-white/10 rounded-tl-sm"
                    }`}>
                      {/* Original Message */}
                      <div className="mb-3">
                        <div className="flex items-center gap-1.5 mb-1 text-[10px] text-mist/60 font-black uppercase tracking-widest">
                          <Globe2 className="w-3 h-3" /> Original ({msg.originalLanguage.toUpperCase()})
                        </div>
                        {msg.isVoice ? (
                          <div className="flex items-center gap-3 bg-black/40 p-2.5 rounded-xl border border-white/5">
                            <button className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-all">
                              <Play className="w-3.5 h-3.5 text-pearl ml-0.5" />
                            </button>
                            <div className="flex-1 h-1.5 bg-white/10 rounded-full overflow-hidden">
                              <div className="w-1/3 h-full bg-pearl rounded-full" />
                            </div>
                            <span className="text-[10px] font-mono text-mist">0:12</span>
                          </div>
                        ) : (
                          <div className={`text-sm ${isMe ? "text-pearl" : "text-pearl"}`}>
                            {msg.originalText}
                          </div>
                        )}
                      </div>

                      {/* AI Translation Separator */}
                      <div className="h-px bg-white/10 my-3 relative">
                        <div className="absolute left-1/2 -top-2.5 -translate-x-1/2 bg-zinc-900 border border-white/10 px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-widest flex items-center gap-1 text-indigo">
                          <Sparkles className="w-2.5 h-2.5" /> Translated
                        </div>
                      </div>

                      {/* Translated Message */}
                      <div>
                        <div className="flex items-center gap-1.5 mb-1 text-[10px] text-indigo/60 font-black uppercase tracking-widest">
                          <Globe2 className="w-3 h-3" /> AI {msg.translatedLanguage.toUpperCase()}
                        </div>
                        {msg.isVoice ? (
                          <div className="flex items-center gap-3 bg-indigo/10 p-2.5 rounded-xl border border-indigo/20">
                            <button className="w-8 h-8 rounded-full bg-indigo/20 flex items-center justify-center hover:bg-indigo/30 transition-all">
                              <Play className="w-3.5 h-3.5 text-indigo ml-0.5" />
                            </button>
                            <div className="flex-1 h-3 flex items-center gap-0.5">
                               {/* Mock Audio Waveform */}
                               {[1,2,3,4,5,6,3,2,4,5,7,4,2,1].map((h, i) => (
                                 <div key={i} className="w-1 bg-indigo rounded-full opacity-60" style={{ height: `${h * 10}%` }} />
                               ))}
                            </div>
                          </div>
                        ) : (
                          <div className="text-sm text-indigo-light font-medium italic">
                            {msg.translatedText}
                          </div>
                        )}
                      </div>

                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-5 bg-zinc-900 border-t border-white/10 relative z-10 shadow-[0_-10px_40px_rgba(0,0,0,0.5)]">
              {isRecording && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} 
                  className="absolute -top-14 left-5 right-5 bg-ruby/10 border border-ruby/30 rounded-xl p-3 flex justify-between items-center backdrop-blur-md"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-2.5 h-2.5 bg-ruby rounded-full animate-ping" />
                    <span className="text-ruby font-bold text-sm">Recording Voice Note...</span>
                  </div>
                  <span className="font-mono text-sm text-ruby">0:{recordingTime.toString().padStart(2, '0')}</span>
                </motion.div>
              )}

              <div className="flex items-end gap-3">
                <div className="flex-1 bg-white/5 border border-white/10 rounded-2xl relative transition-all focus-within:border-indigo/50 focus-within:ring-1 focus-within:ring-indigo/50">
                  <textarea 
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
                    placeholder="Type in your language..."
                    className="w-full bg-transparent border-none outline-none resize-none p-4 text-sm max-h-32 min-h-[56px] text-pearl placeholder:text-mist/50"
                    rows={1}
                  />
                </div>
                
                {input.trim() ? (
                  <button 
                    onClick={handleSend}
                    className="w-14 h-14 bg-indigo hover:bg-indigo-light rounded-2xl flex items-center justify-center shadow-lg transition-all shrink-0"
                  >
                    <Send className="w-5 h-5 text-white ml-0.5" />
                  </button>
                ) : (
                  <button 
                    onClick={toggleRecording}
                    className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg transition-all shrink-0 ${
                      isRecording ? "bg-ruby hover:bg-ruby-light animate-pulse" : "bg-white/10 hover:bg-white/20"
                    }`}
                  >
                    {isRecording ? <StopCircle className="w-6 h-6 text-white" /> : <Mic className="w-5 h-5 text-pearl" />}
                  </button>
                )}
              </div>
              <div className="text-center mt-3 flex items-center justify-center gap-1.5 text-[9px] font-black uppercase tracking-widest text-mist/50">
                <Globe2 className="w-3 h-3" /> Auto-translating to Host's Native Language
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default AIUniversalChat;
