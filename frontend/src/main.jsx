// src/main.jsx - PRODUCTION OPTIMIZED
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';
import { getSessionPreload } from './utils/supabase';

// Preload Supabase session while React is initializing
getSessionPreload();

// Performance monitoring in development
if (import.meta.env.DEV) {
  console.log('🚀 InterviewCoder starting...');
  console.log('📦 Environment:', import.meta.env.MODE);
  console.log('🔧 Supabase configured:', !!import.meta.env.VITE_SUPABASE_URL);
}

// Strict mode for development
const root = ReactDOM.createRoot(document.getElementById('root'));

root.render(
  import.meta.env.DEV ? (
    <React.StrictMode>
      <App />
    </React.StrictMode>
  ) : (
    <App />
  )
);

// Service worker registration for PWA (optional)
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // Silent fail - SW is optional
    });
  });
}