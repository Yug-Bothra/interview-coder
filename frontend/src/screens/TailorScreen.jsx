// src/screens/TailorScreen.jsx
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import GlassCard from "../components/GlassCard";
import { supabase } from "../utils/supabase";

export default function TailorScreen() {
  const nav = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const [outputLang, setOutputLang] = useState("English");
  const [codeLang, setCodeLang] = useState("Python");
  const [audioLang, setAudioLang] = useState("English");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const languages = [
    "English", "Hindi", "Spanish", "French", "German", "Chinese (Mandarin)",
    "Japanese", "Korean", "Arabic", "Portuguese", "Russian", "Italian",
  ];

  const programmingLanguages = [
    "Python", "JavaScript", "Java", "C++", "C#", "C", "TypeScript", "Go", "Rust",
  ];

  useEffect(() => {
    let mounted = true;
    
    async function load() {
      try {
        const { data: { user: currentUser }, error: userError } = await supabase.auth.getUser();
        
        if (!mounted) return;
        
        if (userError) {
          console.error("Error fetching user:", userError);
          setError("Failed to load user data");
          setLoading(false);
          return;
        }

        if (!currentUser) {
          nav("/", { replace: true });
          return;
        }

        setUser(currentUser);

        // Load existing settings if available
        const { data: settingsData, error: settingsError } = await supabase
          .from("settings")
          .select("*")
          .eq("user_id", currentUser.id)
          .maybeSingle();

        if (!mounted) return;

        if (settingsError && settingsError.code !== 'PGRST116') {
          console.error("Error loading settings:", settingsError);
        }

        if (settingsData) {
          setOutputLang(settingsData.output_language || "English");
          setCodeLang(settingsData.code_language || "Python");
          setAudioLang(settingsData.audio_language || "English");
        }
      } catch (err) {
        console.error("Error in load:", err);
        if (mounted) {
          setError("Failed to load settings");
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }
    
    load();
    
    return () => {
      mounted = false;
    };
  }, [nav]);

  async function handleSaveAndContinue() {
    if (!user) {
      setError("Please sign in first");
      return;
    }

    setError(null);
    setSaving(true);

    try {
      const payload = {
        user_id: user.id,
        output_language: outputLang,
        code_language: codeLang,
        audio_language: audioLang,
      };

      const { error: upsertError } = await supabase
        .from("settings")
        .upsert(payload, { 
          onConflict: "user_id",
          returning: "minimal" 
        });

      if (upsertError) throw upsertError;

      // Navigate to role selection
      nav("/role", { replace: true });
    } catch (err) {
      console.error("Error saving settings:", err);
      setError(err.message || "Failed to save settings. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#0a0a0a] via-[#0f0f0f] to-[#1a1a1a] text-white">
        <div className="text-center">
          <div className="relative w-16 h-16 mx-auto mb-4">
            <div className="absolute inset-0 border-4 border-blue-500/30 rounded-full"></div>
            <div className="absolute inset-0 border-4 border-transparent border-t-blue-500 rounded-full animate-spin"></div>
          </div>
          <p className="text-gray-300">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#0a0a0a] via-[#0f0f0f] to-[#1a1a1a] text-white p-6">
      <GlassCard className="w-[520px]">
        <h1 className="text-4xl font-bold text-center mb-4 bg-gradient-to-r from-blue-300 to-purple-400 bg-clip-text text-transparent">
          Tailor InterviewCoder
        </h1>
        <p className="text-gray-300 text-center mb-6">Choose default languages and code preferences.</p>

        {/* Error Message */}
        {error && (
          <div className="mb-6 bg-red-500/10 border border-red-500/50 rounded-xl p-3">
            <p className="text-red-400 text-sm text-center">{error}</p>
          </div>
        )}

        <div className="space-y-4">
          <div>
            <label className="text-sm mb-1 block font-medium">Output Language</label>
            <select 
              value={outputLang} 
              onChange={(e) => setOutputLang(e.target.value)}
              className="w-full bg-black/40 border border-white/10 p-3 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
              disabled={saving}
            >
              {languages.map(l => <option key={l} value={l}>{l}</option>)}
            </select>
          </div>

          <div>
            <label className="text-sm mb-1 block font-medium">Programming Language</label>
            <select 
              value={codeLang} 
              onChange={(e) => setCodeLang(e.target.value)}
              className="w-full bg-black/40 border border-white/10 p-3 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
              disabled={saving}
            >
              {programmingLanguages.map(l => <option key={l} value={l}>{l}</option>)}
            </select>
          </div>

          <div>
            <label className="text-sm mb-1 block font-medium">Meeting Audio Language</label>
            <select 
              value={audioLang} 
              onChange={(e) => setAudioLang(e.target.value)}
              className="w-full bg-black/40 border border-white/10 p-3 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
              disabled={saving}
            >
              {languages.map(l => <option key={l} value={l}>{l}</option>)}
            </select>
          </div>
        </div>

        <button 
          onClick={handleSaveAndContinue}
          disabled={saving}
          className={`mt-8 w-full p-4 rounded-xl font-semibold transition shadow-lg ${
            saving
              ? "bg-gray-600 cursor-not-allowed"
              : "bg-gradient-to-r from-blue-500 to-purple-600 hover:shadow-xl hover:shadow-blue-500/50"
          }`}
        >
          {saving ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              Saving...
            </span>
          ) : (
            "Save & Continue"
          )}
        </button>
      </GlassCard>
    </div>
  );
}