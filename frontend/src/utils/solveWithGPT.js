import { invoke } from "@tauri-apps/api/tauri";
import { supabase } from "./supabase";

export async function solveWithGPT(prompt, imageBase64 = null) {
  try {
    // Get user context for better responses
    const {
      data: { user },
    } = await supabase.auth.getUser();

    let userRole = null;
    let settingsContext = null;

    if (user) {
      // Get profile
      const { data: profile } = await supabase
        .from("profiles")
        .select("role_type")
        .eq("user_id", user.id)
        .maybeSingle();

      if (profile) {
        userRole = profile.role_type;
      }

      // Get settings
      const { data: settings } = await supabase
        .from("settings")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();

      if (settings) {
        settingsContext = {
          output_language: settings.output_language || "English",
          code_language: settings.code_language || "Python",
        };
      }
    }

    // Call Rust backend to send to OpenAI
    const response = await invoke("send_to_openai", {
      prompt,
      imageBase64,
      userRole,
      settings: settingsContext ? JSON.stringify(settingsContext) : null,
    });

    return response;
  } catch (err) {
    console.error("GPT error:", err);
    throw new Error(err.message || "Failed to get response from AI. Please check your API key.");
  }
}