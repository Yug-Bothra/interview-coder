import { invoke } from "@tauri-apps/api/tauri";
import { supabase } from "../utils/supabase";

export async function solveWithGPT(prompt) {
  try {
    // Get user context for better responses
    const { data: { user } } = await supabase.auth.getUser();
    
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
        settingsContext = `Language: ${settings.code_language}, Style: ${settings.response_style || 'short'}`;
      }
    }

    // Call Rust backend to send to OpenAI
    const response = await invoke("send_to_openai", {
      prompt,
      userRole,
      settings: settingsContext,
    });

    return response;
  } catch (err) {
    console.error("GPT error:", err);
    return "Failed to get response from AI. Please check your API key.";
  }
}