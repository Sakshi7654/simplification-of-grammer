// GrammarLogic.js
// Pure JavaScript functions for CFG simplification algorithms

/**
 * Deep clone a grammar object
 */
export function cloneGrammar(grammar) {
  return {
    variables: [...grammar.variables],
    terminals: [...grammar.terminals],
    start: grammar.start,
    productions: grammar.productions.map(p => ({
      head: p.head,
      body: [...p.body],
    })),
  };
}

/**
 * Find all nullable variables (those that can derive ε)
 * Returns Set of nullable variable names
 */
export function findNullableVariables(productions) {
  const nullable = new Set();

  // Base: find direct ε-productions
  for (const prod of productions) {
    if (prod.body.length === 0 || (prod.body.length === 1 && prod.body[0] === 'ε')) {
      nullable.add(prod.head);
    }
  }

  // Iterate: if all symbols in a body are nullable, the head is nullable
  let changed = true;
  while (changed) {
    changed = false;
    for (const prod of productions) {
      if (!nullable.has(prod.head)) {
        if (prod.body.every(sym => nullable.has(sym))) {
          nullable.add(prod.head);
          changed = true;
        }
      }
    }
  }

  return nullable;
}

/**
 * Generate all subsets (by index) of nullable positions in a body
 */
function getNullableSubsets(body, nullable) {
  const nullableIndices = [];
  for (let i = 0; i < body.length; i++) {
    if (nullable.has(body[i])) nullableIndices.push(i);
  }

  const subsets = [];
  const count = Math.pow(2, nullableIndices.length);
  for (let mask = 0; mask < count; mask++) {
    const omit = new Set();
    for (let bit = 0; bit < nullableIndices.length; bit++) {
      if (mask & (1 << bit)) omit.add(nullableIndices[bit]);
    }
    subsets.push(omit);
  }
  return subsets;
}

/**
 * STEP 1: Eliminate Null Productions (ε-productions)
 * Returns: { grammar, reason, nullableVars, removedProductions, addedProductions }
 */
export function eliminateNullProductions(grammar) {
  const g = cloneGrammar(grammar);
  const nullable = findNullableVariables(g.productions);

  if (nullable.size === 0) {
    return {
      grammar: g,
      changed: false,
      reason: 'No nullable variables found. The grammar has no ε-productions to eliminate.',
      nullableVars: [],
      removedProductions: [],
      addedProductions: [],
    };
  }

  const newProductions = [];
  const addedProductions = [];
  const removedProductions = [];

  for (const prod of g.productions) {
    const isEpsilon =
      prod.body.length === 0 || (prod.body.length === 1 && prod.body[0] === 'ε');

    if (isEpsilon && prod.head !== g.start) {
      // Remove ε-production (unless start symbol)
      removedProductions.push(prod);
      continue;
    }

    // Generate all combinations by omitting nullable symbols
    const subsets = getNullableSubsets(prod.body, nullable);
    const seen = new Set();

    for (const omitSet of subsets) {
      const newBody = prod.body.filter((_, i) => !omitSet.has(i));
      const key = prod.head + '->' + newBody.join('');

      if (newBody.length === 0) continue; // skip ε unless start
      if (!seen.has(key)) {
        seen.add(key);
        const isOriginal =
          omitSet.size === 0 &&
          !(prod.body.length === 0 || (prod.body.length === 1 && prod.body[0] === 'ε'));

        const newProd = { head: prod.head, body: newBody };
        newProductions.push(newProd);

        if (!isOriginal) {
          addedProductions.push(newProd);
        }
      }
    }
  }

  g.productions = newProductions;

  const nullableList = [...nullable].join(', ');
  return {
    grammar: g,
    changed: true,
    reason: `Nullable variables found: {${nullableList}}. For each production containing a nullable variable, new productions are added where that variable is omitted (in all combinations). The original ε-productions are then removed. This ensures the language is preserved (minus ε if the start symbol wasn't nullable).`,
    nullableVars: [...nullable],
    removedProductions,
    addedProductions,
  };
}

/**
 * STEP 2: Eliminate Unit Productions (A → B where B is a single variable)
 * Returns: { grammar, reason, unitPairs, removedProductions, addedProductions }
 */
