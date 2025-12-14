// src/pages/RoleSelectScreen.jsx
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../utils/supabase";
import GlassCard from "../components/GlassCard";

export default function RoleSelectScreen() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    async function checkAuth() {
      try {
        const { data: { user }, error } = await supabase.auth.getUser();
        
        if (!mounted) return;

        if (error || !user) {
          navigate("/", { replace: true });
          return;
        }

        // Check if user already has a profile (completed onboarding)
        const { data: profileData } = await supabase
          .from("profiles")
          .select("*")
          .eq("user_id", user.id)
          .maybeSingle();

        if (!mounted) return;

        if (profileData) {
          // Already completed onboarding
          navigate("/final", { replace: true });
          return;
        }

        setLoading(false);
      } catch (err) {
        console.error("Error checking auth:", err);
        if (mounted) {
          navigate("/", { replace: true });
        }
      }
    }

    checkAuth();

    return () => {
      mounted = false;
    };
  }, [navigate]);

  const roles = [
    {
      title: "Looking for a job",
      path: "/role/job",
      description: "Preparing for job interviews",
      gradient: "from-blue-400 to-cyan-500",
      icon: "💼"
    },
    {
      title: "Student",
      path: "/role/student",
      description: "Campus recruiting & internships",
      gradient: "from-yellow-400 to-orange-500",
      icon: "🎓"
    },
    {
      title: "Professional",
      path: "/role/professional",
      description: "Senior & leadership roles",
      gradient: "from-pink-400 to-purple-500",
      icon: "👔"
    },
    {
      title: "Curious",
      path: "/role/curious",
      description: "Exploring & learning",
      gradient: "from-purple-400 to-pink-500",
      icon: "🔍"
    },
  ];

  if (loading) {
    return (
      <div className="w-screen h-screen bg-gradient-to-br from-neutral-950 via-neutral-900 to-neutral-950 flex items-center justify-center">
        <div className="text-center">
          <div className="relative w-16 h-16 mx-auto mb-4">
            <div className="absolute inset-0 border-4 border-blue-500/30 rounded-full"></div>
            <div className="absolute inset-0 border-4 border-transparent border-t-blue-500 rounded-full animate-spin"></div>
          </div>
          <p className="text-white">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-screen h-screen bg-gradient-to-br from-neutral-950 via-neutral-900 to-neutral-950 flex items-center justify-center p-6">
      <GlassCard className="max-w-4xl w-full">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold text-white mb-3 bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
            Which one fits you best?
          </h1>
          <p className="text-gray-400 text-lg">
            InterviewCoder adapts to you and your interview style
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {roles.map((role) => (
            <button
              key={role.title}
              onClick={() => navigate(role.path)}
              className="group relative p-8 rounded-2xl bg-white/5 border border-white/10 
                         hover:bg-white/10 hover:border-white/20 transition-all duration-300
                         hover:scale-[1.02] hover:shadow-2xl"
            >
              <div className="flex items-start gap-4">
                <div className="text-4xl">{role.icon}</div>
                <div className="flex-1 text-left">
                  <h2 className={`text-2xl font-bold mb-2 bg-gradient-to-r ${role.gradient} bg-clip-text text-transparent group-hover:scale-105 transition-transform`}>
                    {role.title}
                  </h2>
                  <p className="text-gray-400 text-sm">
                    {role.description}
                  </p>
                </div>
              </div>
              
              <div className="absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </div>
            </button>
          ))}
        </div>
      </GlassCard>
    </div>
  );
}