// src/components/professional/ProfessionalDetailsScreen.jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../../utils/supabase";
import GlassCard from "../GlassCard";

export default function ProfessionalDetailsScreen() {
  const [selectedRole, setSelectedRole] = useState(null);
  const [selectedExperience, setSelectedExperience] = useState(null);
  const [selectedSource, setSelectedSource] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const nav = useNavigate();

  const roles = [
    "Senior Engineer",
    "Engineering Manager",
    "Director",
    "VP / C-Level",
  ];

  const experience = [
    "3-5 years",
    "5-10 years",
    "10-15 years",
    "15+ years",
  ];

  const sources = [
    "Google",
    "LinkedIn",
    "YouTube",
    "Email",
    "Word of mouth",
  ];

  const canContinue = selectedRole && selectedExperience && selectedSource;

  async function handleContinue() {
    if (!canContinue) return;

    setError(null);
    setSaving(true);

    try {
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      
      if (userError) throw userError;
      if (!user) throw new Error("Not authenticated");

      const payload = {
        user_id: user.id,
        role_type: "professional",
        field1: selectedRole,
        field2: selectedExperience,
        field3: selectedSource,
      };

      const { error: upsertError } = await supabase
        .from("profiles")
        .upsert(payload, { 
          onConflict: "user_id",
          returning: "minimal" 
        });

      if (upsertError) throw upsertError;

      nav("/final");
    } catch (err) {
      console.error("Error saving profile:", err);
      setError(err.message || "Failed to save profile. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-neutral-950 via-neutral-900 to-neutral-950 text-white py-10 px-6">
      <GlassCard className="w-full max-w-[850px] max-h-[85vh] overflow-y-auto">
        <div className="space-y-6">
          {/* Header */}
          <div className="text-center space-y-2">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-pink-400 to-purple-500 bg-clip-text text-transparent">
              Professional Details
            </h1>
            <p className="text-gray-300 text-lg">
              Prepare for senior and leadership interviews
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-500/10 border border-red-500/50 rounded-xl p-4">
              <p className="text-red-400 text-sm">{error}</p>
            </div>
          )}

          {/* Target Role Level */}
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-gray-100">
              Target role level
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {roles.map((role) => (
                <button
                  key={role}
                  onClick={() => setSelectedRole(role)}
                  className={`px-6 py-4 rounded-xl border transition-all duration-200 font-medium ${
                    selectedRole === role
                      ? "bg-pink-500 border-pink-400 text-white shadow-lg shadow-pink-500/50"
                      : "bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20"
                  }`}
                >
                  {role}
                </button>
              ))}
            </div>
          </div>

          {/* Years of Experience */}
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-gray-100">
              Years of experience
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {experience.map((exp) => (
                <button
                  key={exp}
                  onClick={() => setSelectedExperience(exp)}
                  className={`px-6 py-4 rounded-xl border transition-all duration-200 font-medium ${
                    selectedExperience === exp
                      ? "bg-pink-500 border-pink-400 text-white shadow-lg shadow-pink-500/50"
                      : "bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20"
                  }`}
                >
                  {exp}
                </button>
              ))}
            </div>
          </div>

          {/* Source */}
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-gray-100">
              How did you hear about InterviewCoder?
            </h3>
            <div className="flex flex-wrap gap-3">
              {sources.map((source) => (
                <button
                  key={source}
                  onClick={() => setSelectedSource(source)}
                  className={`px-6 py-3 rounded-xl border transition-all duration-200 font-medium ${
                    selectedSource === source
                      ? "bg-pink-500 border-pink-400 text-white shadow-lg shadow-pink-500/50"
                      : "bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20"
                  }`}
                >
                  {source}
                </button>
              ))}
            </div>
          </div>

          {/* Continue Button */}
          <button
            onClick={handleContinue}
            disabled={!canContinue || saving}
            className={`w-full p-4 rounded-xl font-semibold text-lg transition-all duration-200 ${
              canContinue && !saving
                ? "bg-gradient-to-r from-pink-500 to-purple-600 hover:shadow-xl hover:shadow-pink-500/50"
                : "bg-gray-600 cursor-not-allowed text-gray-400"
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
              "Continue"
            )}
          </button>
        </div>
      </GlassCard>
    </div>
  );
}