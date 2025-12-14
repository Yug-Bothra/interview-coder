// src/utils/performance.js - PERFORMANCE MONITORING
const isDev = import.meta.env.DEV;

class PerformanceMonitor {
  constructor() {
    this.metrics = new Map();
  }

  start(label) {
    if (!isDev) return;
    this.metrics.set(label, performance.now());
    console.log(`⏱️ [${label}] Started`);
  }

  end(label) {
    if (!isDev) return;
    const startTime = this.metrics.get(label);
    if (!startTime) {
      console.warn(`⚠️ No start time found for: ${label}`);
      return;
    }

    const duration = performance.now() - startTime;
    const color = duration < 100 ? '🟢' : duration < 500 ? '🟡' : '🔴';
    console.log(`${color} [${label}] Completed in ${duration.toFixed(2)}ms`);
    
    this.metrics.delete(label);
    return duration;
  }

  measure(label, fn) {
    return async (...args) => {
      this.start(label);
      try {
        const result = await fn(...args);
        this.end(label);
        return result;
      } catch (error) {
        this.end(label);
        throw error;
      }
    };
  }
}

export const perfMonitor = new PerformanceMonitor();

// Preload images for faster rendering
export function preloadImages(urls) {
  urls.forEach(url => {
    const img = new Image();
    img.src = url;
  });
}

// Lazy load components
export function lazyWithRetry(componentImport, retries = 3) {
  return new Promise((resolve, reject) => {
    componentImport()
      .then(resolve)
      .catch((error) => {
        if (retries === 1) {
          reject(error);
          return;
        }
        setTimeout(() => {
          lazyWithRetry(componentImport, retries - 1).then(resolve, reject);
        }, 1000);
      });
  });
}