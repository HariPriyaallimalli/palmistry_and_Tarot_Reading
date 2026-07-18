import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, HelpCircle, RefreshCw, Layers, Hand, Wand2 } from 'lucide-react';

const SPREADS = [
  { name: "Single Card Reading", desc: "Quick advice on a specific query", cards: 1 },
  { name: "Three Card Reading", desc: "Past, Present, and Future timeline", cards: 3 },
  { name: "Relationship Spread", desc: "A four-card dynamic interaction outline", cards: 4 },
  { name: "Career Spread", desc: "Identify work status, obstacles, and opportunities", cards: 4 },
  { name: "Life Path Spread", desc: "A five-card soul evolution guide", cards: 5 }
];

export const TarotDraw = () => {
  const location = useLocation();
  const navigate = useNavigate();

  // Extract palm credentials if redirected from Step 1
  const palmSessionId = location.state?.palm_session_id || sessionStorage.getItem('palm_session_id') || null;
  const handType = location.state?.hand_type || sessionStorage.getItem('hand_type') || 'scanned';
  const hasPalmData = !!palmSessionId;

  const [selectedSpread, setSelectedSpread] = useState(SPREADS[1]); // Default to 3-card
  const [drawing, setDrawing] = useState(false);
  const [cardsDrawn, setCardsDrawn] = useState([]);
  const [flippedCards, setFlippedCards] = useState({});
  const [synthesizing, setSynthesizing] = useState(false);
  const [generatingTarot, setGeneratingTarot] = useState(false);
  const [error, setError] = useState('');

  const handleSelectSpread = (spread) => {
    setSelectedSpread(spread);
    setCardsDrawn([]);
    setFlippedCards({});
    setError('');
  };

  const handleDraw = async () => {
    setDrawing(true);
    setError('');
    setFlippedCards({});
    try {
      const res = await api.post('/tarot/draw', {
        spread_name: selectedSpread.name,
        deck_id: "rider-waite"
      });
      setCardsDrawn(res.data.cards_drawn);
    } catch (err) {
      console.error("Tarot draw error:", err);
      setError("Failed to draw cards. Please try again.");
    }
    setDrawing(false);
  };

  const toggleFlip = (pos) => {
    setFlippedCards(prev => ({
      ...prev,
      [pos]: !prev[pos]
    }));
  };

  // Combined reading shortcut removed to enforce flow
  // We just navigate to tarot reading, passing palmSessionId

  // Tarot-only reading — no palm data required
  const handleTarotOnlyReading = async () => {
    if (cardsDrawn.length === 0) return;

    setGeneratingTarot(true);
    setError('');
    try {
      const res = await api.post('/tarot/generate-reading', {
        spread_name: selectedSpread.name,
        cards_drawn: cardsDrawn
      });

      navigate(`/readings/${res.data.id}`, {
        state: { palm_session_id: palmSessionId }
      });
    } catch (err) {
      console.error("Tarot reading error:", err);
      setError(err.response?.data?.detail || "Failed to generate tarot reading. Try again.");
    }
    setGeneratingTarot(false);
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-12 flex flex-col items-center">
      <div className="text-center max-w-xl mb-10">
        <h1 className="text-3xl font-black mb-2">
          {hasPalmData ? "Step 2: Tarot Card Draw" : "Tarot Card Reading"}
        </h1>
        <p className="text-cosmic-dust text-sm">
          {hasPalmData
            ? `Select your spread, draw your cards, and we'll synthesize them with your ${handType} palm scan for a complete consultation.`
            : "Select your spread and draw your cards. Receive a personalized tarot reading — or upload a palm image first for a combined consultation."
          }
        </p>

        {hasPalmData && (
          <div className="mt-3 inline-flex items-center gap-2 bg-cosmic-purple/20 border border-cosmic-purple/30 px-4 py-2 rounded-full text-sm text-cosmic-dust">
            <Hand className="w-4 h-4 text-cosmic-gold" />
            <span>Palm scan ready for synthesis later.</span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 w-full">
        {/* Layout list */}
        <div className="lg:col-span-1 flex flex-col gap-4">
          <h3 className="text-lg font-bold flex items-center gap-2 mb-2">
            <Layers className="w-5 h-5 text-cosmic-gold" />
            <span>Spreads</span>
          </h3>
          <div className="flex flex-col gap-3">
            {SPREADS.map((item) => (
              <div
                key={item.name}
                onClick={() => handleSelectSpread(item)}
                className={`p-4 rounded-xl cursor-pointer border text-left transition-all duration-200 ${
                  selectedSpread.name === item.name
                    ? 'bg-cosmic-purple/35 border-cosmic-gold text-white shadow-md'
                    : 'bg-cosmic-purple/10 border-cosmic-purple/30 text-cosmic-dust hover:bg-cosmic-purple/20'
                }`}
              >
                <h4 className="font-bold text-sm text-white">{item.name}</h4>
                <p className="text-xs text-cosmic-dust mt-1 leading-normal">{item.desc}</p>
                <span className="text-[10px] text-cosmic-gold mt-2 block font-semibold uppercase">{item.cards} Cards</span>
              </div>
            ))}
          </div>
        </div>

        {/* Shuffler/Drawer Deck Canvas */}
        <div className="lg:col-span-3 flex flex-col gap-8 items-center justify-center min-h-[450px]">
          {error && <p className="text-red-400 text-sm font-medium self-start">{error}</p>}

          {cardsDrawn.length === 0 ? (
            <div className="text-center flex flex-col items-center gap-8 py-16">
              {/* Back card stack visual */}
              <div className="relative w-40 h-64 cursor-pointer hover:-translate-y-2 transition-transform duration-300">
                <div className="absolute top-0 left-0 w-full h-full bg-cosmic-card border border-cosmic-purple/40 rounded-xl shadow-glass transform rotate-[-4deg]"></div>
                <div className="absolute top-1 left-1 w-full h-full bg-cosmic-card border border-cosmic-purple/40 rounded-xl shadow-glass transform rotate-[2deg]"></div>
                <div className="absolute top-2 left-2 w-full h-full bg-cosmic-card border border-cosmic-gold/40 rounded-xl shadow-glass flex items-center justify-center bg-gradient-to-br from-[#12072e] to-[#251059]">
                  <Sparkles className="w-10 h-10 text-cosmic-gold animate-pulse" />
                </div>
              </div>
              <button
                onClick={handleDraw}
                disabled={drawing}
                className="btn-gold px-8 py-3.5 text-base flex items-center gap-2"
              >
                {drawing ? (
                  <span className="w-5 h-5 border-2 border-cosmic-dark border-t-transparent rounded-full animate-spin"></span>
                ) : (
                  <>
                    <RefreshCw className="w-4 h-4" />
                    <span>Shuffle & Draw {selectedSpread.cards} Cards</span>
                  </>
                )}
              </button>
            </div>
          ) : (
            <div className="w-full flex flex-col items-center gap-8">
              {/* Drawn cards grid */}
              <div className="flex flex-wrap justify-center gap-6 w-full">
                {cardsDrawn.map((card) => {
                  const isFlipped = flippedCards[card.position];
                  return (
                    <div
                      key={card.position}
                      onClick={() => toggleFlip(card.position)}
                      className="w-40 h-64 relative cursor-pointer perspective"
                    >
                      <motion.div
                        className="w-full h-full absolute preserve-3d transition-transform duration-500"
                        animate={{ rotateY: isFlipped ? 180 : 0 }}
                      >
                        {/* Card Back */}
                        <div className="w-full h-full absolute backface-hidden bg-gradient-to-br from-[#12072e] to-[#251059] border-2 border-cosmic-purple/50 rounded-xl flex flex-col items-center justify-center p-4 shadow-glass">
                          <div className="w-full h-full border border-cosmic-purple/20 rounded-lg flex items-center justify-center">
                            <span className="text-cosmic-gold text-xs font-bold font-serif uppercase tracking-wider">
                              Card {card.position}
                            </span>
                          </div>
                        </div>

                        {/* Card Front */}
                        <div className="w-full h-full absolute backface-hidden bg-cosmic-dark border-2 border-cosmic-gold/50 rounded-xl flex flex-col justify-between p-3.5 shadow-glass rotate-y-180 bg-gradient-to-b from-[#1b0a3c] to-[#0a051b]">
                          <div className="border border-cosmic-gold/20 rounded-lg h-full flex flex-col justify-between p-2">
                            <span className="text-[10px] text-cosmic-dust font-bold uppercase tracking-wider">
                              Position {card.position}
                            </span>
                            <div className="text-center my-auto flex flex-col gap-2">
                              <Sparkles className="w-5 h-5 text-cosmic-gold mx-auto" />
                              <h4 className="font-bold text-white text-sm font-serif leading-tight">{card.name}</h4>
                            </div>
                            <span className="text-[9px] text-cosmic-dust uppercase text-center font-bold tracking-wider">
                              {card.is_upright ? "Upright" : "Reversed"}
                            </span>
                          </div>
                        </div>
                      </motion.div>
                    </div>
                  );
                })}
              </div>

              {/* Action buttons */}
              <div className="flex flex-col gap-3 max-w-sm w-full">
                <button
                  onClick={() => { setCardsDrawn([]); setFlippedCards({}); }}
                  className="btn-secondary w-full py-3 text-sm"
                >
                  Draw Again
                </button>

                {/* Tarot-only reading (always available) */}
                <button
                  onClick={handleTarotOnlyReading}
                  disabled={generatingTarot || synthesizing}
                  className="btn-primary w-full py-3 text-sm flex items-center justify-center gap-2"
                >
                  {generatingTarot ? (
                    <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                  ) : (
                    <>
                      <Wand2 className="w-4 h-4" />
                      <span>Generate Tarot Reading</span>
                    </>
                  )}
                </button>

              </div>

              {!hasPalmData && (
                <p className="text-xs text-cosmic-dust/60 text-center max-w-xs">
                  Want a deeper reading? Upload your palm image first via Palm Reading for a combined consultation.
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
