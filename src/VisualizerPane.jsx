// VisualizerPane.jsx
// Interactive graph visualization with animated symbol removal

import { useMemo, useState, useEffect } from 'react';
import { useGrammar } from './GrammarStore.jsx';
import { GitBranch, Info } from 'lucide-react';

function ProductionNode({ variable, productions, isRemoved, isNew, isNullable, isUnit, delay = 0 }) {
  const [visible, setVisible] = useState(false);
  const [removing, setRemoving] = useState(false);

  useEffect(() => {
    if (isRemoved) {
      const t = setTimeout(() => setRemoving(true), delay);
      return () => clearTimeout(t);
    }
  }, [isRemoved, delay]);

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), delay + 50);
    return () => clearTimeout(t);
  }, [delay]);

  const bgColor = isRemoved
    ? 'bg-red-900/20 border-red-500/40'
    : isNew
    ? 'bg-emerald-900/20 border-emerald-500/40'
    : isNullable
    ? 'bg-amber-900/20 border-amber-500/40'
    : 'bg-slate-800/60 border-slate-600/40';

  const headColor = isRemoved
    ? 'text-red-400'
    : isNew
    ? 'text-emerald-400'
    : isNullable
    ? 'text-amber-400'
    : 'text-indigo-300';

  return (
    <div
      className={`rounded-xl border backdrop-blur-sm ${bgColor} transition-all duration-500`}
      style={{
        opacity: removing ? 0 : visible ? 1 : 0,
        transform: removing
          ? 'scale(0.7) translateY(-8px)'
          : visible
          ? 'scale(1) translateY(0)'
          : 'scale(0.9) translateY(8px)',
        transition: removing
          ? 'opacity 0.4s ease, transform 0.4s ease'
          : 'opacity 0.5s ease, transform 0.5s ease',
        filter: removing ? 'blur(4px)' : 'blur(0)',
      }}
    >
      <div className="px-4 py-3">
        <div className="flex items-center justify-between mb-2">
          <span className={`font-mono font-bold text-base ${headColor}`}>{variable}</span>
          <div className="flex gap-1">
            {isNullable && (
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-400 font-mono">
                nullable
              </span>
            )}
            {isRemoved && (
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-red-500/20 text-red-400 font-mono">
                removed
              </span>
            )}
            {isNew && (
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-mono">
                new
              </span>
            )}
          </div>
        </div>
        <div className="space-y-1">
          {productions.map((prod, i) => (
            <div key={i} className="flex items-center gap-2">
              <span className="text-slate-500 font-mono text-xs">→</span>
              <span
                className={`font-mono text-xs ${
                  prod.isRemoved
                    ? 'text-red-400 line-through opacity-60'
                    : prod.isNew
                    ? 'text-emerald-400'
                    : 'text-slate-300'
                }`}
              >
                {prod.body.length === 0 ? 'ε' : prod.body.join('')}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function StartSymbolIndicator({ symbol }) {
  return (
    <div className="flex items-center gap-2 mb-3">
      <div className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse" />
      <span className="text-slate-500 text-xs">Start symbol:</span>
      <span className="text-indigo-300 font-mono font-bold text-sm">{symbol}</span>
    </div>
  );
}

export default function VisualizerPane() {
  const { currentSnapshot, prevSnapshot, hasRun } = useGrammar();

  const nodeData = useMemo(() => {
    if (!currentSnapshot) return [];

    const grammar = currentSnapshot.grammar;
    const changes = currentSnapshot.changes || {};

    // Get all variables (including removed ones for animation)
    const allVars = new Set([
      ...grammar.variables,
      ...(changes.removedSymbols || []),
    ]);

    // Build production maps
    const prodsByHead = {};
    for (const v of allVars) prodsByHead[v] = [];

    for (const prod of grammar.productions) {
      if (!prodsByHead[prod.head]) prodsByHead[prod.head] = [];
      prodsByHead[prod.head].push({ ...prod, isNew: false, isRemoved: false });
    }

    // Mark removed productions
    for (const rp of changes.removedProductions || []) {
      if (!prodsByHead[rp.head]) prodsByHead[rp.head] = [];
      prodsByHead[rp.head].push({ ...rp, isNew: false, isRemoved: true });
    }

    // Mark added productions
    for (const ap of changes.addedProductions || []) {
      if (prodsByHead[ap.head]) {
        const idx = prodsByHead[ap.head].findIndex(
          p => !p.isRemoved && p.body.join('') === ap.body.join('')
        );
        if (idx !== -1) prodsByHead[ap.head][idx].isNew = true;
      }
    }

    const nullableSet = new Set(changes.nullableVars || []);
    const removedSet = new Set(changes.removedSymbols || []);

    // Start symbol first, then alphabetical
    const varList = [grammar.start, ...grammar.variables.filter(v => v !== grammar.start)];
    for (const v of removedSet) {
      if (!varList.includes(v)) varList.push(v);
    }

    return varList.map((v, i) => ({
      variable: v,
      productions: prodsByHead[v] || [],
      isRemoved: removedSet.has(v),
      isNew: false,
      isNullable: nullableSet.has(v),
      delay: i * 80,
    }));
  }, [currentSnapshot]);

  if (!hasRun) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4 text-center p-8">
        <div className="w-16 h-16 rounded-2xl bg-slate-800 flex items-center justify-center">
          <GitBranch size={28} className="text-slate-600" />
        </div>
        <div>
          <p className="text-slate-500 text-sm font-medium">No grammar loaded</p>
          <p className="text-slate-700 text-xs mt-1">Enter a CFG in the editor and click Simplify</p>
        </div>
      </div>
    );
  }

  if (!currentSnapshot) return null;

  const grammar = currentSnapshot.grammar;

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-700/50">
        <div className="flex items-center gap-2">
          <GitBranch size={14} className="text-indigo-400" />
          <span className="text-slate-300 text-xs font-medium">Grammar Graph</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-slate-500 text-xs">
            {grammar.variables.length} var{grammar.variables.length !== 1 ? 's' : ''}
          </span>
          <span className="text-slate-500 text-xs">
            {grammar.productions.length} prod{grammar.productions.length !== 1 ? 's' : ''}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4">
        {grammar.start && <StartSymbolIndicator symbol={grammar.start} />}

        {/* Step label */}
        <div className="mb-4 px-3 py-2 rounded-lg bg-indigo-500/10 border border-indigo-500/20">
          <p className="text-indigo-300 text-xs font-medium">{currentSnapshot.label}</p>
          <p className="text-slate-500 text-xs mt-0.5">Step {currentSnapshot.step} of 3</p>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap gap-3 mb-4">
          <LegendItem color="text-indigo-300" bg="bg-indigo-500/10 border-indigo-500/30" label="Variable" />
          <LegendItem color="text-emerald-400" bg="bg-emerald-500/10 border-emerald-500/30" label="Added" />
          <LegendItem color="text-red-400" bg="bg-red-500/10 border-red-500/30" label="Removed" />
          <LegendItem color="text-amber-400" bg="bg-amber-500/10 border-amber-500/30" label="Nullable" />
        </div>

        {/* Production nodes */}
        <div className="grid grid-cols-1 gap-3">
          {nodeData.map((node, i) => (
            <ProductionNode key={`${node.variable}-${currentSnapshot.step}`} {...node} />
          ))}
        </div>

        {nodeData.length === 0 && (
          <div className="flex items-center justify-center h-32 text-slate-600 text-sm">
            No productions
          </div>
        )}
      </div>
    </div>
  );
}

function LegendItem({ color, bg, label }) {
  return (
    <div className={`flex items-center gap-1.5 px-2 py-1 rounded-md border ${bg}`}>
      <div className={`w-2 h-2 rounded-full ${color.replace('text-', 'bg-')}`} />
      <span className={`text-xs ${color}`}>{label}</span>
    </div>
  );
}