export function eliminateUnitProductions(grammar) {
  const g = cloneGrammar(grammar);
  const variables = new Set(g.variables);

  // Find all unit pairs (A, B) where A =>* B via unit productions
  const unitPairs = new Set();
  // Initialize with reflexive pairs
  for (const v of variables) unitPairs.add(`${v},${v}`);

  // BFS/fixed-point to find all unit pairs
  let changed = true;
  while (changed) {
    changed = false;
    for (const prod of g.productions) {
      if (prod.body.length === 1 && variables.has(prod.body[0])) {
        const A = prod.head;
        const B = prod.body[0];
        // For all (X, A) pairs, add (X, B)
        for (const pair of unitPairs) {
          const [X, Y] = pair.split(',');
          if (Y === A) {
            const newPair = `${X},${B}`;
            if (!unitPairs.has(newPair)) {
              unitPairs.add(newPair);
              changed = true;
            }
          }
        }
      }
    }
  }

  const removedProductions = [];
  const addedProductions = [];
  const newProductions = [];
  const seen = new Set();

  // Remove unit productions
  for (const prod of g.productions) {
    if (prod.body.length === 1 && variables.has(prod.body[0])) {
      removedProductions.push(prod);
    } else {
      const key = prod.head + '->' + prod.body.join('');
      if (!seen.has(key)) {
        seen.add(key);
        newProductions.push(prod);
      }
    }
  }

  // Add non-unit productions reachable via unit pairs
  for (const pair of unitPairs) {
    const [A, B] = pair.split(',');
    if (A === B) continue;
    for (const prod of g.productions) {
      if (prod.head === B) {
        const isUnit = prod.body.length === 1 && variables.has(prod.body[0]);
        if (!isUnit) {
          const key = A + '->' + prod.body.join('');
          if (!seen.has(key)) {
            seen.add(key);
            const newProd = { head: A, body: [...prod.body] };
            newProductions.push(newProd);
            addedProductions.push(newProd);
          }
        }
      }
    }
  }

  g.productions = newProductions;

  const pairs = [...unitPairs]
    .filter(p => {
      const [a, b] = p.split(',');
      return a !== b;
    })
    .map(p => p.replace(',', ' ⇒* '));

  const pairsStr = pairs.length > 0 ? pairs.join(', ') : 'none';

  return {
    grammar: g,
    changed: removedProductions.length > 0,
    reason: `Unit productions (A → B where B is a single variable) create indirect derivation chains. Unit pairs found: {${pairsStr}}. For each unit pair (A, B), all non-unit productions of B are copied to A. The original unit productions are then removed. This preserves the language while eliminating indirect unit derivations.`,
    unitPairs: [...unitPairs].filter(p => {
      const [a, b] = p.split(',');
      return a !== b;
    }),
    removedProductions,
    addedProductions,
  };
}

/**
 * Find all variables that can derive a string of terminals (generating variables)
 */
function findGeneratingVariables(grammar) {
  const terminals = new Set(grammar.terminals);
  const generating = new Set();

  let changed = true;
  while (changed) {
    changed = false;
    for (const prod of grammar.productions) {
      if (!generating.has(prod.head)) {
        const allGenerate = prod.body.every(
          sym => terminals.has(sym) || generating.has(sym) || sym === 'ε'
        );
        if (allGenerate) {
          generating.add(prod.head);
          changed = true;
        }
      }
    }
  }
  return generating;
}

/**
 * Find all variables reachable from the start symbol
 */
function findReachableVariables(grammar) {
  const reachable = new Set([grammar.start]);
  const variables = new Set(grammar.variables);

  let changed = true;
  while (changed) {
    changed = false;
    for (const prod of grammar.productions) {
      if (reachable.has(prod.head)) {
        for (const sym of prod.body) {
          if (variables.has(sym) && !reachable.has(sym)) {
            reachable.add(sym);
            changed = true;
          }
        }
      }
    }
  }
  return reachable;
}

/**
 * STEP 3: Eliminate Useless Symbols
 * A symbol is useless if it is non-generating OR non-reachable
 * Returns: { grammar, reason, nonGenerating, nonReachable, removedSymbols, removedProductions }
 */
