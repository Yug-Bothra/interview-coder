use tauri::{App, GlobalShortcutManager, Manager, Runtime};

pub fn register<R: Runtime>(app: &App<R>) -> tauri::Result<()> {
    let mut shortcuts = app.global_shortcut_manager();

    // Ctrl+B → Toggle overlay visibility
    {
        let handle = app.handle();
        shortcuts.register("Ctrl+B", move || {
            if let Some(overlay) = handle.get_window("overlay") {
                if let Ok(visible) = overlay.is_visible() {
                    let _ = if visible {
                        overlay.hide()
                    } else {
                        overlay.show()
                    };
                }
            }
        })?;
    }

    // Ctrl+H → Take screenshot (backend will emit event)
    {
        let handle = app.handle();
        shortcuts.register("Ctrl+H", move || {
            let _ = handle.emit_all("trigger:screenshot", ());
        })?;
    }

    // Ctrl+Enter → Solve/Send to AI
    {
        let handle = app.handle();
        shortcuts.register("Ctrl+Enter", move || {
            let _ = handle.emit_all("trigger:solve", ());
        })?;
    }

    Ok(())
}
