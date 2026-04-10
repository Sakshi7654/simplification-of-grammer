// BentoDashboard.jsx
// Main bento grid layout containing all panes

import { useState } from 'react';
import { useGrammar } from './GrammarStore.jsx';
import EditorPane from './EditorPane.jsx';
import VisualizerPane from './VisualizerPane.jsx';
import PlaybackControls from './PlaybackControls.jsx';
import DiffViewer from './DiffViewer.jsx';
import WhyLab from './WhyLab.jsx';
import { Code2, Home, GitBranch, Diff, FlaskConical, Moon, Sun } from 'lucide-react';

function BentoCard({ children, className = '', title, icon: Icon, accentColor = 'text-slate-400', noPad = false }) {
  return (
    <div
      className={`relative rounded-2xl border border-slate-700/50 bg-slate-900/70 backdrop-blur-md overflow-hidden flex flex-col ${className}`}
    >
      {children}
    </div>
  );
}

export default function BentoDashboard({ onGoHome }) {
  const { toggleTheme, theme, hasRun } = useGrammar();
  const [activePanel, setActivePanel] = useState('all'); // for mobile

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col">
      {/* Top nav */}
      <header className="flex items-center justify-between px-6 py-4 border-b border-slate-800/60 bg-slate-950/80 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <button
            onClick={onGoHome}
            className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors"
          >
            <Home size={16} />
          </button>
          <span className="text-slate-700">/</span>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-indigo-500/20 flex items-center justify-center">
              <Code2 size={13} className="text-indigo-400" />
            </div>
            <span className="text-slate-200 text-sm font-semibold">GrammarFlow</span>
            <span className="text-indigo-400 text-sm font-semibold">Pro</span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-slate-600 text-xs hidden md:block">
            CFG Simplification Tool
          </span>
          <div className="w-px h-4 bg-slate-700 hidden md:block" />
          <button
            onClick={toggleTheme}
            className="p-2 text-slate-500 hover:text-slate-300 transition-colors"
          >
            {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
          </button>
        </div>
      </header>

      {/* Bento Grid */}
      <main className="flex-1 p-4 overflow-auto">
        {/* Desktop layout: 3-column bento */}
        <div
          className="hidden lg:grid gap-4 h-full"
          style={{
            gridTemplateColumns: '1fr 1.3fr 1fr',
            gridTemplateRows: 'auto 1fr auto',
            minHeight: 'calc(100vh - 80px)',
          }}
        >
          {/* Editor Pane - left column */}
          <BentoCard
            className="row-span-2"
            style={{ gridColumn: '1', gridRow: '1 / 3' }}
          >
            <EditorPane />
          </BentoCard>

          {/* Visualizer - center top */}
          <BentoCard
            className=""
            style={{ gridColumn: '2', gridRow: '1' }}
          >
            <div className="flex-1 overflow-hidden" style={{ minHeight: '320px' }}>
              <VisualizerPane />
            </div>
          </BentoCard>

          {/* Why Lab - right column */}
          <BentoCard
            className="row-span-2"
            style={{ gridColumn: '3', gridRow: '1 / 3' }}
          >
            <WhyLab />
          </BentoCard>

          {/* Diff Viewer - center bottom */}
          <BentoCard
            className=""
            style={{ gridColumn: '2', gridRow: '2' }}
          >
            <div className="flex-1 overflow-hidden" style={{ minHeight: '280px' }}>
              <DiffViewer />
            </div>
          </BentoCard>

          {/* Playback - full width bottom */}
          <div
            className="rounded-2xl border border-slate-700/50 bg-slate-900/70 backdrop-blur-md overflow-hidden"
            style={{ gridColumn: '1 / 4', gridRow: '3' }}
          >
            <PlaybackControls />
          </div>
        </div>

        {/* Mobile / tablet layout: stacked */}
        <div className="lg:hidden flex flex-col gap-4">
          {/* Mobile tab bar */}
          <div className="flex gap-1 p-1 bg-slate-900/80 rounded-xl border border-slate-700/50">
            {[
              { id: 'editor', label: 'Editor', icon: Code2 },
              { id: 'visualizer', label: 'Graph', icon: GitBranch },
              { id: 'diff', label: 'Diff', icon: Diff },
              { id: 'why', label: 'Why', icon: FlaskConical },
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActivePanel(id)}
                className={`flex-1 flex flex-col items-center gap-1 py-2 rounded-lg text-xs transition-all ${
                  activePanel === id
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                <Icon size={14} />
                {label}
              </button>
            ))}
          </div>

          {/* Mobile panels */}
          <BentoCard className={activePanel === 'editor' ? 'block' : 'hidden'}>
            <div style={{ minHeight: '400px' }}>
              <EditorPane />
            </div>
          </BentoCard>
          <BentoCard className={activePanel === 'visualizer' ? 'block' : 'hidden'}>
            <div style={{ minHeight: '400px' }}>
              <VisualizerPane />
            </div>
          </BentoCard>
          <BentoCard className={activePanel === 'diff' ? 'block' : 'hidden'}>
            <div style={{ minHeight: '400px' }}>
              <DiffViewer />
            </div>
          </BentoCard>
          <BentoCard className={activePanel === 'why' ? 'block' : 'hidden'}>
            <div style={{ minHeight: '400px' }}>
              <WhyLab />
            </div>
          </BentoCard>

          {/* Playback always visible at bottom */}
          <div className="rounded-2xl border border-slate-700/50 bg-slate-900/70 backdrop-blur-md overflow-hidden">
            <PlaybackControls />
          </div>
        </div>
      </main>
    </div>
  );
}
