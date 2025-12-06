import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { X, Trophy, AlertTriangle } from 'lucide-react';
import { Language } from '../types';

interface FeedbackModalProps {
  isOpen: boolean;
  winner: 'user' | 'bot' | null;
  feedback: string | null;
  language: Language;
  onRestart: () => void;
  customHeader?: { title: string; subtitle: string; isSuccess: boolean } | null;
}

const FeedbackModal: React.FC<FeedbackModalProps> = ({ isOpen, winner, feedback, language, onRestart, customHeader }) => {
  if (!isOpen) return null;

  const isWin = winner === 'user';
  const showSuccessStyle = customHeader ? customHeader.isSuccess : isWin;
  
  const t = {
      [Language.ENGLISH]: {
          victory: "Victory!",
          failed: "Negotiation Failed",
          victoryDesc: "You mastered the negotiation.",
          failedDesc: "The opportunity was lost.",
          analyzing: "Analyzing conversation...",
          newNegotiation: "Main Menu" 
      },
      [Language.INDONESIAN]: {
          victory: "Menang!",
          failed: "Negosiasi Gagal",
          victoryDesc: "Anda menguasai negosiasi.",
          failedDesc: "Peluang telah hilang.",
          analyzing: "Menganalisa percakapan...",
          newNegotiation: "Menu Utama"
      }
  };

  const text = t[language];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="bg-[#202c33] w-full max-w-3xl max-h-[90vh] rounded-xl flex flex-col shadow-2xl border border-[#2a3942]">
        
        {/* Header */}
        <div className={`p-6 border-b border-[#2a3942] flex items-center justify-between
          ${showSuccessStyle ? 'bg-[#005c4b]/20' : 'bg-red-900/20'} rounded-t-xl`}
        >
          <div className="flex items-center gap-3">
            {showSuccessStyle ? <Trophy className="text-yellow-400 w-8 h-8" /> : <AlertTriangle className="text-red-400 w-8 h-8" />}
            <div>
              <h2 className="text-2xl font-bold text-[#e9edef]">
                {customHeader ? customHeader.title : (isWin ? text.victory : text.failed)}
              </h2>
              <p className="text-[#8696a0] text-sm">
                {customHeader ? customHeader.subtitle : (isWin ? text.victoryDesc : text.failedDesc)}
              </p>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          <div className="prose prose-invert prose-sm max-w-none">
             {feedback ? (
               <ReactMarkdown 
                 remarkPlugins={[remarkGfm]}
                 components={{
                   table: ({node, ...props}) => (
                     <div className="overflow-x-auto my-4 border border-[#2a3942] rounded-lg">
                       <table className="w-full text-left border-collapse" {...props} />
                     </div>
                   ),
                   thead: ({node, ...props}) => <thead className="bg-[#111b21] text-[#00a884] uppercase text-xs font-bold" {...props} />,
                   tbody: ({node, ...props}) => <tbody className="divide-y divide-[#2a3942]" {...props} />,
                   tr: ({node, ...props}) => <tr className="hover:bg-[#202c33]/50 transition-colors" {...props} />,
                   th: ({node, ...props}) => <th className="px-4 py-3 font-semibold border-b border-[#2a3942]" {...props} />,
                   td: ({node, ...props}) => <td className="px-4 py-2 text-[#e9edef]" {...props} />,
                   h3: ({node, ...props}) => <h3 className="text-lg font-bold text-[#00a884] mt-6 mb-2" {...props} />,
                   strong: ({node, ...props}) => <strong className="text-white font-bold" {...props} />
                 }}
               >
                 {feedback}
               </ReactMarkdown>
             ) : (
               <div className="flex items-center justify-center h-32 space-x-2">
                 <div className="w-3 h-3 bg-[#00a884] rounded-full animate-bounce"></div>
                 <div className="w-3 h-3 bg-[#00a884] rounded-full animate-bounce delay-100"></div>
                 <div className="w-3 h-3 bg-[#00a884] rounded-full animate-bounce delay-200"></div>
                 <span className="text-[#8696a0]">{text.analyzing}</span>
               </div>
             )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-[#2a3942] flex justify-end">
          <button
            onClick={onRestart}
            className="bg-[#00a884] hover:bg-[#008f6f] text-white px-6 py-2 rounded-lg font-semibold transition-colors"
          >
            {text.newNegotiation}
          </button>
        </div>
      </div>
    </div>
  );
};

export default FeedbackModal;