mod desktop_widgets;
mod integrations;

use tauri::WebviewWindow;
use tauri_plugin_opener::OpenerExt;

#[tauri::command]
fn quit_app(app: tauri::AppHandle) {
    app.exit(0);
}

#[tauri::command]
fn set_always_on_top(window: WebviewWindow, on: bool) {
    let _ = window.set_always_on_top(on);
}

#[tauri::command]
fn minimize_window(window: WebviewWindow) {
    let _ = window.minimize();
}

#[tauri::command]
fn open_external(window: WebviewWindow, app: tauri::AppHandle, url: String) -> Result<(), String> {
    integrations::check_main(&window)?;
    let domains = [
        "notion.so",
        "notion.site",
        "gumroad.com",
        "spotify.com",
        "netflix.com",
        "youtube.com",
        "disneyplus.com",
        "primevideo.com",
        "twitch.tv",
        "mail.google.com",
        "discord.com",
        "web.whatsapp.com",
        "music.apple.com",
        "soundcloud.com",
    ];
    let url = integrations::allowed_url(Some(&url), &domains)
        .ok_or("Dieser Link wird von Evil OS nicht unterstützt.")?;
    app.opener()
        .open_url(url, None::<&str>)
        .map_err(|_| "Der Link konnte nicht geöffnet werden.".into())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![
            quit_app,
            set_always_on_top,
            minimize_window,
            open_external,
            desktop_widgets::open_desktop_widget,
            desktop_widgets::desktop_focus_action,
            desktop_widgets::desktop_focus_state,
            integrations::integration_snapshot,
            integrations::integration_forget,
        ])
        .run(tauri::generate_context!())
        .expect("Fehler beim Starten von Evil OS");
}
