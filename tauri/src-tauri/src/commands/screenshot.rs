use std::{env, process::Command, thread, time::Duration, fs};
use tauri::{AppHandle, Manager};
use base64::{Engine as _, engine::general_purpose};

#[tauri::command]
pub async fn capture_screenshot(app: AppHandle) -> Result<String, String> {
    let overlay = app
        .get_window("overlay")
        .ok_or_else(|| "Overlay window not found".to_string())?;

    // Hide overlay before screenshot
    overlay.hide().map_err(|e| e.to_string())?;

    // Wait for hide to take effect
    thread::sleep(Duration::from_millis(150));

    // Prepare screenshot path
    let mut path = env::temp_dir();
    path.push("interviewcoder_capture.png");

    // Take screenshot using PowerShell
    let powershell_cmd = format!(
        r#"Add-Type -AssemblyName System.Windows.Forms;
           Add-Type -AssemblyName System.Drawing;
           $screen = [System.Windows.Forms.Screen]::PrimaryScreen;
           $bounds = $screen.Bounds;
           $bitmap = New-Object System.Drawing.Bitmap($bounds.Width, $bounds.Height);
           $graphics = [System.Drawing.Graphics]::FromImage($bitmap);
           $graphics.CopyFromScreen($bounds.Location, [System.Drawing.Point]::Empty, $bounds.Size);
           $bitmap.Save('{}', [System.Drawing.Imaging.ImageFormat]::Png);
           $graphics.Dispose();
           $bitmap.Dispose();"#,
        path.display()
    );

    let result = Command::new("powershell")
        .args(["-NoProfile", "-Command", &powershell_cmd])
        .output();

    // Show overlay again
    thread::sleep(Duration::from_millis(150));
    overlay.show().map_err(|e| e.to_string())?;

    match result {
        Ok(output) if output.status.success() => {
            // Read the file and convert to base64
            match fs::read(&path) {
                Ok(bytes) => {
                    let base64_str = general_purpose::STANDARD.encode(&bytes);
                    Ok(base64_str)
                }
                Err(e) => Err(format!("Failed to read screenshot: {}", e))
            }
        }
        Ok(output) => {
            let stderr = String::from_utf8_lossy(&output.stderr);
            Err(format!("Screenshot failed: {}", stderr))
        }
        Err(e) => Err(format!("Failed to execute screenshot command: {}", e)),
    }
}