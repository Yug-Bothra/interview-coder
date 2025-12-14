use reqwest::Client;
use serde_json::{json, Value};
use std::time::Duration;

#[tauri::command]
pub async fn send_to_openai(
    prompt: String,
    image_base64: Option<String>,
    user_role: Option<String>,
    settings: Option<String>
) -> Result<String, String> {
    // Get API key from environment
    let api_key = std::env::var("OPENAI_API_KEY")
        .map_err(|_| "OPENAI_API_KEY not found in environment".to_string())?;

    // Build system prompt based on user context
    let mut system_prompt = "You are an invisible interview assistant. Provide concise, interview-ready answers optimized for quick reading during live interviews. ".to_string();
    
    if let Some(role) = user_role {
        system_prompt.push_str(&format!("User is a {}. ", role));
    }
    
    if let Some(prefs) = settings {
        if let Ok(settings_obj) = serde_json::from_str::<Value>(&prefs) {
            if let Some(lang) = settings_obj.get("output_language").and_then(|v| v.as_str()) {
                system_prompt.push_str(&format!("Respond in {}. ", lang));
            }
            if let Some(code_lang) = settings_obj.get("code_language").and_then(|v| v.as_str()) {
                system_prompt.push_str(&format!("For code, prefer {}. ", code_lang));
            }
        }
    }
    
    system_prompt.push_str("Keep responses short, clear, and actionable. Format code with proper syntax. Use bullet points for lists.");

    // Create HTTP client with timeout
    let client = Client::builder()
        .timeout(Duration::from_secs(60))
        .build()
        .map_err(|e| format!("Failed to create HTTP client: {}", e))?;

    // Build messages array
    let mut messages = vec![
        json!({
            "role": "system",
            "content": system_prompt
        })
    ];

    // Choose model based on whether image is included
    let model = if image_base64.is_some() {
        "gpt-4o"  // Vision model
    } else {
        "gpt-4o-mini"  // Text-only model
    };

    // If image is provided, use vision model
    if let Some(img_base64) = image_base64 {
        messages.push(json!({
            "role": "user",
            "content": [
                {
                    "type": "text",
                    "text": prompt
                },
                {
                    "type": "image_url",
                    "image_url": {
                        "url": format!("data:image/png;base64,{}", img_base64),
                        "detail": "high"
                    }
                }
            ]
        }));
    } else {
        messages.push(json!({
            "role": "user",
            "content": prompt
        }));
    }

    // Make request to OpenAI
    let response = client
        .post("https://api.openai.com/v1/chat/completions")
        .bearer_auth(&api_key)
        .json(&json!({
            "model": model,
            "temperature": 0.3,
            "max_tokens": 1000,
            "messages": messages
        }))
        .send()
        .await
        .map_err(|e| format!("API request failed: {}", e))?;

    // Check response status
    if !response.status().is_success() {
        let status = response.status();
        let error_text = response.text().await.unwrap_or_default();
        return Err(format!("API error {}: {}", status, error_text));
    }

    // Parse JSON response
    let body: Value = response
        .json()
        .await
        .map_err(|e| format!("Failed to parse response: {}", e))?;

    // Extract the AI response
    let content = body["choices"][0]["message"]["content"]
        .as_str()
        .unwrap_or("No response received")
        .to_string();

    Ok(content)
}