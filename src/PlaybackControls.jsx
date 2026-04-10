// PlaybackControls.jsx
// Media-bar with Play, Pause, Step Forward, Step Backward controls

import { useEffect, useRef } from 'react';
import { useGrammar } from './GrammarStore.jsx';
import {
  Play, Pause, SkipBack, SkipForward, RotateCcw,
  ChevronLeft, ChevronRight, Gauge
} from 'lucide-react';

const STEP_LABELS = [
  { step: 0, short: 'Initial', color: 'bg-slate-500' },
  { step: 1, short: 'ε-Elim', color: 'bg-amber-500' },
  { step: 2, short: 'Unit', color: 'bg-violet-500' },
  { step: 3, short: 'Useless', color: 'bg-sky-500' },
];

const SPEED_OPTIONS = [
  { label: '0.5×', value: 3000 },
  { label: '1×', value: 1500 },
  { label: '2×', value: 750 },
  { label: '3×', value: 400 },
];

export default function PlaybackControls() {
  const {
    currentStep,
    totalSteps,
    isPlaying,
    playbackSpeed,
    isAtStart,
    isAtEnd,
    hasRun,
    stepForward,
    stepBackward,
    play,
    pause,
    setStep,
    setPlaybackSpeed,
    reset,
    snapshots,
  } = useGrammar();

  const intervalRef = useRef(null);

  // Auto-advance when playing
  useEffect(() => {
    if (isPlaying) {
      intervalRef.current = setInterval(() => {
        stepForward();
      }, playbackSpeed);
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [isPlaying, playbackSpeed, stepForward]);

  // Auto-pause at end
  useEffect(() => {
    if (isAtEnd && isPlaying) {
      pause();
    }
  }, [isAtEnd, isPlaying, pause]);

  if (!hasRun) return null;

  const progress = totalSteps > 1 ? (currentStep / (totalSteps - 1)) * 100 : 0;

  return (
    <div className="border-t border-slate-700/50 bg-slate-900/80 backdrop-blur-sm px-4 py-3">
      {/* Step indicators */}
      <div className="flex items-center justify-center gap-2 mb-3">
        {STEP_LABELS.map(({ step, short, color }) => (
          <button
            key={step}
            onClick={() => setStep(step)}
            disabled={step >= totalSteps}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              step >= totalSteps
                ? 'opacity-30 cursor-not-allowed'
                : currentStep === step
                ? `${color} text-white shadow-md`
                : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-slate-200'
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                currentStep === step ? 'bg-white' : color
              }`}
            />
            {short}
          </button>
        ))}
      </div>

      {/* Progress bar */}
      <div className="relative mb-3">
        <div className="w-full h-1 bg-slate-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-indigo-500 rounded-full transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
        {/* Step markers */}
        {totalSteps > 1 && (
          <div className="absolute inset-x-0 top-0 flex justify-between">
            {Array.from({ length: totalSteps }).map((_, i) => (
              <button
                key={i}
                onClick={() => setStep(i)}
                className={`w-3 h-3 rounded-full border-2 -mt-1 transition-all ${
                  i <= currentStep
                    ? 'bg-indigo-500 border-indigo-400'
                    : 'bg-slate-800 border-slate-600 hover:border-slate-400'
                }`}
                style={{ marginLeft: i === 0 ? 0 : undefined, marginRight: i === totalSteps - 1 ? 0 : undefined }}
              />
            ))}
          </div>
        )}
      </div>

      {/* Controls row */}
      <div className="flex items-center justify-between">
        {/* Left: reset */}
        <button
          onClick={reset}
          className="p-2 text-slate-500 hover:text-slate-300 transition-colors"
          title="Reset to start"
        >
          <RotateCcw size={15} />
        </button>

        {/* Center: media controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={stepBackward}
            disabled={isAtStart}
            className={`p-2 rounded-lg transition-all ${
              isAtStart
                ? 'text-slate-700 cursor-not-allowed'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <ChevronLeft size={18} />
          </button>

          <button
            onClick={isPlaying ? pause : play}
            disabled={isAtEnd && !isPlaying}
            className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
              isAtEnd && !isPlaying
                ? 'bg-slate-800 text-slate-600 cursor-not-allowed'
                : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-500/25 hover:scale-105'
            }`}
          >
            {isPlaying ? <Pause size={16} /> : <Play size={16} />}
          </button>

          <button
            onClick={stepForward}
            disabled={isAtEnd}
            className={`p-2 rounded-lg transition-all ${
              isAtEnd
                ? 'text-slate-700 cursor-not-allowed'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <ChevronRight size={18} />
          </button>
        </div>

        {/* Right: speed control */}
        <div className="flex items-center gap-1">
          <Gauge size={13} className="text-slate-600" />
          <div className="flex gap-0.5">
            {SPEED_OPTIONS.map(opt => (
              <button
                key={opt.value}
                onClick={() => setPlaybackSpeed(opt.value)}
                className={`px-2 py-1 text-xs rounded transition-colors ${
                  playbackSpeed === opt.value
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Step counter */}
      <div className="text-center mt-2">
        <span className="text-slate-600 text-xs">
          Step {currentStep + 1} of {totalSteps}
          {snapshots[currentStep] && (
            <> — <span className="text-slate-400">{snapshots[currentStep].label}</span></>
          )}
        </span>
      </div>
    </div>
  );
}