export function eliminateUselessSymbols(grammar) {
  const g = cloneGrammar(grammar);

  // Phase 1: Remove non-generating symbols
  const generating = findGeneratingVariables(g);
  const nonGenerating = g.variables.filter(v => !generating.has(v));

  let removedProductions = [];

  if (nonGenerating.length > 0) {
    const filteredProds = g.productions.filter(prod => {
      const headOk = generating.has(prod.head);
      const bodyOk = prod.body.every(sym => generating.has(sym) || !g.variables.includes(sym));
      if (!headOk || !bodyOk) {
        removedProductions.push(prod);
        return false;
      }
      return true;
    });
    g.productions = filteredProds;
    g.variables = g.variables.filter(v => generating.has(v));
  }

  // Phase 2: Remove non-reachable symbols
  const reachable = findReachableVariables(g);
  const nonReachable = g.variables.filter(v => !reachable.has(v));

  const removedProductions2 = [];
  if (nonReachable.length > 0) {
    const filteredProds = g.productions.filter(prod => {
      if (!reachable.has(prod.head)) {
        removedProductions2.push(prod);
        return false;
      }
      return true;
    });
    g.productions = filteredProds;
    g.variables = g.variables.filter(v => reachable.has(v));
  }

  const allRemoved = [...removedProductions, ...removedProductions2];
  const removedSymbols = [...nonGenerating, ...nonReachable];
  const changed = removedSymbols.length > 0;

  let reason = '';
  if (!changed) {
    reason =
      'No useless symbols found. All variables are both generating (can derive terminal strings) and reachable (can be reached from the start symbol).';
  } else {
    const parts = [];
    if (nonGenerating.length > 0) {
      parts.push(
        `Non-generating variables {${nonGenerating.join(', ')}} cannot derive any terminal string, so they and all productions containing them are removed.`
      );
    }
    if (nonReachable.length > 0) {
      parts.push(
        `Non-reachable variables {${nonReachable.join(', ')}} can never appear in any derivation from the start symbol, so they and their productions are removed.`
      );
    }
    reason = parts.join(' ') + ' This is done in two phases: first remove non-generating symbols, then remove non-reachable symbols from the resulting grammar.';
  }

  return {
    grammar: g,
    changed,
    reason,
    nonGenerating,
    nonReachable,
    removedSymbols,
    removedProductions: allRemoved,
    addedProductions: [],
  };
}

/**
 * Parse a grammar from text format
 * Format:
 *   S -> aA | bB | ε
 *   A -> aS | b
 *   ...
 * First line's head is assumed to be start symbol
 */
