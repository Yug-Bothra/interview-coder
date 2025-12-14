// src/components/student/StudentDetailsScreen.jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../../utils/supabase";
import GlassCard from "../GlassCard";

export default function StudentDetailsScreen() {
  const [selectedRole, setSelectedRole] = useState(null);
  const [selectedYear, setSelectedYear] = useState(null);
  const [selectedSource, setSelectedSource] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const nav = useNavigate();

  const roles = [
    "Software Engineer Intern",
    "Product Manager Intern",
    "Data Science Intern",
    "Design Intern",
    "Business Analyst Intern",
    "Finance Intern",
  ];

  const years = ["Freshman", "Sophomore", "Junior", "Senior", "Graduate Student"];

  const sources = [
    "Google",
    "LinkedIn",
    "YouTube",
    "Email",
    "Twitter / X",
    "Word of mouth",
  ];

  const canContinue = selectedRole && selectedYear && selectedSource;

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
        role_type: "student",
        field1: selectedRole,
        field2: selectedYear,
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
            <h1 className="text-4xl font-bold bg-gradient-to-r from-yellow-400 to-orange-500 bg-clip-text text-transparent">
              Student Details
            </h1>
            <p className="text-gray-300 text-lg">
              Help us prepare you for campus recruiting and internships
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-500/10 border border-red-500/50 rounded-xl p-4">
              <p className="text-red-400 text-sm">{error}</p>
            </div>
          )}

          {/* Target Internship */}
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-gray-100">
              What internship are you targeting?
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {roles.map((role) => (
                <button
                  key={role}
                  onClick={() => setSelectedRole(role)}
                  className={`px-4 py-3 rounded-xl border transition-all duration-200 text-sm font-medium ${
                    selectedRole === role
                      ? "bg-yellow-500 border-yellow-400 text-black shadow-lg shadow-yellow-500/50"
                      : "bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20"
                  }`}
                >
                  {role}
                </button>
              ))}
            </div>
          </div>

          {/* Current Year */}
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-gray-100">
              Current year in school
            </h3>
            <div className="flex flex-wrap gap-3">
              {years.map((year) => (
                <button
                  key={year}
                  onClick={() => setSelectedYear(year)}
                  className={`px-6 py-3 rounded-xl border transition-all duration-200 font-medium ${
                    selectedYear === year
                      ? "bg-yellow-500 border-yellow-400 text-black shadow-lg shadow-yellow-500/50"
                      : "bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20"
                  }`}
                >
                  {year}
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
                      ? "bg-yellow-500 border-yellow-400 text-black shadow-lg shadow-yellow-500/50"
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
                ? "bg-gradient-to-r from-yellow-500 to-orange-500 hover:shadow-xl hover:shadow-yellow-500/50 text-black"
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