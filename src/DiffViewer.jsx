// DiffViewer.jsx
// Side-by-side diff view highlighting removed (red) and added (green) productions

import { useMemo } from 'react';
import { useGrammar } from './GrammarStore.jsx';
import { Diff, ArrowRight, Minus, Plus } from 'lucide-react';

function ProductionLine({ prod, type }) {
  const body = prod.body.length === 0 ? 'ε' : prod.body.join('');
  const isRemoved = type === 'removed';
  const isAdded = type === 'added';
  const isUnchanged = type === 'unchanged';

  return (
    <div
      className={`flex items-center gap-2 px-3 py-1.5 rounded font-mono text-sm transition-all ${
        isRemoved
          ? 'bg-red-500/10 border-l-2 border-red-500 text-red-300'
          : isAdded
          ? 'bg-emerald-500/10 border-l-2 border-emerald-500 text-emerald-300'
          : 'text-slate-400 border-l-2 border-transparent'
      }`}
      style={{
        animation: isAdded ? 'slideInRight 0.3s ease' : isRemoved ? 'fadeOut 0.3s ease' : 'none',
      }}
    >
      <span className={`text-xs w-4 flex-shrink-0 ${
        isRemoved ? 'text-red-500' : isAdded ? 'text-emerald-500' : 'text-transparent'
      }`}>
        {isRemoved ? '−' : isAdded ? '+' : ' '}
      </span>
      <span className={`font-bold ${
        isRemoved ? 'text-red-400' : isAdded ? 'text-emerald-400' : 'text-indigo-300'
      }`}>
        {prod.head}
      </span>
      <span className="text-slate-600">→</span>
      <span className={isRemoved ? 'line-through opacity-70' : ''}>{body}</span>
    </div>
  );
}

function GrammarColumn({ title, grammar, removedProds, addedProds, color, icon: Icon }) {
  if (!grammar) {
    return (
      <div className="flex-1 flex items-center justify-center text-slate-700 text-sm">
        No data
      </div>
    );
  }

  const removedSet = new Set(
    (removedProds || []).map(p => `${p.head}->${p.body.join('')}`)
  );
  const addedSet = new Set(
    (addedProds || []).map(p => `${p.head}->${p.body.join('')}`)
  );

  // Build complete list for this column
  const allProds = [];

  // Current productions
  for (const prod of grammar.productions) {
    const key = `${prod.head}->${prod.body.join('')}`;
    allProds.push({
      prod,
      type: addedSet.has(key) ? 'added' : 'unchanged',
    });
  }

  // Removed productions (show in "before" column only)
  if (removedProds) {
    for (const prod of removedProds) {
      allProds.push({ prod, type: 'removed' });
    }
  }

  // Sort by head variable
  allProds.sort((a, b) => a.prod.head.localeCompare(b.prod.head));

  const stats = {
    removed: allProds.filter(p => p.type === 'removed').length,
    added: allProds.filter(p => p.type === 'added').length,
    unchanged: allProds.filter(p => p.type === 'unchanged').length,
  };

  return (
    <div className="flex-1 flex flex-col min-w-0">
      <div className={`px-3 py-2.5 border-b border-slate-700/50 flex items-center justify-between`}>
        <div className="flex items-center gap-2">
          {Icon && <Icon size={13} className={color} />}
          <span className={`text-xs font-semibold ${color}`}>{title}</span>
        </div>
        <div className="flex gap-2 text-xs">
          {stats.removed > 0 && (
            <span className="text-red-400 flex items-center gap-0.5">
              <Minus size={10} />{stats.removed}
            </span>
          )}
          {stats.added > 0 && (
            <span className="text-emerald-400 flex items-center gap-0.5">
              <Plus size={10} />{stats.added}
            </span>
          )}
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-2 space-y-0.5">
        {allProds.map(({ prod, type }, i) => (
          <ProductionLine key={i} prod={prod} type={type} />
        ))}
        {allProds.length === 0 && (
          <div className="text-slate-700 text-xs text-center py-4">No productions</div>
        )}
      </div>
    </div>
  );
}

export default function DiffViewer() {
  const { currentSnapshot, prevSnapshot, hasRun, currentStep } = useGrammar();

  const diffData = useMemo(() => {
    if (!currentSnapshot) return null;

    const changes = currentSnapshot.changes || {};

    return {
      before: prevSnapshot?.grammar || null,
      after: currentSnapshot.grammar,
      removedProductions: changes.removedProductions || [],
      addedProductions: changes.addedProductions || [],
    };
  }, [currentSnapshot, prevSnapshot]);

  if (!hasRun) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-3 text-center p-6">
        <div className="w-12 h-12 rounded-xl bg-slate-800 flex items-center justify-center">
          <Diff size={22} className="text-slate-600" />
        </div>
        <p className="text-slate-600 text-xs">Diff will appear after running simplification</p>
      </div>
    );
  }

  if (!diffData) return null;

  const hasChanges =
    diffData.removedProductions.length > 0 || diffData.addedProductions.length > 0;

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-700/50">
        <div className="flex items-center gap-2">
          <Diff size={14} className="text-violet-400" />
          <span className="text-slate-300 text-xs font-medium">Diff View</span>
        </div>
        {currentStep === 0 ? (
          <span className="text-slate-600 text-xs">Initial state</span>
        ) : hasChanges ? (
          <span className="text-xs text-slate-500">
            <span className="text-red-400">{diffData.removedProductions.length} removed</span>
            {' · '}
            <span className="text-emerald-400">{diffData.addedProductions.length} added</span>
          </span>
        ) : (
          <span className="text-xs text-slate-500">No changes</span>
        )}
      </div>

      {/* Diff columns */}
      {currentStep === 0 || !prevSnapshot ? (
        // Initial state - show single column
        <div className="flex-1 flex flex-col min-w-0">
          <div className="px-3 py-2.5 border-b border-slate-700/50">
            <span className="text-xs font-semibold text-slate-400">Initial Grammar</span>
          </div>
          <div className="flex-1 overflow-y-auto p-2 space-y-0.5">
            {currentSnapshot.grammar.productions.map((prod, i) => (
              <ProductionLine key={i} prod={prod} type="unchanged" />
            ))}
          </div>
        </div>
      ) : (
        <div className="flex-1 flex overflow-hidden">
          {/* Before column */}
          <div className="flex-1 flex flex-col border-r border-slate-700/50 overflow-hidden">
            <GrammarColumn
              title="Before"
              grammar={prevSnapshot.grammar}
              removedProds={diffData.removedProductions}
              addedProds={[]}
              color="text-slate-400"
            />
          </div>

          {/* After column */}
          <div className="flex-1 flex flex-col overflow-hidden">
            <GrammarColumn
              title="After"
              grammar={diffData.after}
              removedProds={[]}
              addedProds={diffData.addedProductions}
              color="text-emerald-400"
            />
          </div>
        </div>
      )}

      <style>{`
        @keyframes slideInRight {
          from { opacity: 0; transform: translateX(-8px); }
          to { opacity: 1; transform: translateX(0); }
        }
      `}</style>
    </div>
  );
}
