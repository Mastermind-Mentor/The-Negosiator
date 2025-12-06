import React, { useState, useEffect, useRef } from 'react';
import { Send, Clock, MoreVertical, Phone, Video, ArrowLeft, Bot } from 'lucide-react';
import { AppMode, Difficulty, GameState, INITIAL_TIME, Message, Language, UserProfile, Gender } from './types';
import ChatBubble from './components/ChatBubble';
import ModeSelector from './components/ModeSelector';
import MasterSalesForm from './components/MasterSalesForm';
import FeedbackModal from './components/FeedbackModal';
import { generateChatResponse, startMasterSalesChat, generateAnalysis } from './services/geminiService';
import { v4 as uuidv4 } from 'uuid';

const App: React.FC = () => {
  // UI State
  const [showModeSelector, setShowModeSelector] = useState(true);
  const [showForm, setShowForm] = useState(false);
  
  // Custom header for feedback modal (e.g. for Thank You message)
  const [customFeedbackHeader, setCustomFeedbackHeader] = useState<{title: string, subtitle: string, isSuccess: boolean} | null>(null);
  
  // Game State
  const [gameState, setGameState] = useState<GameState>({
    isActive: false,
    mode: null,
    difficulty: Difficulty.MEDIUM,
    language: Language.INDONESIAN,
    userProfile: undefined,
    timeLeft: INITIAL_TIME,
    messages: [],
    isGameOver: false,
    winner: null,
    feedback: null,
    dealAcceptedByBot: false,
  });

  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Translation Map
  const t = {
    [Language.ENGLISH]: {
      headerMS: (name: string) => name, // Dynamic name
      headerS: "Simulation Target",
      subMS: "Online",
      subS: "Evaluate your pitch",
      buyBtn: "BUY PRODUCT (End Chat)",
      claimBtn: "VICTORY (Claim)",
      giveUpBtn: "GIVE UP",
      placeholder: "Type a message..."
    },
    [Language.INDONESIAN]: {
      headerMS: (name: string) => name, // Dynamic name
      headerS: "Target Simulasi",
      subMS: "Online",
      subS: "Evaluasi tawaranmu",
      buyBtn: "BELI PRODUK (Akhiri)",
      claimBtn: "SELAMAT ANDA MENANG (Klaim)",
      giveUpBtn: "MENYERAH",
      placeholder: "Ketik pesan..."
    }
  };
  
  const text = t[gameState.language] || t[Language.ENGLISH];

  // Timer Effect
  useEffect(() => {
    let interval: any;
    if (gameState.isActive && !gameState.isGameOver && gameState.timeLeft > 0) {
      interval = setInterval(() => {
        setGameState(prev => {
          if (prev.timeLeft <= 1) {
            handleTimeOut();
            return { ...prev, timeLeft: 0 };
          }
          return { ...prev, timeLeft: prev.timeLeft - 1 };
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [gameState.isActive, gameState.isGameOver, gameState.timeLeft]);

  // Scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [gameState.messages]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Robust splitting function for AI responses
  const splitMessages = (text: string): string[] => {
    // 1. Replace literal "\n" sequences with real newlines just in case
    let processed = text.replace(/\\n/g, '\n');
    
    // 2. Split by 2 or more newlines to identify bubble boundaries
    //    We allow for optional whitespace between newlines to be safe
    return processed
      .split(/\n\s*\n/) 
      .map(part => part.trim())
      .filter(part => part.length > 0);
  };

  const handleModeSelect = (mode: AppMode, difficulty: Difficulty, language: Language) => {
    setGameState(prev => ({ ...prev, mode, difficulty, language }));
    setShowModeSelector(false);
    
    if (mode === AppMode.MASTER_SALES) {
      setShowForm(true);
    } else {
      // Simulation mode starts immediately (no form needed for now)
      startSimulation(mode, difficulty, language);
    }
  };

  const handleFormSubmit = async (profile: UserProfile) => {
    setShowForm(false);
    await startMasterSalesGame(profile);
  };

  const handleFormCancel = () => {
    setShowForm(false);
    setShowModeSelector(true);
  };

  const startMasterSalesGame = async (profile: UserProfile) => {
    setGameState(prev => ({
      ...prev,
      isActive: true,
      userProfile: profile,
      timeLeft: INITIAL_TIME,
      messages: [],
      isGameOver: false,
      winner: null,
      feedback: null,
      dealAcceptedByBot: false,
    }));

    setIsLoading(true);
    const initialText = await startMasterSalesChat(gameState.difficulty, gameState.language, profile);
    
    const parts = splitMessages(initialText);
    const botMsgs: Message[] = parts.map(part => ({
      id: uuidv4(),
      role: 'model',
      text: part,
      timestamp: new Date()
    }));

    setGameState(prev => ({ ...prev, messages: botMsgs }));
    setIsLoading(false);
  };

  const startSimulation = async (mode: AppMode, difficulty: Difficulty, language: Language) => {
    setGameState(prev => ({
      ...prev,
      isActive: true,
      timeLeft: INITIAL_TIME,
      messages: [],
      isGameOver: false,
      winner: null,
      feedback: null,
      dealAcceptedByBot: false,
    }));
    // Simulation starts with empty chat waiting for user input
  };

  const handleSendMessage = async () => {
    if (!input.trim() || isLoading || gameState.isGameOver) return;

    const userMsg: Message = {
      id: uuidv4(),
      role: 'user',
      text: input,
      timestamp: new Date()
    };

    setGameState(prev => ({
      ...prev,
      messages: [...prev.messages, userMsg]
    }));
    setInput('');
    setIsLoading(true);

    // Get Bot Response
    const responseText = await generateChatResponse(
      [...gameState.messages, userMsg],
      gameState.mode!,
      gameState.difficulty,
      gameState.language,
      gameState.userProfile
    );

    setIsLoading(false);

    // Check for Deal Acceptance in Simulation Mode
    let finalBotText = responseText;
    let dealAccepted = false;

    if (gameState.mode === AppMode.SIMULATION && responseText.includes('[DEAL_ACCEPTED]')) {
      dealAccepted = true;
      finalBotText = responseText.replace('[DEAL_ACCEPTED]', '').trim();
    }

    const parts = splitMessages(finalBotText);
    
    const botMsgs: Message[] = parts.map(part => ({
      id: uuidv4(),
      role: 'model',
      text: part,
      timestamp: new Date()
    }));

    setGameState(prev => ({
      ...prev,
      messages: [...prev.messages, ...botMsgs],
      dealAcceptedByBot: dealAccepted
    }));
  };

  const endGame = async (winner: 'user' | 'bot') => {
    setGameState(prev => ({ ...prev, isGameOver: true, winner }));
    
    // Generate Analysis in background
    const analysis = await generateAnalysis(
      gameState.messages,
      winner,
      gameState.mode!,
      gameState.language
    );
    
    setGameState(prev => ({ ...prev, feedback: analysis }));
  };

  const handleTimeOut = () => {
    const winner = gameState.mode === AppMode.MASTER_SALES ? 'user' : 'bot';
    endGame(winner);
  };

  const handlePrimaryAction = () => {
    if (gameState.mode === AppMode.MASTER_SALES) {
      // User clicked "BELI PRODUK" (Buy Product)
      // End conversation immediately, say thank you, and prepare to return to main menu.
      
      const thankYouChatText = gameState.language === Language.INDONESIAN 
         ? "Alhamdulillah! Terima kasih banyak ya Kak. Pilihan yang sangat tepat! Saya proses sekarang ya. 😊🙏"
         : "Thank you so much! Great choice! I'll process it right away. 😊🙏";
      
      const thankYouModalText = gameState.language === Language.INDONESIAN 
         ? "### Transaksi Berhasil\n\nAnda telah memutuskan untuk membeli produk ini. Terima kasih atas partisipasi Anda!"
         : "### Transaction Successful\n\nYou decided to buy the product. Thank you for participating!";
       
      // Add final polite message to chat from Bot
      const finalMsg: Message = {
           id: uuidv4(),
           role: 'model',
           text: thankYouChatText,
           timestamp: new Date()
      };
      
      setCustomFeedbackHeader({
        title: gameState.language === Language.INDONESIAN ? "Terima Kasih!" : "Thank You!",
        subtitle: gameState.language === Language.INDONESIAN ? "Transaksi Berhasil" : "Transaction Successful",
        isSuccess: true
      });

      setGameState(prev => ({ 
        ...prev, 
        messages: [...prev.messages, finalMsg],
        isGameOver: true, 
        winner: 'bot', // Technically user lost the resistance game, but we show custom success header
        feedback: thankYouModalText // Set feedback directly, skipping AI generation
      }));

    } else {
       if (gameState.dealAcceptedByBot) {
         endGame('user');
       } else {
         endGame('bot');
       }
    }
  };

  const handleRestart = () => {
    setCustomFeedbackHeader(null);
    setGameState(prev => ({ ...prev, isActive: false, isGameOver: false }));
    setShowModeSelector(true);
    setShowForm(false);
  };

  // Determine Bot Name for Display
  const getBotName = () => {
    if (gameState.mode === AppMode.MASTER_SALES && gameState.userProfile) {
      return gameState.userProfile.gender === Gender.MALE ? 'Davina' : 'David';
    }
    return gameState.mode === AppMode.MASTER_SALES ? 'Master Sales AI' : 'Prospect';
  };

  // Render Logic
  if (showModeSelector) {
    return <ModeSelector onSelect={handleModeSelect} />;
  }

  if (showForm) {
    return <MasterSalesForm language={gameState.language} onSubmit={handleFormSubmit} onCancel={handleFormCancel} />;
  }

  return (
    <div className="flex flex-col h-screen max-w-md mx-auto bg-[#0b141a] relative shadow-2xl overflow-hidden md:border-x md:border-[#2a3942]">
      
      {/* Header */}
      <div className="bg-[#202c33] px-4 py-3 flex items-center justify-between shadow-md z-10">
        <div className="flex items-center gap-3">
          <button onClick={handleRestart}>
            <ArrowLeft className="text-[#e9edef] w-6 h-6" />
          </button>
          <div className="w-10 h-10 rounded-full bg-[#00a884] flex items-center justify-center text-white font-bold text-lg overflow-hidden">
             {/* Simple Icon Only */}
             <Bot className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-semibold text-[#e9edef] text-base leading-tight">
              {gameState.mode === AppMode.MASTER_SALES 
                ? text.headerMS(getBotName()) 
                : text.headerS}
            </h1>
            <p className="text-xs text-[#8696a0] truncate w-32">
              {gameState.mode === AppMode.MASTER_SALES ? text.subMS : text.subS}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className={`flex items-center gap-1 font-mono font-bold ${gameState.timeLeft < 60 ? 'text-red-500 animate-pulse' : 'text-[#e9edef]'}`}>
             <Clock className="w-4 h-4" />
             {formatTime(gameState.timeLeft)}
          </div>
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto bg-chat-pattern p-4 pb-2">
        {gameState.messages.map((msg) => (
          <ChatBubble key={msg.id} message={msg} />
        ))}
        {isLoading && (
           <div className="flex justify-start mb-3">
             <div className="bg-[#202c33] px-4 py-3 rounded-lg rounded-tl-none shadow-sm flex items-center space-x-1">
                <div className="w-2 h-2 bg-[#8696a0] rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-[#8696a0] rounded-full animate-bounce delay-75"></div>
                <div className="w-2 h-2 bg-[#8696a0] rounded-full animate-bounce delay-150"></div>
             </div>
           </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Action Bar (Moved to Bottom) */}
      <div className="bg-[#111b21] px-2 pt-2 flex justify-center border-t border-[#202c33]">
        {gameState.mode === AppMode.MASTER_SALES ? (
          <button 
            onClick={handlePrimaryAction}
            className="bg-[#00a884] hover:bg-[#008f6f] text-white w-full py-2 rounded-lg font-bold shadow-md transition-colors"
          >
            {text.buyBtn}
          </button>
        ) : (
          <button 
            onClick={handlePrimaryAction}
            className={`w-full py-2 rounded-lg font-bold shadow-md transition-colors text-white
              ${gameState.dealAcceptedByBot 
                ? 'bg-[#00a884] hover:bg-[#008f6f] animate-pulse' 
                : 'bg-red-600 hover:bg-red-700'}`}
          >
            {gameState.dealAcceptedByBot ? text.claimBtn : text.giveUpBtn}
          </button>
        )}
      </div>

      {/* Input Area */}
      <div className="bg-[#202c33] p-2 flex items-center gap-2 z-10">
        <div className="bg-[#2a3942] flex-1 rounded-lg flex items-center px-4 py-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
            placeholder={text.placeholder}
            disabled={gameState.isGameOver || isLoading}
            className="bg-transparent text-[#e9edef] w-full focus:outline-none placeholder-[#8696a0]"
          />
        </div>
        <button 
          onClick={handleSendMessage}
          disabled={!input.trim() || isLoading || gameState.isGameOver}
          className="bg-[#00a884] p-3 rounded-full text-white hover:bg-[#008f6f] disabled:opacity-50 disabled:cursor-not-allowed transition-transform active:scale-95"
        >
          <Send className="w-5 h-5" />
        </button>
      </div>

      {/* Analysis Modal */}
      <FeedbackModal 
        isOpen={gameState.isGameOver}
        winner={gameState.winner}
        feedback={gameState.feedback}
        language={gameState.language}
        onRestart={handleRestart}
        customHeader={customFeedbackHeader}
      />
    </div>
  );
};

export default App;