#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod commands;

use tauri::Manager;

fn main() {
    // Load .env file
    dotenv::dotenv().ok();

    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![
            commands::window::toggle_overlay,
            commands::window::show_overlay,
            commands::window::hide_overlay,
            commands::window::minimize_window,
            commands::window::toggle_maximize,
            commands::window::close_app,
            commands::window::center_overlay,
            commands::screenshot::capture_screenshot,
            commands::api::send_to_openai,
        ])
        .setup(|app| {
            // Register global shortcuts
            commands::shortcuts::register(app)?;

            // Show overlay window on startup
            if let Some(overlay) = app.get_window("overlay") {
                // Position at top center of screen
                if let Ok(monitor) = overlay.current_monitor() {
                    if let Some(monitor) = monitor {
                        let screen_size = monitor.size();
                        let window_width = 920;
                        
                        // Calculate center position (top of screen)
                        let x = (screen_size.width as i32 - window_width) / 2;
                        let y = 20; // 20px from top
                        
                        let _ = overlay.set_position(tauri::LogicalPosition::new(x, y));
                    }
                }
                
                let _ = overlay.show();

                // On Windows, make overlay invisible to screen capture
                #[cfg(target_os = "windows")]
                {
                    use windows::Win32::Foundation::HWND;
                    use windows::Win32::UI::WindowsAndMessaging::{
                        SetWindowLongPtrW, GetWindowLongPtrW,
                        GWL_EXSTYLE, WS_EX_LAYERED, WS_EX_TOOLWINDOW, WS_EX_NOACTIVATE,
                    };

                    if let Ok(hwnd) = overlay.hwnd() {
                        unsafe {
                            let hwnd = HWND(hwnd.0 as _);
                            let ex_style = GetWindowLongPtrW(hwnd, GWL_EXSTYLE);

                            // Make it:
                            // - Tool window (not in taskbar)
                            // - Layered (for transparency)
                            // - NoActivate (won't take focus)
                            // Note: Removing WS_EX_TRANSPARENT to allow click-through when needed
                            SetWindowLongPtrW(
                                hwnd,
                                GWL_EXSTYLE,
                                ex_style
                                    | WS_EX_LAYERED.0 as isize
                                    | WS_EX_TOOLWINDOW.0 as isize
                                    | WS_EX_NOACTIVATE.0 as isize,
                            );
                        }
                    }
                }
            }

            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running InterviewCoder");
}