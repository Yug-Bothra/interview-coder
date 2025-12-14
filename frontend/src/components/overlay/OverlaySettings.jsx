import React, { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/tauri";
import { supabase } from "../../utils/supabase";

export default function OverlaySettings({ onClose }) {
  const [user, setUser] = useState(null);
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUserAndSettings();
  }, []);

  async function loadUserAndSettings() {
    try {
      const { data: { user: currentUser } } = await supabase.auth.getUser();
      setUser(currentUser);

      if (currentUser) {
        const { data } = await supabase
          .from("settings")
          .select("*")
          .eq("user_id", currentUser.id)
          .maybeSingle();

        if (data) {
          setSettings(data);
        }
      }
    } catch (err) {
      console.error("Error loading settings:", err);
    } finally {
      setLoading(false);
    }
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    window.location.href = "/";
  }

  if (loading) {
    return (
      <div className="absolute right-0 top-16 w-[320px] rounded-2xl bg-neutral-900/98 backdrop-blur-xl border border-white/10 shadow-2xl text-white text-sm overflow-hidden z-[99999]">
        <div className="p-4 text-center text-gray-400">Loading...</div>
      </div>
    );
  }

  return (
    <div className="absolute right-0 top-16 w-[320px] rounded-2xl bg-neutral-900/98 backdrop-blur-xl border border-white/10 shadow-2xl text-white text-sm overflow-hidden z-[99999]">

      {/* Header */}
      <div className="px-5 py-4 border-b border-white/10">
        <h3 className="font-semibold text-base text-white">Settings</h3>
      </div>

      <div className="px-5 py-4 space-y-5">

        {/* Output Language */}
        <SettingSelect
          label="Output Language"
          value={settings?.output_language || "English"}
          options={["English", "Hindi", "Spanish", "French", "German"]}
        />

        {/* Code Language */}
        <SettingSelect
          label="Code Language"
          value={settings?.code_language || "TypeScript"}
          options={["TypeScript", "JavaScript", "Python", "C++", "Java", "Go"]}
        />

        {/* Meeting Audio Language */}
        <SettingSelect
          label="Meeting Audio Language"
          value={settings?.audio_language || "English"}
          options={["English (recommended)", "Hindi", "Spanish"]}
        />

        {/* Shortcuts Section */}
        <div className="pt-3 border-t border-white/10">
          <div className="text-xs text-gray-400 mb-3 uppercase tracking-wide">Shortcuts</div>
          <div className="space-y-2">
            <ShortcutRow label="Ask AI" keys={["Ctrl", "Enter"]} />
            <ShortcutRow label="Start Over" keys={["Ctrl", "G"]} />
            <ShortcutRow label="Screenshot" keys={["Ctrl", "H"]} />
            <ShortcutRow label="Show/Hide" keys={["Ctrl", "B"]} />
          </div>
        </div>

        {/* Move Section */}
        <div className="pt-3 border-t border-white/10">
          <div className="text-xs text-gray-400 mb-3 uppercase tracking-wide">Move</div>
          <div className="space-y-2">
            <ShortcutRow label="Move Up" keys={["Ctrl", "Up"]} />
            <ShortcutRow label="Move Left" keys={["Ctrl", "Left"]} />
            <ShortcutRow label="Move Down" keys={["Ctrl", "Down"]} />
            <ShortcutRow label="Move Right" keys={["Ctrl", "Right"]} />
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="px-5 py-4 border-t border-white/10 space-y-2 bg-neutral-900/50">
        <button className="w-full py-2.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 transition-colors text-sm font-medium">
          Dashboard
        </button>

        <button className="w-full py-2.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 transition-colors text-sm font-medium">
          Tutorial
        </button>

        {user && (
          <div className="text-xs text-gray-400 pt-2 truncate">
            Logged in as {user.email}
          </div>
        )}

        <div className="flex gap-2 pt-3">
          <button
            onClick={handleLogout}
            className="flex-1 py-2.5 rounded-lg bg-red-600/90 hover:bg-red-600 transition-colors text-sm font-medium"
          >
            Log out
          </button>

          <button
            onClick={() => invoke("close_app")}
            className="flex-1 py-2.5 rounded-lg bg-neutral-700 hover:bg-neutral-600 transition-colors text-sm font-medium"
          >
            Quit
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Sub Components ---------------- */

function SettingSelect({ label, value, options }) {
  return (
    <div className="space-y-2">
      <label className="text-xs text-gray-300 font-medium">{label}</label>
      <select 
        value={value}
        className="w-full px-3 py-2.5 rounded-lg bg-neutral-800/80 border border-white/10 focus:outline-none focus:ring-2 focus:ring-blue-500/50 text-white text-sm"
      >
        {options.map((o) => (
          <option key={o} value={o}>{o}</option>
        ))}
      </select>
    </div>
  );
}

function ShortcutRow({ label, keys }) {
  return (
    <div className="flex items-center justify-between py-1.5">
      <span className="text-gray-300 text-xs">{label}</span>
      <div className="flex gap-1">
        {keys.map((k) => (
          <kbd
            key={k}
            className="px-2 py-1 rounded bg-neutral-800 border border-neutral-700 text-amber-400 text-xs font-mono"
          >
            {k}
          </kbd>
        ))}
      </div>
    </div>
  );
}