// WhyLab.jsx
// "The Why Lab" — explains the theory of the current simplification step

import { useState } from 'react';
import { useGrammar } from './GrammarStore.jsx';
// import { GrammarLogic } from "./GrammarLogic.jsx";
import { FlaskConical, BookOpen, ChevronDown, ChevronRight, Lightbulb } from 'lucide-react';
import { grammarToLaTeX } from './GrammarLogic.jsx';

const STEP_THEORY = [
  {
    step: 0,
    title: 'Context-Free Grammar (CFG)',
    color: 'text-slate-300',
    accent: 'border-slate-500',
    bg: 'bg-slate-500/10',
    definition: 'A CFG G = (V, Σ, R, S) consists of variables V, terminals Σ, production rules R, and start symbol S. A simplified CFG has no ε-productions, unit productions, or useless symbols.',
    theorem: 'For every CFG G, there exists a simplified CFG G\' such that L(G\') = L(G) − {ε} (or L(G) if ε ∉ L(G)).',
    example: null,
  },
  {
    step: 1,
    title: 'ε-Production Elimination',
    color: 'text-amber-300',
    accent: 'border-amber-500',
    bg: 'bg-amber-500/10',
    definition: 'A variable A is nullable if A ⇒* ε. An ε-production is any production A → ε.',
    theorem: 'Algorithm: (1) Find all nullable variables by fixed-point iteration. (2) For each production with nullable variables in its body, add all combinations where those variables are omitted. (3) Remove all ε-productions (except S → ε if ε ∈ L(G)).',
    example: 'If A is nullable and B → aAbA exists, add: B → abA, B → aAb, B → ab (all subsets of nullable omissions).',
  },
  {
    step: 2,
    title: 'Unit Production Elimination',
    color: 'text-violet-300',
    accent: 'border-violet-500',
    bg: 'bg-violet-500/10',
    definition: 'A unit production is A → B where B ∈ V. A unit pair (A, B) exists if A ⇒* B via unit productions (by transitive closure).',
    theorem: 'Algorithm: (1) Compute all unit pairs using BFS/fixed-point. (2) For each unit pair (A, B), add all non-unit productions of B to A. (3) Remove all unit productions.',
    example: 'If unit pairs include (S, A) and (S, B), and A → a and B → b exist, then add S → a and S → b.',
  },
  {
    step: 3,
    title: 'Useless Symbol Elimination',
    color: 'text-sky-300',
    accent: 'border-sky-500',
    bg: 'bg-sky-500/10',
    definition: 'A symbol X is useful if it is both generating (X ⇒* w for some w ∈ Σ*) and reachable (S ⇒* αXβ for some α, β). Otherwise X is useless.',
    theorem: 'Two-phase algorithm: Phase 1 — Remove non-generating symbols (those that cannot derive any terminal string). Phase 2 — From the resulting grammar, remove non-reachable symbols (those that cannot be reached from S). Order matters!',
    example: 'If A → BC and B is non-generating, then A becomes non-generating too. If a variable D has productions but no path from S reaches D, D is non-reachable.',
  },
];

function CollapsibleSection({ title, children, defaultOpen = true }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="mb-3">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 w-full text-left text-xs font-semibold text-slate-400 hover:text-slate-200 transition-colors mb-1.5"
      >
        {open ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
        {title}
      </button>
      {open && <div>{children}</div>}
    </div>
  );
}

