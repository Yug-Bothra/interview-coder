// src/hooks/useOverlayEvents.js
import { useEffect, useState, useCallback } from "react";
import { invoke } from "@tauri-apps/api/tauri";
import { listen } from "@tauri-apps/api/event";
import { solveWithGPT } from "../utils/solveWithGPT";

export function useOverlayEvents() {
  const [screenshot, setScreenshot] = useState(null);
  const [answer, setAnswer] = useState(null);
  const [loading, setLoading] = useState(false);

  const takeScreenshot = useCallback(async () => {
    try {
      setAnswer(null); // Clear previous answer
      
      // Rust command returns base64 string
      const base64 = await invoke("capture_screenshot");
      
      setScreenshot(base64);
      console.log("Screenshot captured successfully");
    } catch (e) {
      console.error("Screenshot error:", e);
      setAnswer(`Error capturing screenshot: ${e}`);
    }
  }, []);

  const solve = useCallback(async () => {
    if (!screenshot || loading) return;
    
    setLoading(true);
    setAnswer(null);
    
    try {
      // Send screenshot to GPT with base64 image
      const prompt = `You are an expert interview assistant. Analyze this screenshot and provide a clear, concise answer to any question or problem shown. Keep your response interview-ready and practical.`;
      
      const resp = await solveWithGPT(prompt, screenshot);
      setAnswer(resp);
    } catch (e) {
      console.error("Solve error:", e);
      setAnswer(`Error getting AI response: ${e.message || e}`);
    } finally {
      setLoading(false);
    }
  }, [screenshot, loading]);

  const clearAnswer = useCallback(() => {
    setAnswer(null);
    setScreenshot(null);
  }, []);

  // Listen for Tauri events from global shortcuts
  useEffect(() => {
    let unlistenScreenshot;
    let unlistenSolve;

    const setupListeners = async () => {
      // Listen for screenshot trigger from Rust
      unlistenScreenshot = await listen("trigger:screenshot", () => {
        console.log("Screenshot triggered from global shortcut");
        takeScreenshot();
      });

      // Listen for solve trigger from Rust
      unlistenSolve = await listen("trigger:solve", () => {
        console.log("Solve triggered from global shortcut");
        solve();
      });
    };

    setupListeners();

    // Cleanup listeners
    return () => {
      if (unlistenScreenshot) unlistenScreenshot();
      if (unlistenSolve) unlistenSolve();
    };
  }, [takeScreenshot, solve]);

  // Also keep keyboard listeners for when overlay has focus
  useEffect(() => {
    function onKeyDown(e) {
      if (e.ctrlKey && (e.key === "h" || e.key === "H")) {
        e.preventDefault();
        console.log("Ctrl+H pressed in overlay");
        takeScreenshot();
      }
      if (e.ctrlKey && e.key === "Enter") {
        e.preventDefault();
        console.log("Ctrl+Enter pressed in overlay");
        solve();
      }
      if (e.ctrlKey && (e.key === "b" || e.key === "B")) {
        e.preventDefault();
        console.log("Ctrl+B pressed in overlay");
        invoke("toggle_overlay").catch(console.error);
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [solve, takeScreenshot]);

  return {
    screenshot,
    answer,
    loading,
    takeScreenshot,
    solve,
    clearAnswer,
  };
}