import React, { useEffect, useState } from 'react';
import { FiX, FiPlay } from 'react-icons/fi';

interface Suggestion {
  title: string;
  location: string;
  summary: string;
  importance: string;
  history: string;
  image_url?: string;
}

interface AnimationVideoPlayerProps {
  suggestion: Suggestion;
  season: string;
  onClose: () => void;
}

export default function AnimationVideoPlayer({ suggestion, season, onClose }: AnimationVideoPlayerProps) {
  const [step, setStep] = useState(0);

  useEffect(() => {
    // Sequence the text animation
    const timers = [
      setTimeout(() => setStep(1), 1000), // Show Title
      setTimeout(() => setStep(2), 4000), // Show Summary
      setTimeout(() => setStep(3), 9000), // Show Importance
      setTimeout(() => setStep(4), 14000), // Show History
      setTimeout(() => setStep(5), 20000), // End
    ];
    return () => timers.forEach(clearTimeout);
  }, []);

  const bgImage = suggestion.image_url || 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=1920&q=80';

  return (
    <div className="fixed inset-0 z-[100] bg-black overflow-hidden flex items-center justify-center font-sans">


      {/* Animated Background */}
      <div 
        className="absolute inset-0 bg-cover bg-center animate-ken-burns"
        style={{ backgroundImage: `url(${bgImage})` }}
      />
      
      {/* Dark Overlay for Readability */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/60" />

      {/* Seasonal Particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {Array.from({ length: 30 }).map((_, i) => {
          const left = `${Math.random() * 100}%`;
          const animDuration = `${10 + Math.random() * 15}s`;
          const delay = `-${Math.random() * 20}s`;

          if (season === 'Winter') {
            return <div key={i} className="snow" style={{ left, animationDuration: animDuration, animationDelay: delay }} />;
          } else if (season === 'Spring') {
            return <div key={i} className="petal" style={{ left, animationDuration: animDuration, animationDelay: delay }} />;
          } else {
            return <div key={i} className="dust" style={{ left: `${Math.random() * 100}%`, top: `${Math.random() * 100}%`, animationDuration: `${5 + Math.random() * 10}s`, animationDelay: delay }} />;
          }
        })}
      </div>

      {/* Close Button */}
      <button 
        onClick={onClose}
        className="absolute top-8 right-8 z-50 p-4 bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-full text-white transition transform hover:scale-110"
      >
        <FiX className="text-3xl" />
      </button>

      {/* Video Content Overlay */}
      <div className="relative z-10 max-w-4xl w-full px-8 flex flex-col justify-end h-full pb-32">
        
        {/* Title */}
        <div className={`transition-all duration-1000 transform ${step >= 1 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 rounded-full bg-brand-500/80 flex items-center justify-center animate-pulse shadow-[0_0_30px_rgba(99,102,241,0.6)]">
              <FiPlay className="text-white text-xl ml-1" />
            </div>
            <span className="text-brand-300 font-bold uppercase tracking-widest text-sm">AI Travel Documentary</span>
          </div>
          <h1 className="text-5xl md:text-7xl font-bold text-white drop-shadow-2xl mb-2">{suggestion.title}</h1>
          <p className="text-2xl text-slate-300 font-medium drop-shadow-md mb-12">{suggestion.location}</p>
        </div>

        {/* Script Content */}
        <div className="space-y-8 max-w-3xl">
          {/* Summary */}
          <div className={`transition-all duration-1000 transform ${step >= 2 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
            <h3 className="text-brand-400 font-bold uppercase tracking-wider text-sm mb-2">The Experience</h3>
            <p className="text-2xl text-white font-light leading-relaxed drop-shadow-lg border-l-4 border-brand-500 pl-6 bg-black/20 p-4 rounded-r-2xl backdrop-blur-sm">
              "{suggestion.summary}"
            </p>
          </div>

          {/* Importance */}
          <div className={`transition-all duration-1000 transform ${step >= 3 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
            <h3 className="text-fuchsia-400 font-bold uppercase tracking-wider text-sm mb-2">Why it matters</h3>
            <p className="text-xl text-slate-200 leading-relaxed drop-shadow-md bg-black/20 p-4 rounded-2xl backdrop-blur-sm">
              {suggestion.importance}
            </p>
          </div>

          {/* History */}
          <div className={`transition-all duration-1000 transform ${step >= 4 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
            <h3 className="text-emerald-400 font-bold uppercase tracking-wider text-sm mb-2">A touch of history</h3>
            <p className="text-lg text-slate-300 leading-relaxed italic drop-shadow-md bg-black/20 p-4 rounded-2xl backdrop-blur-sm">
              {suggestion.history}
            </p>
          </div>
        </div>

      </div>
      
      {/* Progress Bar */}
      <div className="absolute bottom-0 left-0 h-2 bg-brand-500 transition-all duration-[20000ms] ease-linear" style={{ width: step > 0 ? '100%' : '0%' }} />
    </div>
  );
}
