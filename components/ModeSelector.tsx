import React, { useState } from 'react';
import { AppMode, Difficulty, Language } from '../types';
import { BrainCircuit, Users, Target, HelpCircle } from 'lucide-react';
import RulesModal from './RulesModal';

interface ModeSelectorProps {
  onSelect: (mode: AppMode, difficulty: Difficulty, language: Language) => void;
}

const ModeSelector: React.FC<ModeSelectorProps> = ({ onSelect }) => {
  const [selectedMode, setSelectedMode] = React.useState<AppMode>(AppMode.MASTER_SALES);
  const [difficulty, setDifficulty] = React.useState<Difficulty>(Difficulty.MEDIUM);
  const [language, setLanguage] = React.useState<Language>(Language.INDONESIAN);
  const [showRules, setShowRules] = useState(false);

  const t = {
    [Language.ENGLISH]: {
      title: "The Negosiator",
      subtitle: "Master the art of sales psychology in 15 minutes.",
      selectLanguage: "Select Language",
      selectMode: "Select Mode",
      mode1Title: "Mode 1: Master Sales",
      mode1Desc: "Bot sells to You. Resist or Buy.",
      mode2Title: "Mode 2: Simulation",
      mode2Desc: "You sell to Bot. Convince it to buy.",
      selectDiff: "Difficulty Level",
      diffEasy: "EASY",
      diffMed: "MEDIUM",
      diffHard: "HARD",
      diffEasyDesc: "Basic sales tactics. Good for beginners.",
      diffMedDesc: "Standard resistance. Requires solid arguments.",
      diffHardDesc: "Neuromarketing Expert. High pressure.",
      startBtn: "START NEGOTIATION",
      credit: "Application created by : Mentorlisthio",
      rulesBtn: "How to Play"
    },
    [Language.INDONESIAN]: {
      title: "The Negosiator",
      subtitle: "Kuasai psikologi penjualan dalam 15 menit.",
      selectLanguage: "Pilih Bahasa",
      selectMode: "Pilih Mode",
      mode1Title: "Mode 1: Master Sales",
      mode1Desc: "Bot menjual ke Anda. Tahan atau Beli.",
      mode2Title: "Mode 2: Simulasi",
      mode2Desc: "Anda menjual ke Bot. Yakinkan untuk membeli.",
      selectDiff: "Tingkat Kesulitan",
      diffEasy: "MUDAH",
      diffMed: "SEDANG",
      diffHard: "SULIT",
      diffEasyDesc: "Taktik dasar. Bagus untuk pemula.",
      diffMedDesc: "Resistensi standar. Butuh argumen kuat.",
      diffHardDesc: "Ahli Neuromarketing. Tekanan tinggi.",
      startBtn: "MULAI NEGOSIASI",
      credit: "Aplikasi dibuat oleh : Mentorlisthio",
      rulesBtn: "Aturan Main"
    }
  };

  const text = t[language];

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-[#111b21] p-4 text-[#e9edef]">
      <div className="w-full max-w-md bg-[#202c33] rounded-xl shadow-lg p-6 border border-[#2a3942]">
        
        {/* Language Switcher */}
        <div className="flex justify-between items-center mb-4">
             <button 
                onClick={() => setShowRules(true)}
                className="flex items-center gap-1 text-xs font-bold text-[#00a884] hover:text-[#008f6f] transition-colors"
             >
                <HelpCircle className="w-4 h-4" />
                {text.rulesBtn}
             </button>

            <div className="flex bg-[#111b21] rounded-lg p-1">
                <button 
                    onClick={() => setLanguage(Language.ENGLISH)}
                    className={`px-3 py-1 rounded-md text-xs font-bold transition-colors ${language === Language.ENGLISH ? 'bg-[#00a884] text-white' : 'text-[#8696a0]'}`}
                >
                    EN
                </button>
                <button 
                    onClick={() => setLanguage(Language.INDONESIAN)}
                    className={`px-3 py-1 rounded-md text-xs font-bold transition-colors ${language === Language.INDONESIAN ? 'bg-[#00a884] text-white' : 'text-[#8696a0]'}`}
                >
                    ID
                </button>
            </div>
        </div>

        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-[#00a884] mb-2 flex items-center justify-center gap-2">
            <BrainCircuit className="w-8 h-8" />
            {text.title}
          </h1>
          <p className="text-[#8696a0] text-sm">
            {text.subtitle}
          </p>
        </div>

        {/* Mode Selection */}
        <div className="mb-6">
          <label className="text-sm font-semibold text-[#8696a0] uppercase mb-3 block">{text.selectMode}</label>
          <div className="grid grid-cols-1 gap-3">
            <button
              onClick={() => setSelectedMode(AppMode.MASTER_SALES)}
              className={`p-4 rounded-lg border-2 text-left transition-all flex items-center gap-3
                ${selectedMode === AppMode.MASTER_SALES 
                  ? 'border-[#00a884] bg-[#0b141a]' 
                  : 'border-[#2a3942] hover:bg-[#2a3942]'}`}
            >
              <Target className="w-6 h-6 text-[#00a884]" />
              <div>
                <div className="font-bold text-base">{text.mode1Title}</div>
                <div className="text-xs text-[#8696a0]">{text.mode1Desc}</div>
              </div>
            </button>

            <button
              onClick={() => setSelectedMode(AppMode.SIMULATION)}
              className={`p-4 rounded-lg border-2 text-left transition-all flex items-center gap-3
                ${selectedMode === AppMode.SIMULATION 
                  ? 'border-[#00a884] bg-[#0b141a]' 
                  : 'border-[#2a3942] hover:bg-[#2a3942]'}`}
            >
              <Users className="w-6 h-6 text-[#00a884]" />
              <div>
                <div className="font-bold text-base">{text.mode2Title}</div>
                <div className="text-xs text-[#8696a0]">{text.mode2Desc}</div>
              </div>
            </button>
          </div>
        </div>

        {/* Difficulty Selection */}
        <div className="mb-8">
          <label className="text-sm font-semibold text-[#8696a0] uppercase mb-3 block">{text.selectDiff}</label>
          <div className="flex gap-2 bg-[#111b21] p-1 rounded-lg">
            {(Object.keys(Difficulty) as Array<keyof typeof Difficulty>).map((level) => (
              <button
                key={level}
                onClick={() => setDifficulty(Difficulty[level])}
                className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors
                  ${difficulty === Difficulty[level] 
                    ? 'bg-[#00a884] text-white shadow' 
                    : 'text-[#8696a0] hover:text-[#e9edef]'}`}
              >
                {level === Difficulty.EASY ? text.diffEasy : level === Difficulty.MEDIUM ? text.diffMed : text.diffHard}
              </button>
            ))}
          </div>
          <p className="text-xs text-[#8696a0] mt-2 text-center">
            {difficulty === Difficulty.EASY && text.diffEasyDesc}
            {difficulty === Difficulty.MEDIUM && text.diffMedDesc}
            {difficulty === Difficulty.HARD && text.diffHardDesc}
          </p>
        </div>

        <button
          onClick={() => onSelect(selectedMode, difficulty, language)}
          className="w-full bg-[#00a884] hover:bg-[#008f6f] text-white font-bold py-3 rounded-full transition-all transform active:scale-95 shadow-lg"
        >
          {text.startBtn}
        </button>

        <div className="mt-8 text-center">
          <p className="text-[10px] text-[#8696a0] font-mono opacity-60">
            {text.credit}
          </p>
        </div>
      </div>
      
      <RulesModal isOpen={showRules} language={language} onClose={() => setShowRules(false)} />
    </div>
  );
};

export default ModeSelector;