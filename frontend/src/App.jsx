// src/App.jsx — OVERLAY-FIRST (FINAL)
import React, { useEffect, useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useNavigate
} from "react-router-dom";
import { supabase } from "./utils/supabase";

// Auth Pages
import AuthScreen from "./pages/auth/AuthScreen";
import SignUpScreen from "./pages/auth/SignUpScreen";
import ForgotPasswordScreen from "./pages/auth/ForgotPasswordScreen";

// Onboarding
import TailorScreen from "./screens/TailorScreen";
import RoleSelectScreen from "./pages/RoleSelectScreen";
import FinalScreen from "./screens/FinalScreen";

// Role Details
import StudentDetailsScreen from "./components/student/StudentDetailsScreen";
import JobDetailsScreen from "./components/job/JobDetailsScreen";
import CuriousDetailsScreen from "./components/curious/CuriousDetailsScreen";
import ProfessionalDetailsScreen from "./components/professional/ProfessionalDetailsScreen";

// Overlay (loaded only by overlay window)
import OverlayBar from "./components/OverlayBar";

/* ------------------------------------------------------------------ */
/* AUTH GUARD — only checks login */
/* ------------------------------------------------------------------ */
function RequireAuth({ children }) {
  const [checking, setChecking] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!mounted) return;

      if (!session) {
        navigate("/", { replace: true });
      } else {
        setChecking(false);
      }
    });

    return () => {
      mounted = false;
    };
  }, [navigate]);

  if (checking) {
    return (
      <div className="min-h-screen bg-neutral-950 flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
      </div>
    );
  }

  return children;
}

/* ------------------------------------------------------------------ */
/* AUTH REDIRECT — overlay-first logic */
/* ------------------------------------------------------------------ */
function AuthRedirect({ children }) {
  const navigate = useNavigate();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let mounted = true;

    async function check() {
      const { data: { session } } = await supabase.auth.getSession();
      if (!mounted) return;

      if (!session) {
        setChecking(false);
        return;
      }

      // User is logged in → check onboarding state
      const { data: settings } = await supabase
        .from("settings")
        .select("id")
        .eq("user_id", session.user.id)
        .maybeSingle();

      if (!mounted) return;

      if (!settings) {
        navigate("/tailor", { replace: true });
      } else {
        // Onboarding done → main app never opens
        navigate("/overlay-ghost", { replace: true });
      }
    }

    check();
    return () => {
      mounted = false;
    };
  }, [navigate]);

  if (checking) {
    return (
      <div className="min-h-screen bg-neutral-950 flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
      </div>
    );
  }

  return children;
}

/* ------------------------------------------------------------------ */
/* ROUTES */
/* ------------------------------------------------------------------ */
function AppRoutes() {
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") window.location.href = "/";
    });

    return () => data.subscription.unsubscribe();
  }, []);

  return (
    <Routes>
      {/* ---------- AUTH ---------- */}
      <Route path="/" element={<AuthRedirect><AuthScreen /></AuthRedirect>} />
      <Route path="/signup" element={<AuthRedirect><SignUpScreen /></AuthRedirect>} />
      <Route path="/forgot" element={<AuthRedirect><ForgotPasswordScreen /></AuthRedirect>} />

      {/* ---------- OVERLAY (NO GUARDS EVER) ---------- */}
      <Route path="/overlay" element={<OverlayBar />} />

      {/* Dummy route — used to keep main window empty */}
      <Route path="/overlay-ghost" element={<div />} />

      {/* ---------- ONBOARDING (NEW USERS ONLY) ---------- */}
      <Route
        path="/tailor"
        element={
          <RequireAuth>
            <TailorScreen />
          </RequireAuth>
        }
      />

      <Route
        path="/role"
        element={
          <RequireAuth>
            <RoleSelectScreen />
          </RequireAuth>
        }
      />

      <Route
        path="/final"
        element={
          <RequireAuth>
            <FinalScreen />
          </RequireAuth>
        }
      />

      {/* ---------- ROLE DETAILS ---------- */}
      <Route path="/role/student" element={<RequireAuth><StudentDetailsScreen /></RequireAuth>} />
      <Route path="/role/job" element={<RequireAuth><JobDetailsScreen /></RequireAuth>} />
      <Route path="/role/curious" element={<RequireAuth><CuriousDetailsScreen /></RequireAuth>} />
      <Route path="/role/professional" element={<RequireAuth><ProfessionalDetailsScreen /></RequireAuth>} />

      {/* ---------- FALLBACK ---------- */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
