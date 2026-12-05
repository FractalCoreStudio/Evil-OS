use serde::{Deserialize, Serialize};
use tauri::{AppHandle, Emitter, Manager, WebviewUrl, WebviewWindow, WebviewWindowBuilder};

use crate::integrations::check_main;

#[derive(Clone, Copy, Deserialize)]
#[serde(rename_all = "snake_case")]
pub(crate) enum DesktopWidget {
    Clock,
    Timer,
}

impl DesktopWidget {
    fn window(self) -> (&'static str, &'static str, &'static str) {
        match self {
            Self::Clock => ("widget-clock", "Evil OS · Uhr", "index.html?widget=clock"),
            Self::Timer => ("widget-timer", "Evil OS · Fokus", "index.html?widget=timer"),
        }
    }
}

#[derive(Clone, Copy, Deserialize, Serialize)]
#[serde(rename_all = "snake_case")]
pub(crate) enum FocusAction {
    Connect,
    Toggle,
    Reset,
    PresetShort,
    PresetStandard,
    PresetLong,
}

#[derive(Clone, Deserialize, Serialize)]
pub(crate) struct FocusState {
    fm: u16,
    bm: u16,
    left: u32,
    act: bool,
    run: bool,
    brk: bool,
}

#[tauri::command]
pub(crate) async fn open_desktop_widget(
    window: WebviewWindow,
    app: AppHandle,
    widget: DesktopWidget,
) -> Result<(), String> {
    check_main(&window)?;
    let (label, title, route) = widget.window();
    if let Some(existing) = app.get_webview_window(label) {
        existing.show().map_err(|error| error.to_string())?;
        existing.unminimize().map_err(|error| error.to_string())?;
        return existing.set_focus().map_err(|error| error.to_string());
    }

    WebviewWindowBuilder::new(&app, label, WebviewUrl::App(route.into()))
        .title(title)
        .decorations(false)
        .inner_size(350.0, 205.0)
        .min_inner_size(220.0, 170.0)
        .center()
        .resizable(true)
        .build()
        .map(|_| ())
        .map_err(|error| error.to_string())
}

#[tauri::command]
pub(crate) fn desktop_focus_action(
    window: WebviewWindow,
    app: AppHandle,
    action: FocusAction,
) -> Result<(), String> {
    if window.label() != "widget-timer" {
        return Err("Diese Aktion gehört zum Fokus-Widget.".into());
    }
    app.emit_to("main", "evilos:focus-action", action)
        .map_err(|error| error.to_string())
}

#[tauri::command]
pub(crate) fn desktop_focus_state(
    window: WebviewWindow,
    app: AppHandle,
    state: FocusState,
) -> Result<(), String> {
    check_main(&window)?;
    app.emit_to("widget-timer", "evilos:focus-state", state)
        .map_err(|error| error.to_string())
}
