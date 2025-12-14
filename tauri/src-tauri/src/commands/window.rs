use tauri::{AppHandle, Window, Manager};

#[tauri::command]
pub fn toggle_overlay(app: AppHandle) -> Result<(), String> {
    if let Some(overlay) = app.get_window("overlay") {
        let visible = overlay.is_visible().map_err(|e| e.to_string())?;
        if visible {
            overlay.hide().map_err(|e| e.to_string())?;
        } else {
            overlay.show().map_err(|e| e.to_string())?;
        }
        Ok(())
    } else {
        Err("Overlay window not found".to_string())
    }
}

#[tauri::command]
pub fn show_overlay(app: AppHandle) -> Result<(), String> {
    if let Some(overlay) = app.get_window("overlay") {
        overlay.show().map_err(|e| e.to_string())?;
        Ok(())
    } else {
        Err("Overlay window not found".to_string())
    }
}

#[tauri::command]
pub fn hide_overlay(app: AppHandle) -> Result<(), String> {
    if let Some(overlay) = app.get_window("overlay") {
        overlay.hide().map_err(|e| e.to_string())?;
        Ok(())
    } else {
        Err("Overlay window not found".to_string())
    }
}

#[tauri::command]
pub fn minimize_window(window: Window) -> Result<(), String> {
    window.minimize().map_err(|e| e.to_string())
}

#[tauri::command]
pub fn toggle_maximize(window: Window) -> Result<(), String> {
    let is_max = window.is_maximized().map_err(|e| e.to_string())?;
    if is_max {
        window.unmaximize().map_err(|e| e.to_string())
    } else {
        window.maximize().map_err(|e| e.to_string())
    }
}

#[tauri::command]
pub fn close_app(app: AppHandle) {
    app.exit(0);
}

#[tauri::command]
pub fn center_overlay(app: AppHandle) -> Result<(), String> {
    if let Some(overlay) = app.get_window("overlay") {
        // Get current monitor
        if let Ok(Some(monitor)) = overlay.current_monitor() {
            let screen_size = monitor.size();
            let window_width = 920;
            let y_position = 20; // 20px from top
            
            // Calculate center X position
            let x = (screen_size.width as i32 - window_width) / 2;
            
            overlay.set_position(tauri::LogicalPosition::new(x, y_position))
                .map_err(|e| e.to_string())?;
            
            Ok(())
        } else {
            Err("Could not get monitor information".to_string())
        }
    } else {
        Err("Overlay window not found".to_string())
    }
}