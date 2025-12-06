import React from 'react';
import { X, ShieldCheck, BookOpen } from 'lucide-react';
import { Language } from '../types';

interface RulesModalProps {
  isOpen: boolean;
  language: Language;
  onClose: () => void;
}

const RulesModal: React.FC<RulesModalProps> = ({ isOpen, language, onClose }) => {
  if (!isOpen) return null;

  const t = {
    [Language.ENGLISH]: {
      title: "Game Rules",
      mode1: "Mode 1: Master Sales",
      mode1Obj: "Objective: Resist the sales pitch!",
      mode1Rules: [
        "The AI (Master Sales) will try to sell you a product.",
        "Duration: 15 Minutes maximum.",
        "You LOSE if you agree to buy (click 'BUY PRODUCT').",
        "You WIN if the time runs out and you haven't bought the product."
      ],
      mode2: "Mode 2: Simulation",
      mode2Obj: "Objective: Close the deal!",
      mode2Rules: [
        "You must sell a product to the AI (Prospect).",
        "Duration: 15 Minutes maximum.",
        "You WIN if the AI accepts your offer (Button turns GREEN).",
        "You LOSE if you give up or time runs out."
      ],
      tips: "Pro Tips: Use empathy, handle objections smartly, and don't be too pushy.",
      close: "Understood"
    },
    [Language.INDONESIAN]: {
      title: "Aturan Permainan",
      mode1: "Mode 1: Master Sales",
      mode1Obj: "Tujuan: Tahan godaan sales!",
      mode1Rules: [
        "AI (Master Sales) akan mencoba menjual produk kepada Anda.",
        "Durasi: Maksimal 15 Menit.",
        "Anda KALAH jika Anda setuju membeli (Klik tombol 'BELI PRODUK').",
        "Anda MENANG jika waktu habis dan Anda tidak membeli."
      ],
      mode2: "Mode 2: Simulasi",
      mode2Obj: "Tujuan: Lakukan Closing penjualan!",
      mode2Rules: [
        "Anda harus menjual produk kepada AI (Prospek).",
        "Durasi: Maksimal 15 Menit.",
        "Anda MENANG jika AI menerima tawaran Anda (Tombol berubah HIJAU).",
        "Anda KALAH jika menyerah atau waktu habis."
      ],
      tips: "Tips Pro: Gunakan empati, tangani penolakan dengan cerdas, dan jangan memaksa.",
      close: "Mengerti"
    }
  };

  const text = t[language];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="bg-[#202c33] w-full max-w-lg rounded-xl flex flex-col shadow-2xl border border-[#2a3942] animate-in fade-in zoom-in duration-200">
        
        {/* Header */}
        <div className="p-4 border-b border-[#2a3942] flex items-center justify-between bg-[#111b21] rounded-t-xl">
          <div className="flex items-center gap-2 text-[#00a884]">
            <BookOpen className="w-6 h-6" />
            <h2 className="text-xl font-bold text-[#e9edef]">{text.title}</h2>
          </div>
          <button onClick={onClose} className="text-[#8696a0] hover:text-[#e9edef]">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6 overflow-y-auto max-h-[70vh]">
          {/* Mode 1 */}
          <div className="bg-[#111b21] p-4 rounded-lg border border-[#2a3942]">
            <h3 className="text-[#00a884] font-bold text-lg mb-1">{text.mode1}</h3>
            <p className="text-[#e9edef] text-sm font-semibold mb-3">{text.mode1Obj}</p>
            <ul className="space-y-2">
              {text.mode1Rules.map((rule, idx) => (
                <li key={idx} className="text-[#8696a0] text-sm flex items-start gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#8696a0] mt-1.5 shrink-0" />
                  {rule}
                </li>
              ))}
            </ul>
          </div>

          {/* Mode 2 */}
          <div className="bg-[#111b21] p-4 rounded-lg border border-[#2a3942]">
            <h3 className="text-[#00a884] font-bold text-lg mb-1">{text.mode2}</h3>
            <p className="text-[#e9edef] text-sm font-semibold mb-3">{text.mode2Obj}</p>
            <ul className="space-y-2">
              {text.mode2Rules.map((rule, idx) => (
                <li key={idx} className="text-[#8696a0] text-sm flex items-start gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#8696a0] mt-1.5 shrink-0" />
                  {rule}
                </li>
              ))}
            </ul>
          </div>

           <div className="flex items-center gap-2 bg-[#00a884]/10 p-3 rounded-lg border border-[#00a884]/20">
             <ShieldCheck className="w-5 h-5 text-[#00a884] shrink-0" />
             <p className="text-xs text-[#e9edef] italic">{text.tips}</p>
           </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-[#2a3942] flex justify-end">
          <button
            onClick={onClose}
            className="w-full bg-[#00a884] hover:bg-[#008f6f] text-white py-2 rounded-lg font-bold transition-colors shadow-lg"
          >
            {text.close}
          </button>
        </div>
      </div>
    </div>
  );
};

export default RulesModal;