// LandingPage.jsx
// High-end hero section with entrance animations

import { useEffect, useState } from 'react';
import { Zap, GitBranch, ArrowRight, Layers, Code2, ChevronDown } from 'lucide-react';

const FEATURES = [
  { icon: Layers, label: 'ε-Elimination', desc: 'Remove null productions with full combination expansion' },
  { icon: GitBranch, label: 'Unit Removal', desc: 'Eliminate unit pairs via transitive closure' },
  { icon: Zap, label: 'Useless Symbols', desc: 'Prune non-generating & non-reachable variables' },
];

function AnimatedText({ text, delay = 0 }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setVisible(true), delay);
    return () => clearTimeout(t);
  }, [delay]);
  return (
    <span
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(24px)',
        transition: 'opacity 0.7s ease, transform 0.7s ease',
        display: 'inline-block',
      }}
    >
      {text}
    </span>
  );
}

function FloatingGlyph({ char, style }) {
  return (
    <span
      className="absolute font-mono text-slate-700 select-none pointer-events-none"
      style={{
        fontSize: '1.1rem',
        animation: 'floatGlyph 6s ease-in-out infinite',
        ...style,
      }}
    >
      {char}
    </span>
  );
}

export default function LandingPage({ onGetStarted }) {
  const [heroVisible, setHeroVisible] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setHeroVisible(true), 100);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 relative overflow-hidden flex flex-col">
      {/* Ambient background */}
      <div className="absolute inset-0 pointer-events-none">
        <div
          className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] rounded-full opacity-20"
          style={{ background: 'radial-gradient(ellipse, #6366f1 0%, transparent 70%)' }}
        />
        <div
          className="absolute bottom-0 right-0 w-[400px] h-[400px] rounded-full opacity-10"
          style={{ background: 'radial-gradient(ellipse, #0ea5e9 0%, transparent 70%)' }}
        />
        {/* Grid lines */}
        <svg className="absolute inset-0 w-full h-full opacity-5" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#6366f1" strokeWidth="0.5" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
      </div>

      {/* Floating glyphs */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <FloatingGlyph char="S →" style={{ top: '15%', left: '8%', animationDelay: '0s' }} />
        <FloatingGlyph char="ε" style={{ top: '25%', right: '12%', animationDelay: '1s', fontSize: '1.6rem' }} />
        <FloatingGlyph char="A → aS" style={{ top: '60%', left: '5%', animationDelay: '2s' }} />
        <FloatingGlyph char="B | C" style={{ top: '70%', right: '8%', animationDelay: '0.5s' }} />
        <FloatingGlyph char="→" style={{ top: '40%', left: '15%', animationDelay: '3s', fontSize: '2rem' }} />
        <FloatingGlyph char="aAbB" style={{ bottom: '20%', left: '20%', animationDelay: '1.5s' }} />
      </div>

      {/* Nav */}
      <nav
        className="relative z-10 flex items-center justify-between px-8 py-5"
        style={{
          opacity: heroVisible ? 1 : 0,
          transition: 'opacity 0.5s ease',
        }}
      >
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-indigo-500 flex items-center justify-center">
            <Code2 size={16} className="text-white" />
          </div>
          <span className="text-white font-semibold text-sm tracking-wide">GrammarFlow</span>
          <span className="text-indigo-400 font-semibold text-sm">Pro</span>
        </div>
        <div className="flex items-center gap-6">
          {/* <span className="text-slate-400 text-sm hover:text-white transition-colors cursor-pointer">Docs</span> */}
          {/* <span className="text-slate-400 text-sm hover:text-white transition-colors cursor-pointer">Examples</span> */}
          <button
            onClick={onGetStarted}
            className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-500 rounded-lg transition-colors"
          >
            Open App
          </button>
        </div>
      </nav>

      {/* Hero */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center text-center px-8 py-16">
        {/* Badge */}
        <div
          className="mb-6 inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-indigo-500/30 bg-indigo-500/10 text-indigo-300 text-xs font-medium"
          style={{
            opacity: heroVisible ? 1 : 0,
            transform: heroVisible ? 'translateY(0)' : 'translateY(20px)',
            transition: 'opacity 0.6s ease 0.1s, transform 0.6s ease 0.1s',
          }}
        >
          <Zap size={12} className="text-indigo-400" />
          Interactive CFG Simplification Tool
        </div>

        {/* Title */}
        <h1
          className="text-5xl md:text-7xl font-bold text-white mb-6 leading-tight"
          style={{
            opacity: heroVisible ? 1 : 0,
            transform: heroVisible ? 'translateY(0)' : 'translateY(30px)',
            transition: 'opacity 0.7s ease 0.2s, transform 0.7s ease 0.2s',
          }}
        >
          Simplify CFGs
          <br />
          <span className="bg-gradient-to-r from-indigo-400 via-violet-400 to-sky-400 bg-clip-text text-transparent">
            Step by Step
          </span>
        </h1>

        {/* Subtitle */}
        <p
          className="text-slate-400 text-lg md:text-xl max-w-xl mb-10 leading-relaxed"
          style={{
            opacity: heroVisible ? 1 : 0,
            transform: heroVisible ? 'translateY(0)' : 'translateY(20px)',
            transition: 'opacity 0.7s ease 0.35s, transform 0.7s ease 0.35s',
          }}
        >
          Visualize null, unit, and useless symbol elimination with interactive
          step-by-step playback, diff views, and "Why" explanations.
        </p>

        {/* CTA */}
        <div
          className="flex flex-col sm:flex-row items-center gap-4 mb-16"
          style={{
            opacity: heroVisible ? 1 : 0,
            transform: heroVisible ? 'translateY(0)' : 'translateY(20px)',
            transition: 'opacity 0.7s ease 0.5s, transform 0.7s ease 0.5s',
          }}
        >
          <button
            onClick={onGetStarted}
            className="group flex items-center gap-2 px-8 py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl transition-all shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 hover:scale-105"
          >
            Get Started
            <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
          </button>
          {/* <button className="px-8 py-4 text-slate-300 hover:text-white font-medium border border-slate-700 hover:border-slate-500 rounded-xl transition-all">
            View Examples
          </button> */}
        </div>

        {/* Feature cards */}
        <div
          className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl w-full"
          style={{
            opacity: heroVisible ? 1 : 0,
            transform: heroVisible ? 'translateY(0)' : 'translateY(20px)',
            transition: 'opacity 0.7s ease 0.65s, transform 0.7s ease 0.65s',
          }}
        >
          {FEATURES.map(({ icon: Icon, label, desc }, i) => (
            <div
              key={label}
              className="flex flex-col items-start gap-3 p-5 rounded-xl border border-slate-800 bg-slate-900/50 backdrop-blur-sm hover:border-indigo-500/50 hover:bg-indigo-500/5 transition-all text-left"
              style={{
                transitionDelay: `${i * 80}ms`,
              }}
            >
              <div className="w-9 h-9 rounded-lg bg-indigo-500/15 flex items-center justify-center">
                <Icon size={18} className="text-indigo-400" />
              </div>
              <div>
                <p className="text-white font-semibold text-sm mb-1">{label}</p>
                <p className="text-slate-500 text-xs leading-relaxed">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* Scroll cue */}
      <div
        className="relative z-10 flex justify-center pb-8"
        style={{
          opacity: heroVisible ? 0.5 : 0,
          transition: 'opacity 0.7s ease 1s',
        }}
      >
        <button onClick={onGetStarted} className="text-slate-600 hover:text-slate-400 transition-colors">
          <ChevronDown size={24} className="animate-bounce" />
        </button>
      </div>

      <style>{`
        @keyframes floatGlyph {
          0%, 100% { transform: translateY(0px) rotate(-2deg); opacity: 0.4; }
          50% { transform: translateY(-12px) rotate(2deg); opacity: 0.7; }
        }
      `}</style>
    </div>
  );
}