export default function WhyLab() {
  const { currentSnapshot, hasRun, currentStep } = useGrammar();
  const [showLatex, setShowLatex] = useState(false);
  const [copied, setCopied] = useState(false);

  const theory = STEP_THEORY[currentStep] || STEP_THEORY[0];

  const handleCopyLatex = () => {
    if (!currentSnapshot) return;
    const latex = grammarToLaTeX(currentSnapshot.grammar);
    navigator.clipboard.writeText(latex).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-700/50">
        <div className="flex items-center gap-2">
          <FlaskConical size={14} className="text-emerald-400" />
          <span className="text-slate-300 text-xs font-medium">The Why Lab</span>
        </div>
        <div
          className={`w-2 h-2 rounded-full ${
            hasRun ? 'bg-emerald-400 animate-pulse' : 'bg-slate-600'
          }`}
        />
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {/* Current step theory */}
        <div className={`rounded-xl border ${theory.accent} ${theory.bg} p-4 mb-4`}>
          <div className="flex items-start gap-2 mb-2">
            <Lightbulb size={14} className={`${theory.color} mt-0.5 flex-shrink-0`} />
            <p className={`text-xs font-bold ${theory.color}`}>{theory.title}</p>
          </div>

          <div className="space-y-3">
            <div>
              <p className="text-slate-500 text-[10px] uppercase tracking-wider mb-1">Definition</p>
              <p className="text-slate-300 text-xs leading-relaxed">{theory.definition}</p>
            </div>
            <div>
              <p className="text-slate-500 text-[10px] uppercase tracking-wider mb-1">Algorithm</p>
              <p className="text-slate-300 text-xs leading-relaxed">{theory.theorem}</p>
            </div>
            {theory.example && (
              <div>
                <p className="text-slate-500 text-[10px] uppercase tracking-wider mb-1">Example</p>
                <p className="text-slate-400 text-xs leading-relaxed italic">{theory.example}</p>
              </div>
            )}
          </div>
        </div>

        {/* Current step explanation */}
        {hasRun && currentSnapshot && (
          <CollapsibleSection title="Why this step?" defaultOpen={true}>
            <div className="px-3 py-3 rounded-lg bg-slate-800/60 border border-slate-700/40">
              <p className="text-slate-300 text-xs leading-relaxed">{currentSnapshot.reason}</p>
            </div>
          </CollapsibleSection>
        )}

        {/* Changes summary */}
        {hasRun && currentSnapshot && (
          <CollapsibleSection title="Changes made" defaultOpen={true}>
            <div className="space-y-2">
              {(currentSnapshot.changes?.removedProductions || []).length > 0 && (
                <div className="px-3 py-2 rounded-lg bg-red-500/10 border border-red-500/20">
                  <p className="text-red-400 text-[10px] uppercase tracking-wider mb-1.5">Removed</p>
                  {currentSnapshot.changes.removedProductions.map((prod, i) => (
                    <div key={i} className="flex items-center gap-1.5 text-red-300 font-mono text-xs">
                      <span className="text-red-600">−</span>
                      <span>{prod.head} → {prod.body.length === 0 ? 'ε' : prod.body.join('')}</span>
                    </div>
                  ))}
                </div>
              )}
              {(currentSnapshot.changes?.addedProductions || []).length > 0 && (
                <div className="px-3 py-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                  <p className="text-emerald-400 text-[10px] uppercase tracking-wider mb-1.5">Added</p>
                  {currentSnapshot.changes.addedProductions.map((prod, i) => (
                    <div key={i} className="flex items-center gap-1.5 text-emerald-300 font-mono text-xs">
                      <span className="text-emerald-600">+</span>
                      <span>{prod.head} → {prod.body.length === 0 ? 'ε' : prod.body.join('')}</span>
                    </div>
                  ))}
                </div>
              )}
              {(currentSnapshot.changes?.removedProductions || []).length === 0 &&
                (currentSnapshot.changes?.addedProductions || []).length === 0 && (
                <div className="px-3 py-2 rounded-lg bg-slate-800/40 border border-slate-700/30">
                  <p className="text-slate-500 text-xs">No productions changed at this step.</p>
                </div>
              )}
            </div>
          </CollapsibleSection>
        )}

        {/* Export tools */}
        {hasRun && currentSnapshot && (
          <CollapsibleSection title="Export" defaultOpen={false}>
            <div className="space-y-2">
              <button
                onClick={handleCopyLatex}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700/50 text-slate-300 text-xs transition-colors"
              >
                <BookOpen size={13} className="text-violet-400" />
                {copied ? '✓ Copied to clipboard!' : 'Copy as LaTeX'}
              </button>

              {showLatex && (
                <div className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-700/50">
                  <pre className="text-emerald-300 text-xs font-mono whitespace-pre-wrap overflow-auto">
                    {grammarToLaTeX(currentSnapshot.grammar)}
                  </pre>
                </div>
              )}

              <button
                onClick={() => setShowLatex(v => !v)}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700/50 text-slate-300 text-xs transition-colors"
              >
                <BookOpen size={13} className="text-sky-400" />
                {showLatex ? 'Hide LaTeX' : 'Preview LaTeX'}
              </button>
            </div>
          </CollapsibleSection>
        )}
      </div>
    </div>
  );
}
