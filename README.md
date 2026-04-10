# GrammarFlow Pro

> Interactive Context-Free Grammar (CFG) simplification tool with step-by-step visualization.

## Features

- **ε-Elimination** — Finds all nullable variables and expands productions combinatorially
- **Unit Production Elimination** — Computes unit pairs via transitive closure
- **Useless Symbol Elimination** — Two-phase removal (non-generating → non-reachable)
- **Interactive Playback** — Play/Pause/Step with adjustable speed (0.5×–3×)
- **Diff View** — Side-by-side before/after with red/green highlights
- **The Why Lab** — Plain-English theory explanations + per-step reasoning
- **LaTeX Export** — Copy grammar as LaTeX `align*` block
- **Live Linting** — Real-time syntax validation in the editor
- **Vercel-inspired dark UI** — Glassmorphism, slate-950 background, Bento grid layout

## Project Structure

```
src/
├── GrammarLogic.js       # Pure CFG algorithms (no UI dependencies)
├── GrammarStore.js       # React Context state manager
├── App.jsx               # Root app, page routing
├── LandingPage.jsx       # Hero section with entrance animations
├── BentoDashboard.jsx    # Bento grid main layout
├── EditorPane.jsx        # Code editor with live linting
├── VisualizerPane.jsx    # Grammar graph with dissolve animations
├── PlaybackControls.jsx  # Media bar (play/pause/step/speed)
├── DiffViewer.jsx        # Side-by-side diff comparison
├── WhyLab.jsx            # Theory panel + export tools
└── main.jsx              # React entry point
```

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

## Grammar Syntax

```
S -> aA | bB | ε
A -> aS | bAA
B -> bS | aBB
```

- Variables: uppercase identifiers (`S`, `A`, `B`, `A1`, `S'`)
- Terminals: lowercase letters/digits
- Epsilon: `ε` or `eps`
- Alternatives: separated by `|`
- First rule's head is the start symbol

## Grammar Input Format Rules

- Each line: `Head -> body1 | body2 | ...`
- Use `ε` for empty string (epsilon)
- Comments: lines starting with `//` or `#`
- All referenced variables must be defined

## Simplification Algorithm Order

Per standard theory (Sipser/Hopcroft), the correct order is:
1. **Eliminate ε-productions** (so unit elimination doesn't reintroduce them)
2. **Eliminate unit productions** (before useless elimination for correctness)
3. **Eliminate useless symbols** (final cleanup)

## Tech Stack

- React 18 (JavaScript, no TypeScript)
- Tailwind CSS (via CDN in dev, PostCSS in build)
- Vite (build tool)
- Lucide React (icons)
