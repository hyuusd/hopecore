import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Volume2, VolumeX, RefreshCw, Camera, Moon, Sun, Sunrise, Share2, Info, X } from 'lucide-react';
import { toPng } from 'html-to-image';

const QUOTES = [
  "LET WHOEVER THINK WHATEVER",
  "BE THE LIGHT YOU SEEK",
  "EVERYTHING YOU NEED IS WITHIN YOU",
  "THE SUN WILL RISE AGAIN",
  "CHOOSE KINDNESS",
  "YOU ARE ENOUGH",
  "STAY SOFT",
  "BREATHE",
  "THE UNIVERSE IS ON YOUR SIDE",
  "KINDNESS IS A SUPERPOWER",
  "YOUR POTENTIAL IS LIMITLESS",
  "FIND PEACE IN THE CHAOS",
  "STAY CURIOUS",
  "TRUST THE PROCESS",
  "GROW AT YOUR OWN PACE",
  "YOU ARE PART OF THE MAGIC",
  "DO NOT LET THE WORLD HARDEN YOU",
  "THE BEST IS YET TO COME",
  "SMALL STEPS ARE STILL STEPS",
  "YOU ARE THE AUTHOR OF YOUR STORY",
  "MAKE PEACE WITH YOUR PAST",
  "GIVE YOURSELF PERMISSION TO REST",
  "LOVE IS THE ANSWER",
  "YOU ARE A MIRACLE",
  "RADIATE POSITIVITY",
  "EMBRACE THE UNKNOWN",
  "BE HERE NOW",
  "YOUR STORY MATTERS",
  "SHINE FROM WITHIN"
];

const BACKGROUNDS = [
  "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&q=80&w=2000",
  "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&q=80&w=2000",
  "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&q=80&w=2000",
  "https://images.unsplash.com/photo-1534067783941-51c9c23ecefd?auto=format&fit=crop&q=80&w=2000",
  "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&q=80&w=2000",
  "https://images.unsplash.com/photo-1518173946687-a4c8892bbd9f?auto=format&fit=crop&q=80&w=2000"
];

const THEMES = {
  midnight: {
    name: 'Midnight',
    icon: <Moon size={16} />,
    overlay: 'bg-blue-900/20 mix-blend-multiply',
    text: 'text-blue-50',
    filter: 'brightness(0.7) contrast(1.1) saturate(0.8)'
  },
  dawn: {
    name: 'Dawn',
    icon: <Sunrise size={16} />,
    overlay: 'bg-orange-200/20 mix-blend-soft-light',
    text: 'text-orange-50',
    filter: 'brightness(0.9) contrast(0.9) saturate(1.2)'
  },
  golden: {
    name: 'Golden',
    icon: <Sun size={16} />,
    overlay: 'bg-yellow-500/10 mix-blend-overlay',
    text: 'text-yellow-50',
    filter: 'sepia(0.2) brightness(1) saturate(1.5)'
  }
};

