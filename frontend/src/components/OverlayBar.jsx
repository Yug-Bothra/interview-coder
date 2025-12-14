import React, { useState } from "react";
import OverlaySettings from "./overlay/OverlaySettings";
import { useOverlayEvents } from "../hooks/useOverlayEvents";

export default function OverlayBar() {
  const [showSettings, setShowSettings] = useState(false);
  const {
    screenshot,
    answer,
    loading,
    takeScreenshot,
    solve,
    clearAnswer,
  } = useOverlayEvents();

  return (
    <div className="fixed inset-0 z-[99999] pointer-events-none flex items-start justify-center">
      {/* Centered at top wrapper */}
      <div className="mt-6 pointer-events-auto select-none flex flex-col items-center w-full max-w-[920px] px-4">
        {/* WIDER overlay bar - centered at top, 900px width */}
        <div className="relative bg-neutral-800/95 backdrop-blur-xl rounded-full px-6 py-3 shadow-2xl border border-white/10 flex items-center gap-4 w-full max-w-[900px] mx-auto justify-center">
          {/* Logo */}
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center flex-shrink-0">
            <svg className="w-6 h-6 text-neutral-900" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2L2 7v10c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V7l-10-5z" />
            </svg>
          </div>

          {/* Take Screenshot */}
          <button
            onClick={takeScreenshot}
            disabled={loading}
            className="px-5 py-2.5 rounded-full bg-neutral-700/80 hover:bg-neutral-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2 text-sm text-white font-medium"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <span>Capture</span>
          </button>

          {/* Ctrl + H */}
          <div className="flex items-center gap-1">
            <kbd className="px-2 py-1 text-xs rounded bg-neutral-900 border border-neutral-700 text-gray-300">
              Ctrl
            </kbd>
            <kbd className="px-2 py-1 text-xs rounded bg-neutral-900 border border-neutral-700 text-gray-300">
              H
            </kbd>
          </div>

          {/* Divider */}
          <div className="w-px h-8 bg-white/10" />

          {/* Solve */}
          <button
            onClick={solve}
            disabled={!screenshot || loading}
            className="px-5 py-2.5 rounded-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed disabled:from-gray-600 disabled:to-gray-600 transition-all flex items-center gap-2 text-sm text-white font-medium shadow-lg"
          >
            {loading ? (
              <>
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                <span>Solving...</span>
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                <span>Ask AI</span>
              </>
            )}
          </button>

          {/* Ctrl + Enter */}
          <div className="flex items-center gap-1">
            <kbd className="px-2 py-1 text-xs rounded bg-neutral-900 border border-neutral-700 text-gray-300">
              Ctrl
            </kbd>
            <kbd className="px-2 py-1 text-xs rounded bg-neutral-900 border border-neutral-700 text-gray-300">
              Enter
            </kbd>
          </div>

          {/* Divider */}
          <div className="w-px h-8 bg-white/10" />

          {/* Show/Hide */}
          <button
            onClick={() => window.__TAURI__?.invoke?.("toggle_overlay")}
            className="px-5 py-2.5 rounded-full bg-neutral-700/80 hover:bg-neutral-600 transition-colors flex items-center gap-2 text-sm text-white font-medium"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
            </svg>
            <span>Hide</span>
          </button>

          {/* Ctrl + B */}
          <div className="flex items-center gap-1">
            <kbd className="px-2 py-1 text-xs rounded bg-neutral-900 border border-neutral-700 text-gray-300">
              Ctrl
            </kbd>
            <kbd className="px-2 py-1 text-xs rounded bg-neutral-900 border border-neutral-700 text-gray-300">
              B
            </kbd>
          </div>

          {/* Divider */}
          <div className="w-px h-8 bg-white/10" />

          {/* Settings Icon - with relative positioning */}
          <div className="relative">
            <button
              onClick={() => setShowSettings((v) => !v)}
              className="w-10 h-10 rounded-full bg-neutral-700/80 hover:bg-neutral-600 transition-colors flex items-center justify-center flex-shrink-0"
            >
              <svg className="w-5 h-5 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                />
              </svg>
            </button>

            {showSettings && <OverlaySettings onClose={() => setShowSettings(false)} />}
          </div>
        </div>

        {/* Screenshot preview */}
        {screenshot && (
          <div className="mt-3 rounded-2xl overflow-hidden border border-white/10 bg-black shadow-2xl max-w-4xl">
            <img
              src={`data:image/png;base64,${screenshot}`}
              alt="Screenshot preview"
              className="max-h-80 w-full object-contain"
            />
          </div>
        )}

        {/* Loading state */}
        {loading && (
          <div className="mt-3 px-6 py-4 bg-neutral-800/95 backdrop-blur-xl rounded-2xl border border-white/10 shadow-2xl max-w-4xl">
            <div className="flex items-center gap-3 text-sm text-purple-400">
              <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                  fill="none"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                />
              </svg>
              <span>AI is thinking...</span>
            </div>
          </div>
        )}

        {/* Answer */}
        {answer && (
          <div className="mt-3 px-6 py-5 bg-neutral-800/95 backdrop-blur-xl rounded-2xl border border-white/10 shadow-2xl max-w-4xl">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <svg className="w-5 h-5 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span className="text-green-400 text-sm font-medium">AI Response:</span>
              </div>
              <button
                onClick={clearAnswer}
                className="text-xs text-gray-400 hover:text-white transition-colors px-3 py-1 rounded-lg hover:bg-white/10"
              >
                Clear
              </button>
            </div>
            <div className="text-white text-sm leading-relaxed whitespace-pre-wrap">
              {answer}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}