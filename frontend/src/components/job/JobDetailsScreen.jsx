// src/components/job/JobDetailsScreen.jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../../utils/supabase";
import GlassCard from "../GlassCard";

export default function JobDetailsScreen() {
  const [selectedRole, setSelectedRole] = useState(null);
  const [selectedEducation, setSelectedEducation] = useState(null);
  const [selectedSource, setSelectedSource] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const nav = useNavigate();

  const roles = [
    "Software Engineer",
    "Product Manager",
    "Data Scientist",
    "UX Designer",
  ];

  const education = [
    "High School",
    "Bachelor's Degree",
    "Master's Degree",
    "PhD",
  ];

  const sources = [
    "Google",
    "LinkedIn",
    "YouTube",
    "Email",
    "Word of mouth",
  ];

  const canContinue = selectedRole && selectedEducation && selectedSource;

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
        role_type: "job",
        field1: selectedRole,
        field2: selectedEducation,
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
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
              Tell Us More
            </h1>
            <p className="text-gray-300 text-lg">
              We'll tailor interview guidance to your goals
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-500/10 border border-red-500/50 rounded-xl p-4">
              <p className="text-red-400 text-sm">{error}</p>
            </div>
          )}

          {/* Target Role */}
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-gray-100">
              What type of role are you targeting?
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {roles.map((role) => (
                <button
                  key={role}
                  onClick={() => setSelectedRole(role)}
                  className={`px-6 py-4 rounded-xl border transition-all duration-200 font-medium ${
                    selectedRole === role
                      ? "bg-blue-500 border-blue-400 text-white shadow-lg shadow-blue-500/50"
                      : "bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20"
                  }`}
                >
                  {role}
                </button>
              ))}
            </div>
          </div>

          {/* Education Level */}
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-gray-100">
              Education level
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {education.map((edu) => (
                <button
                  key={edu}
                  onClick={() => setSelectedEducation(edu)}
                  className={`px-6 py-4 rounded-xl border transition-all duration-200 font-medium ${
                    selectedEducation === edu
                      ? "bg-blue-500 border-blue-400 text-white shadow-lg shadow-blue-500/50"
                      : "bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20"
                  }`}
                >
                  {edu}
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
                      ? "bg-blue-500 border-blue-400 text-white shadow-lg shadow-blue-500/50"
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
                ? "bg-gradient-to-r from-blue-500 to-purple-600 hover:shadow-xl hover:shadow-blue-500/50"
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