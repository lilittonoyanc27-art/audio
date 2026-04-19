import React, { useState, useEffect, useRef } from 'react';
import { 
  Mic, 
  Volume2, 
  RotateCcw, 
  CheckCircle2, 
  XCircle, 
  Sparkles, 
  VolumeX,
  Play,
  Ear,
  Info,
  ChevronRight,
  ShieldCheck,
  Type
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';

// --- Data ---

interface PronunciationItem {
  word: string;
  translation: string;
  transliteration: string;
  phoneticDescription: string;
}

const PRONUNCIATION_DATA: Record<string, { title: string; items: PronunciationItem[]; description: string }> = {
  R: {
    title: "R / RR",
    description: "Իսպաներենում 'R'-ը կարող է լինել թույլ կամ ուժեղ (թրթռացող): 'RR'-ը միշտ ուժեղ է:",
    items: [
      { word: "Perro", translation: "Շուն", transliteration: "Պեռռո", phoneticDescription: "Ուժեղ RR" },
      { word: "Pero", translation: "Բայց", transliteration: "Պերո", phoneticDescription: "Թույլ R" },
      { word: "Rojo", translation: "Կարմիր", transliteration: "Ռռոխո", phoneticDescription: "Բառասկզբում R-ն միշտ ուժեղ է" },
      { word: "Armenia", translation: "Հայաստան", transliteration: "Արմենիա", phoneticDescription: "Միջին R" }
    ]
  },
  LL: {
    title: "LL",
    description: "Իսպաներենում 'LL'-ը կարդացվում է որպես 'Յ' կամ 'Ջ' (կախված տարածաշրջանից):",
    items: [
      { word: "Llave", translation: "Բանալի", transliteration: "Յավե / Ջավե", phoneticDescription: "Սկզբնական LL" },
      { word: "Pollo", translation: "Հավ", transliteration: "Պոյո", phoneticDescription: "Միջնակա LL" },
      { word: "Calle", translation: "Փողոց", transliteration: "Կայե", phoneticDescription: "Միջնակա LL" },
      { word: "Lluvia", translation: "Անձրև", transliteration: "Յուվիա", phoneticDescription: "Սկզբնական LL" }
    ]
  },
  C: {
    title: "C",
    description: "E-ից և I-ից առաջ 'C'-ն կարդացվում է 'Ս': Մնացած դեպքերում՝ 'Կ':",
    items: [
      { word: "Casa", translation: "Տուն", transliteration: "Կասա", phoneticDescription: "C + A = Կ" },
      { word: "Cielo", translation: "Երկինք", transliteration: "Սիելո", phoneticDescription: "C + I = Ս" },
      { word: "Coche", translation: "Մեքենա", transliteration: "Կոչե", phoneticDescription: "C + O = Կ" },
      { word: "Cerca", translation: "Մոտիկ", transliteration: "Սերկա", phoneticDescription: "C + E = Ս" }
    ]
  },
  G: {
    title: "G",
    description: "E-ից և I-ից առաջ 'G'-ն կարդացվում է որպես խորը 'Խ': Մնացած դեպքերում՝ 'Գ':",
    items: [
      { word: "Gato", translation: "Կատու", transliteration: "Գատո", phoneticDescription: "G + A = Գ" },
      { word: "Gente", translation: "Մարդիկ", transliteration: "Խենտե", phoneticDescription: "G + E = Խ" },
      { word: "Gorra", translation: "Գլխարկ", transliteration: "Գոռռա", phoneticDescription: "G + O = Գ" },
      { word: "Gigante", translation: "Հսկա", transliteration: "Խիգանտե", phoneticDescription: "G + I = Խ" }
    ]
  }
};

// --- Main Component ---

export default function SpanishPronunciationPro() {
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [selectedItem, setSelectedItem] = useState<PronunciationItem | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recognitionResult, setRecognitionResult] = useState<string | null>(null);
  const [isMatch, setIsMatch] = useState<boolean | null>(null);
  const [isTtsPlaying, setIsTtsPlaying] = useState(false);

  // Speech Recognition Setup
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.lang = 'es-ES';
      recognitionRef.current.interimResults = false;
      recognitionRef.current.maxAlternatives = 1;

      recognitionRef.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript.toLowerCase().trim();
        setRecognitionResult(transcript);
        
        if (selectedItem) {
          const target = selectedItem.word.toLowerCase().trim();
          // Improved match logic: exact match or contains
          if (transcript === target || transcript.includes(target) || target.includes(transcript)) {
            setIsMatch(true);
            confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
            
            // Auto transition logic
            setTimeout(() => {
              handleNext();
            }, 2500);
          } else {
            setIsMatch(false);
          }
        }
        setIsRecording(false);
      };

      recognitionRef.current.onerror = (event: any) => {
        console.error('Speech recognition error', event.error);
        setIsRecording(false);
      };

      recognitionRef.current.onend = () => {
        setIsRecording(false);
      };
    }
  }, [selectedItem, activeCategory]);

  const handleNext = () => {
    if (!activeCategory || !selectedItem) return;
    
    const items = PRONUNCIATION_DATA[activeCategory].items;
    const currentIdx = items.findIndex(item => item.word === selectedItem.word);
    
    if (currentIdx !== -1 && currentIdx + 1 < items.length) {
      setSelectedItem(items[currentIdx + 1]);
      setRecognitionResult(null);
      setIsMatch(null);
    } else {
      // End of category
      setSelectedItem(null);
      setRecognitionResult(null);
      setIsMatch(null);
      confetti({ particleCount: 200, spread: 90 });
    }
  };

  const handleSpeak = () => {
    if (!recognitionRef.current) {
      alert("Ձեր բրաուզերը չի աջակցում ձայնի ճանաչումը:");
      return;
    }
    setRecognitionResult(null);
    setIsMatch(null);
    setIsRecording(true);
    recognitionRef.current.start();
  };

  const handleListen = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'es-ES';
      utterance.rate = 0.9;
      
      utterance.onstart = () => setIsTtsPlaying(true);
      utterance.onend = () => setIsTtsPlaying(false);
      
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans p-4 md:p-8 selection:bg-sky-500/30">
      <div className="max-w-4xl mx-auto space-y-12 py-8">
        
        {/* Header */}
        <header className="text-center space-y-4">
          <motion.div 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="inline-flex items-center gap-2 px-4 py-2 bg-sky-500/10 border border-sky-500/20 rounded-full text-sky-400 text-[10px] font-black uppercase tracking-[0.3em] mb-4"
          >
            <ShieldCheck size={14} />
            Pronunciation Accuracy Tool
          </motion.div>
          <h1 className="text-5xl md:text-7xl font-black italic uppercase tracking-tighter leading-none">
            Իսպաներեն <span className="text-sky-500">Արտասանություն</span>
          </h1>
          <p className="text-slate-500 font-bold uppercase tracking-[0.4em] text-xs">Լսիր, կրկնիր և ստուգիր քեզ</p>
        </header>

        {/* Categories Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Object.keys(PRONUNCIATION_DATA).map((key) => (
            <button
              key={key}
              onClick={() => {
                setActiveCategory(key);
                setSelectedItem(null);
                setRecognitionResult(null);
                setIsMatch(null);
              }}
              className={`p-6 rounded-3xl border-2 transition-all flex flex-col items-center gap-2 ${
                activeCategory === key 
                ? 'bg-sky-600 border-sky-400 shadow-lg shadow-sky-600/20 scale-105' 
                : 'bg-slate-900 border-slate-800 hover:border-slate-700'
              }`}
            >
              <Type size={24} className={activeCategory === key ? 'text-white' : 'text-sky-500'} />
              <span className="text-2xl font-black uppercase italic tracking-tighter">{PRONUNCIATION_DATA[key].title}</span>
            </button>
          ))}
        </div>

        {/* Content Area */}
        <AnimatePresence mode="wait">
          {activeCategory && (
            <motion.div
              key={activeCategory}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              {/* Category Info */}
              <div className="bg-slate-900/80 p-6 rounded-3xl border border-slate-800 backdrop-blur-xl flex gap-4 items-start">
                <Info size={24} className="text-sky-500 shrink-0 mt-1" />
                <p className="text-slate-300 font-medium italic">{PRONUNCIATION_DATA[activeCategory].description}</p>
              </div>

              {/* Word List */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {PRONUNCIATION_DATA[activeCategory].items.map((item) => (
                  <button
                    key={item.word}
                    onClick={() => {
                      setSelectedItem(item);
                      setRecognitionResult(null);
                      setIsMatch(null);
                    }}
                    className={`p-6 rounded-3xl border-2 transition-all text-left flex items-center justify-between group ${
                      selectedItem?.word === item.word
                      ? 'bg-sky-500/10 border-sky-500/50'
                      : 'bg-slate-900/50 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div>
                      <h3 className="text-2xl font-black italic uppercase tracking-tighter">{item.word}</h3>
                      <p className="font-bold text-slate-500 text-sm uppercase italic">{item.translation}</p>
                    </div>
                    <div className="flex items-center gap-2">
                       <span className="text-[10px] font-black text-slate-600 group-hover:text-sky-500 transition-colors uppercase tracking-widest">{item.transliteration}</span>
                       <ChevronRight size={18} className="text-slate-700 group-hover:text-white transition-all group-hover:translate-x-1" />
                    </div>
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Interaction Panel */}
        <AnimatePresence>
          {selectedItem && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="fixed inset-x-4 bottom-8 md:relative md:inset-0"
            >
              <div className="max-w-2xl mx-auto bg-slate-900 border-2 border-slate-800 rounded-[3rem] p-8 md:p-12 shadow-2xl relative overflow-hidden backdrop-blur-2xl">
                <div className="absolute top-0 right-0 p-4">
                  <button onClick={() => setSelectedItem(null)} className="text-slate-600 hover:text-white transition-colors">
                    <VolumeX size={20} />
                  </button>
                </div>

                <div className="text-center space-y-8">
                  <div className="space-y-4">
                    <h2 className="text-6xl md:text-8xl font-black italic uppercase tracking-tighter text-sky-500">
                      {selectedItem.word}
                    </h2>
                    <div className="flex flex-col items-center gap-1">
                      <span className="px-3 py-1 bg-slate-800 rounded-full text-[10px] font-black uppercase tracking-widest text-slate-400 border border-slate-700">
                        {selectedItem.phoneticDescription}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col md:flex-row items-center justify-center gap-6">
                    {/* Listen Button */}
                    <button
                      onClick={() => handleListen(selectedItem.word)}
                      className={`group flex items-center gap-4 px-10 py-6 rounded-3xl border-2 transition-all hover:scale-105 active:scale-95 ${
                        isTtsPlaying ? 'bg-sky-500 border-sky-400' : 'bg-slate-950 border-slate-800 hover:border-sky-500'
                      }`}
                    >
                      <Ear size={28} className={isTtsPlaying ? 'text-white' : 'text-sky-500'} />
                      <div className="text-left">
                        <span className="block text-[10px] font-black uppercase text-slate-500 group-hover:text-sky-300">Լսիր</span>
                        <span className="text-lg font-black italic uppercase italic">Listen</span>
                      </div>
                    </button>

                    {/* Record Button */}
                    <button
                      onClick={handleSpeak}
                      disabled={isRecording}
                      className={`group flex items-center gap-4 px-10 py-6 rounded-3xl border-2 transition-all hover:scale-105 active:scale-95 ${
                        isRecording ? 'bg-rose-600 border-rose-500 animate-pulse' : 'bg-slate-950 border-slate-800 hover:border-rose-500'
                      }`}
                    >
                      <Mic size={28} className={isRecording ? 'text-white' : 'text-rose-500'} />
                      <div className="text-left">
                        <span className="block text-[10px] font-black uppercase text-slate-500 group-hover:text-rose-300">Ասա</span>
                        <span className="text-lg font-black italic uppercase italic">{isRecording ? 'Recording...' : 'Speak'}</span>
                      </div>
                    </button>
                  </div>

                  {/* Result Area */}
                  <AnimatePresence>
                    {(recognitionResult || isMatch !== null) && (
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="p-6 bg-slate-950/50 rounded-3xl border border-slate-800 space-y-4"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3">
                            {isMatch === true && <CheckCircle2 className="text-emerald-500" size={32} />}
                            {isMatch === false && <XCircle className="text-rose-500" size={32} />}
                            <span className={`text-2xl font-black uppercase italic tracking-tighter ${
                              isMatch === true ? 'text-emerald-500' : isMatch === false ? 'text-rose-500' : 'text-slate-400'
                            }`}>
                              {isMatch === true ? "Ճիշտ է!" : isMatch === false ? "Փորձեք նորից" : "Ճանաչում..."}
                            </span>
                          </div>
                          
                          <button 
                            onClick={handleNext}
                            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-all flex items-center gap-2"
                          >
                            <span className="text-[10px] font-black uppercase tracking-widest px-2">Հաջորդը</span>
                            <ChevronRight size={18} />
                          </button>
                        </div>
                        {recognitionResult && (
                          <div className="space-y-1 text-left">
                            <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Դու ասացիր՝</span>
                            <p className="text-xl font-bold text-slate-300 italic">"{recognitionResult}"</p>
                          </div>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Footer Info */}
        {!selectedItem && (
          <div className="flex items-center justify-center gap-3 text-slate-500 italic text-[10px] font-black uppercase tracking-widest opacity-60 text-center max-w-sm mx-auto">
            <Sparkles size={14} className="text-sky-500 shrink-0" />
            Օգտագործեք 'Listen' կոճակը `արտասանությունը լսելու համար, և 'Speak' կոճակը` ձեր ձայնը ստուգելու համար:
          </div>
        )}

      </div>
    </div>
  );
}