export function parseGrammar(text) {
  const lines = text
    .split('\n')
    .map(l => l.trim())
    .filter(l => l && !l.startsWith('//') && !l.startsWith('#'));

  if (lines.length === 0) throw new Error('Grammar is empty');

  const productions = [];
  const variables = [];
  const terminalSet = new Set();
  let startSymbol = null;

  for (const line of lines) {
    const arrowMatch = line.match(/^([A-Z][A-Z0-9']*)\s*->\s*(.+)$/);
    if (!arrowMatch) throw new Error(`Invalid production: "${line}"`);

    const head = arrowMatch[1];
    const rhsStr = arrowMatch[2];

    if (!variables.includes(head)) variables.push(head);
    if (startSymbol === null) startSymbol = head;

    const alternatives = rhsStr.split('|').map(a => a.trim());
    for (const alt of alternatives) {
      let body;
      if (alt === 'ε' || alt === 'eps' || alt === '') {
        body = [];
      } else {
        // Tokenize: uppercase sequences are variables, rest are terminals
        body = tokenizeBody(alt);
      }
      productions.push({ head, body });
    }
  }

  // Collect terminals
  const variableSet = new Set(variables);
  for (const prod of productions) {
    for (const sym of prod.body) {
      if (!variableSet.has(sym) && sym !== 'ε') {
        terminalSet.add(sym);
      }
    }
  }

  return {
    variables,
    terminals: [...terminalSet].sort(),
    start: startSymbol,
    productions,
  };
}

/**
 * Tokenize a production body string into symbols
 * Uppercase identifiers (possibly multi-char like S', A1) = variables
 * Lowercase or digits = terminals (single char or grouped)
 */
function tokenizeBody(str) {
  const tokens = [];
  let i = 0;
  while (i < str.length) {
    if (str[i] === ' ') { i++; continue; }
    // Match variable: uppercase letter optionally followed by digits/primes/uppercase
    if (/[A-Z]/.test(str[i])) {
      let varName = str[i];
      i++;
      while (i < str.length && /[A-Z0-9']/.test(str[i])) {
        varName += str[i];
        i++;
      }
      tokens.push(varName);
    } else {
      // Terminal: single character
      tokens.push(str[i]);
      i++;
    }
  }
  return tokens;
}

/**
 * Serialize grammar back to text
 */
export function serializeGrammar(grammar) {
  const lines = [];
  const byHead = {};
  for (const v of grammar.variables) byHead[v] = [];
  for (const prod of grammar.productions) {
    if (!byHead[prod.head]) byHead[prod.head] = [];
    byHead[prod.head].push(prod.body.length === 0 ? 'ε' : prod.body.join(''));
  }

  // Start symbol first
  if (grammar.start && byHead[grammar.start]) {
    lines.push(`${grammar.start} -> ${byHead[grammar.start].join(' | ')}`);
  }

  for (const v of grammar.variables) {
    if (v !== grammar.start && byHead[v] && byHead[v].length > 0) {
      lines.push(`${v} -> ${byHead[v].join(' | ')}`);
    }
  }

  return lines.join('\n');
}

/**
 * Convert grammar to LaTeX format
 */
export function grammarToLaTeX(grammar) {
  const lines = [];
  lines.push('\\begin{align*}');

  const byHead = {};
  for (const v of grammar.variables) byHead[v] = [];
  for (const prod of grammar.productions) {
    if (!byHead[prod.head]) byHead[prod.head] = [];
    byHead[prod.head].push(prod.body.length === 0 ? '\\varepsilon' : prod.body.join('\\,'));
  }

  const order = [grammar.start, ...grammar.variables.filter(v => v !== grammar.start)];
  for (const v of order) {
    if (byHead[v] && byHead[v].length > 0) {
      lines.push(`  ${v} &\\to ${byHead[v].join(' \\mid ')} \\\\`);
    }
  }

  lines.push('\\end{align*}');
  return lines.join('\n');
}

/**
 * Run the full simplification pipeline and return snapshots
 */
export function runFullSimplification(grammar) {
  const snapshots = [];

  // Snapshot 0: initial
  snapshots.push({
    step: 0,
    label: 'Initial Grammar',
    grammar: cloneGrammar(grammar),
    reason: 'This is the original Context-Free Grammar as entered. We will now simplify it in three phases: (1) Eliminate ε-productions, (2) Eliminate unit productions, (3) Eliminate useless symbols.',
    changes: { removedProductions: [], addedProductions: [], removedSymbols: [] },
  });

  // Step 1: Null elimination
  const nullResult = eliminateNullProductions(snapshots[0].grammar);
  snapshots.push({
    step: 1,
    label: 'After ε-Elimination',
    grammar: nullResult.grammar,
    reason: nullResult.reason,
    changes: {
      removedProductions: nullResult.removedProductions,
      addedProductions: nullResult.addedProductions,
      removedSymbols: [],
      nullableVars: nullResult.nullableVars,
    },
  });

  // Step 2: Unit elimination
  const unitResult = eliminateUnitProductions(snapshots[1].grammar);
  snapshots.push({
    step: 2,
    label: 'After Unit Elimination',
    grammar: unitResult.grammar,
    reason: unitResult.reason,
    changes: {
      removedProductions: unitResult.removedProductions,
      addedProductions: unitResult.addedProductions,
      removedSymbols: [],
      unitPairs: unitResult.unitPairs,
    },
  });

  // Step 3: Useless symbol elimination
  const uselessResult = eliminateUselessSymbols(snapshots[2].grammar);
  snapshots.push({
    step: 3,
    label: 'After Useless Elimination',
    grammar: uselessResult.grammar,
    reason: uselessResult.reason,
    changes: {
      removedProductions: uselessResult.removedProductions,
      addedProductions: [],
      removedSymbols: uselessResult.removedSymbols,
      nonGenerating: uselessResult.nonGenerating,
      nonReachable: uselessResult.nonReachable,
    },
  });

  return snapshots;
}