function App() {
  const [quoteIndex, setQuoteIndex] = useState(0);
  const [bgIndex, setBgIndex] = useState(0);
  const [isMuted, setIsMuted] = useState(true);
  const [volume, setVolume] = useState(0.5);
  const [theme, setTheme] = useState('midnight');
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [isCapturing, setIsCapturing] = useState(false);
  const [showCredits, setShowCredits] = useState(false);
  
  const audioRef = useRef(null);
  const captureRef = useRef(null);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
      if (isMuted) {
        audioRef.current.pause();
      } else {
        audioRef.current.play().catch(e => console.log("Audio play blocked", e));
      }
    }
  }, [isMuted, volume]);

  const nextQuote = useCallback(() => {
    setQuoteIndex((prev) => (prev + 1) % QUOTES.length);
    setBgIndex((prev) => (prev + 1) % BACKGROUNDS.length);
  }, []);

  useEffect(() => {
    const interval = setInterval(nextQuote, 15000);
    return () => clearInterval(interval);
  }, [nextQuote]);

  useEffect(() => {
    const handleMouseMove = (e) => {
      setMousePos({
        x: (e.clientX / window.innerWidth - 0.5) * 20,
        y: (e.clientY / window.innerHeight - 0.5) * 20,
      });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const takeScreenshot = async () => {
    if (captureRef.current === null) return;
    setIsCapturing(true);
    
    // Brief delay to ensure UI updates if needed
    setTimeout(async () => {
      try {
        const dataUrl = await toPng(captureRef.current, { 
          cacheBust: true,
          includeQueryParams: true,
        });
        const link = document.createElement('a');
        link.download = `hopecore-${Date.now()}.png`;
        link.href = dataUrl;
        link.click();
      } catch (err) {
        console.error('Screenshot failed', err);
      } finally {
        setIsCapturing(false);
      }
    }, 200);
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden flex items-center justify-center bg-black">
      {/* Capture Area */}
      <div ref={captureRef} className="absolute inset-0 flex items-center justify-center">
        {/* Audio Element */}
        <audio ref={audioRef} loop src="/hopecore-bg.mp3" />

        {/* Background Images with Crossfade */}
        <AnimatePresence mode="wait">
          <motion.div
            key={BACKGROUNDS[bgIndex]}
            initial={{ opacity: 0, scale: 1.1 }}
            animate={{ 
              opacity: 1, 
              scale: 1,
              x: -mousePos.x * 0.5,
              y: -mousePos.y * 0.5
            }}
            exit={{ opacity: 0 }}
            transition={{ duration: 3, ease: "easeInOut" }}
            className="absolute inset-0 z-0"
            style={{ filter: THEMES[theme].filter }}
          >
            <div 
              className="w-full h-full bg-cover bg-center animate-slow-zoom"
              style={{ backgroundImage: `url(${BACKGROUNDS[bgIndex]})` }}
            />
          </motion.div>
        </AnimatePresence>

        {/* Overlays */}
        <div className={`fixed inset-0 pointer-events-none z-5 transition-colors duration-1000 ${THEMES[theme].overlay}`} />
        <div className="light-leak z-10" />
        <div className="soft-blur z-10" />
        <div className="scanlines z-20" />
        <div className="grain z-20" />
        <div className="vignette z-30" />

        {/* Content */}
        <div className="relative z-40 flex flex-col items-center justify-center text-center px-4 max-w-5xl min-h-[40vh] gap-12">
          <AnimatePresence mode="wait">
            <motion.h1
              key={QUOTES[quoteIndex]}
              initial={{ opacity: 0, y: 20, filter: 'blur(10px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -20, filter: 'blur(10px)' }}
              transition={{ duration: 2, ease: "easeOut" }}
              className={`hopecore-text select-none transition-colors duration-1000 ${THEMES[theme].text}`}
              style={{
                transform: `translate(${mousePos.x}px, ${mousePos.y}px)`
              }}
            >
              {QUOTES[quoteIndex]}
            </motion.h1>
          </AnimatePresence>

          {/* New Thought Button inside the flex container */}
          {!isCapturing && (
            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1, duration: 2 }}
              onClick={nextQuote}
              className="minimal-button flex items-center gap-2 group"
            >
              <RefreshCw className="w-3 h-3 group-hover:rotate-180 transition-transform duration-700" />
              new thought
            </motion.button>
          )}
        </div>
      </div>

      {/* UI Controls - Hidden during capture */}
      {!isCapturing && (
        <>
          {/* Theme Toggles */}
          <div className="absolute top-8 right-8 z-50 flex gap-4">
            <button
              onClick={() => setShowCredits(true)}
              className="p-2 rounded-full text-white/20 hover:text-white/50 transition-all duration-500"
              title="Credits"
            >
              <Info size={18} />
            </button>
            {Object.entries(THEMES).map(([key, t]) => (
              <button
                key={key}
                onClick={() => setTheme(key)}
                className={`p-2 rounded-full transition-all duration-500 ${theme === key ? 'text-white bg-white/10' : 'text-white/20 hover:text-white/50'}`}
                title={t.name}
              >
                {t.icon}
              </button>
            ))}
          </div>

          {/* Left Controls: Screenshot */}
          <div className="absolute bottom-8 left-8 z-50 flex items-center gap-8">
            <button
              onClick={takeScreenshot}
              className="p-3 text-white/30 hover:text-white transition-colors duration-500 flex items-center gap-2"
              title="Save Moment"
            >
              <Camera size={18} />
              <span className="text-[10px] tracking-[0.2em] uppercase hidden md:inline">capture</span>
            </button>
            <span className="text-[10px] tracking-[0.3em] uppercase text-white/20 select-none hidden lg:inline">
              hopecore / stay soft
            </span>
          </div>

          {/* Right Controls: Audio + Volume Slider */}
          <div className="absolute bottom-8 right-8 z-50 flex items-end gap-2 group/audio">
            {/* Volume Slider Container */}
            <div className="flex flex-col items-center gap-4 pb-4 opacity-0 group-hover/audio:opacity-100 transition-opacity duration-500 pointer-events-none group-hover/audio:pointer-events-auto">
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={volume}
                onChange={(e) => setVolume(parseFloat(e.target.value))}
                className="accent-white w-24 -rotate-90 cursor-pointer"
                style={{ marginBottom: '40px' }}
              />
            </div>
            
            <button
              onClick={() => setIsMuted(!isMuted)}
              className="p-3 text-white/30 hover:text-white transition-colors duration-500"
            >
              {isMuted || volume === 0 ? <VolumeX size={18} /> : <Volume2 size={18} />}
            </button>
          </div>
          {/* Credits Modal */}
          <AnimatePresence>
            {showCredits && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-xl p-6"
                onClick={() => setShowCredits(false)}
              >
                <motion.div
                  initial={{ scale: 0.9, y: 20 }}
                  animate={{ scale: 1, y: 0 }}
                  exit={{ scale: 0.9, y: 20 }}
                  className="relative w-full max-w-md bg-white/5 border border-white/10 p-8 rounded-3xl text-center space-y-8"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button 
                    onClick={() => setShowCredits(false)}
                    className="absolute top-6 right-6 text-white/20 hover:text-white transition-colors"
                  >
                    <X size={20} />
                  </button>

                  <div className="space-y-2">
                    <p className="text-[10px] tracking-[0.4em] uppercase text-white/30">Curated By</p>
                    <h2 className="text-2xl font-serif tracking-[0.2em] uppercase text-white">Hyu</h2>
                  </div>

                  <div className="space-y-4">
                    <p className="text-[10px] tracking-[0.4em] uppercase text-white/30">Playlist Credits</p>
                    <div className="space-y-2 text-xs tracking-[0.15em] uppercase text-white/60 font-light leading-relaxed">
                      <p>Evergreen - Richy Mitch & The Coal Miners</p>
                      <p>Riff 2 - Flawed Mangoes</p>
                      <p>Wait - M83</p>
                      <p>Mice on Venus - C418</p>
                      <p>Aruarian Dance - Nujabes (H1gh Edition)</p>
                      <p>Agape - Nicholas Britell</p>
                    </div>
                  </div>

                  <div className="pt-4">
                    <p className="text-[9px] tracking-[0.3em] uppercase text-white/10">stay soft / stay curious</p>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </>
      )}
    </div>
  );
}

export default App;
