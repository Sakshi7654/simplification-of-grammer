// EditorPane.jsx
// Code-editor style input with real-time regex-based linting

import { useState, useCallback, useRef } from 'react';
import { useGrammar } from './GrammarStore.jsx';
import { Play, AlertCircle, CheckCircle, Info, RotateCcw } from 'lucide-react';

const DEFAULT_EXAMPLES = [
  {
    label: 'Nullable Example',
    text: `S -> aA | bB | ε\nA -> aS | bAA\nB -> bS | aBB`,
  },
  {
    label: 'Unit Productions',
    text: `S -> A | B\nA -> a\nB -> b | C\nC -> c`,
  },
  {
    label: 'Useless Symbols',
    text: `S -> aS | AB\nA -> bA\nB -> b`,
  },
  {
    label: 'Complex CFG',
    text: `S -> AB | ε\nA -> BC | a\nB -> CC | b\nC -> AB | a`,
  },
];

function lint(text) {
  const errors = [];
  const warnings = [];
  const lines = text.split('\n');
  const validProductionRegex = /^[A-Z][A-Z0-9']*\s*->\s*.+$/;
  const emptyLineRegex = /^\s*$/;
  const heads = new Set();

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (emptyLineRegex.test(line) || line.startsWith('//') || line.startsWith('#')) continue;

    if (!validProductionRegex.test(line)) {
      errors.push({ line: i + 1, message: `Invalid production syntax` });
      continue;
    }

    const headMatch = line.match(/^([A-Z][A-Z0-9']*)\s*->/);
    if (headMatch) {
      heads.add(headMatch[1]);
    }

    // Check for empty alternatives like "A -> a | | b"
    const rhsPart = line.split('->')[1] || '';
    const alts = rhsPart.split('|');
    for (const alt of alts) {
      if (alt.trim() === '' && alts.length > 1) {
        warnings.push({ line: i + 1, message: `Empty alternative — use ε for epsilon` });
      }
    }
  }

  // Check that referenced variables are defined
  const allLines = lines.filter(l => validProductionRegex.test(l.trim()));
  for (let i = 0; i < allLines.length; i++) {
    const rhs = allLines[i].split('->')[1] || '';
    const vars = rhs.match(/[A-Z][A-Z0-9']*/g) || [];
    for (const v of vars) {
      if (!heads.has(v)) {
        warnings.push({ line: i + 1, message: `Variable "${v}" is used but never defined` });
      }
    }
  }

  return { errors, warnings };
}

export default function EditorPane() {
  const { grammarText, setGrammarText, runSimplification, error, hasRun } = useGrammar();
  const [lintResults, setLintResults] = useState({ errors: [], warnings: [] });
  const [focused, setFocused] = useState(false);
  const textareaRef = useRef(null);

  const handleChange = useCallback((e) => {
    const val = e.target.value;
    setGrammarText(val);
    setLintResults(lint(val));
  }, [setGrammarText]);

  const handleRun = useCallback(() => {
    runSimplification(grammarText);
  }, [runSimplification, grammarText]);

  const handleExample = useCallback((text) => {
    setGrammarText(text);
    setLintResults(lint(text));
  }, [setGrammarText]);

  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const ta = textareaRef.current;
      const start = ta.selectionStart;
      const end = ta.selectionEnd;
      const newVal = grammarText.substring(0, start) + '  ' + grammarText.substring(end);
      setGrammarText(newVal);
      requestAnimationFrame(() => {
        ta.selectionStart = ta.selectionEnd = start + 2;
      });
    }
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      handleRun();
    }
  }, [grammarText, setGrammarText, handleRun]);

  const hasErrors = lintResults.errors.length > 0;
  const hasWarnings = lintResults.warnings.length > 0;
  const lines = grammarText.split('\n');

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-700/50">
        <div className="flex items-center gap-2">
          <div className="flex gap-1.5">
            <div className="w-3 h-3 rounded-full bg-red-500/70" />
            <div className="w-3 h-3 rounded-full bg-yellow-500/70" />
            <div className="w-3 h-3 rounded-full bg-green-500/70" />
          </div>
          <span className="text-slate-400 text-xs font-mono ml-2">grammar.cfg</span>
        </div>
        <div className="flex items-center gap-2">
          {hasErrors ? (
            <span className="flex items-center gap-1 text-red-400 text-xs">
              <AlertCircle size={12} />
              {lintResults.errors.length} error{lintResults.errors.length !== 1 ? 's' : ''}
            </span>
          ) : hasWarnings ? (
            <span className="flex items-center gap-1 text-yellow-400 text-xs">
              <AlertCircle size={12} />
              {lintResults.warnings.length} warning{lintResults.warnings.length !== 1 ? 's' : ''}
            </span>
          ) : grammarText.trim() ? (
            <span className="flex items-center gap-1 text-emerald-400 text-xs">
              <CheckCircle size={12} />
              Valid
            </span>
          ) : null}
        </div>
      </div>

      {/* Editor area */}
      <div className="flex flex-1 overflow-hidden font-mono text-sm relative">
        {/* Line numbers */}
        <div className="flex flex-col pt-3 pb-3 pl-3 pr-2 select-none text-slate-600 text-right min-w-[2.5rem] bg-slate-900/30">
          {lines.map((_, i) => (
            <div key={i} className="leading-6 text-xs">{i + 1}</div>
          ))}
        </div>

        {/* Textarea */}
        <textarea
          ref={textareaRef}
          value={grammarText}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          spellCheck={false}
          className={`flex-1 bg-transparent text-slate-100 resize-none outline-none pt-3 pb-3 pr-4 leading-6 caret-indigo-400 ${
            focused ? '' : ''
          }`}
          style={{
            fontFamily: "'JetBrains Mono', 'Fira Code', 'Courier New', monospace",
            fontSize: '13px',
            tabSize: 2,
          }}
          placeholder={'S -> aA | bB | ε\nA -> aS | bAA\nB -> bS | aBB'}
        />

        {/* Focus ring */}
        {focused && (
          <div className="absolute inset-0 pointer-events-none ring-1 ring-indigo-500/20 rounded" />
        )}
      </div>

      {/* Lint messages */}
      {(hasErrors || hasWarnings) && (
        <div className="border-t border-slate-700/50 max-h-24 overflow-y-auto">
          {[...lintResults.errors.map(e => ({ ...e, type: 'error' })),
            ...lintResults.warnings.map(w => ({ ...w, type: 'warning' }))].map((item, i) => (
            <div
              key={i}
              className={`flex items-center gap-2 px-4 py-1.5 text-xs ${
                item.type === 'error' ? 'text-red-400 bg-red-500/5' : 'text-yellow-400 bg-yellow-500/5'
              }`}
            >
              <AlertCircle size={11} />
              <span className="text-slate-500">Line {item.line}:</span>
              {item.message}
            </div>
          ))}
        </div>
      )}

      {/* API error */}
      {error && (
        <div className="flex items-start gap-2 mx-4 mb-2 px-3 py-2 bg-red-500/10 border border-red-500/30 rounded-lg text-red-300 text-xs">
          <AlertCircle size={13} className="mt-0.5 flex-shrink-0" />
          {error}
        </div>
      )}

      {/* Examples + Run button */}
      <div className="px-4 py-3 border-t border-slate-700/50 flex flex-col gap-3">
        <div className="flex flex-wrap gap-2">
          {DEFAULT_EXAMPLES.map(ex => (
            <button
              key={ex.label}
              onClick={() => handleExample(ex.text)}
              className="px-2.5 py-1 text-xs text-slate-400 bg-slate-800 hover:bg-slate-700 hover:text-slate-200 rounded-md transition-colors border border-slate-700/50"
            >
              {ex.label}
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between">
          <p className="text-slate-600 text-xs flex items-center gap-1">
            <Info size={11} />
            <kbd className="px-1 py-0.5 bg-slate-800 rounded text-slate-500">Ctrl+Enter</kbd> to run
          </p>
          <button
            onClick={handleRun}
            disabled={hasErrors || !grammarText.trim()}
            className={`flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-semibold transition-all ${
              hasErrors || !grammarText.trim()
                ? 'bg-slate-700 text-slate-500 cursor-not-allowed'
                : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-500/20 hover:shadow-indigo-500/40 hover:scale-105'
            }`}
          >
            <Play size={14} />
            Simplify
          </button>
        </div>
      </div>
    </div>
  );
}
