use std::time::Duration;

use keyring::{Entry, Error as KeyringError};
use reqwest::{redirect::Policy, Client, RequestBuilder, StatusCode, Url};
use serde::Serialize;
use serde_json::{json, Value};
use tauri::WebviewWindow;

const KEYRING_SERVICE: &str = "studio.fractalcore.evilos";
const STORAGE_ERROR: &str = "Der System-Schlüsselbund ist nicht verfügbar.";
const RESPONSE_ERROR: &str = "Der Dienst hat ein unerwartetes Datenformat zurückgegeben.";

#[derive(Serialize)]
pub(crate) struct Snapshot {
    items: Vec<Record>,
    more: bool,
}

#[derive(Serialize)]
struct Record {
    title: String,
    url: Option<String>,
}

enum Provider {
    Notion,
    Gumroad,
}

impl Provider {
    fn parse(name: &str) -> Result<Self, String> {
        match name {
            "notion" => Ok(Self::Notion),
            "gumroad" => Ok(Self::Gumroad),
            _ => Err("Unbekannter Dienst.".into()),
        }
    }

    fn keyring_entry(&self) -> Result<Entry, String> {
        let account = match self {
            Self::Notion => "integration-notion",
            Self::Gumroad => "integration-gumroad",
        };
        Entry::new(KEYRING_SERVICE, account).map_err(|_| STORAGE_ERROR.into())
    }

    async fn snapshot(&self, token: &str) -> Result<Snapshot, String> {
        let client = Client::builder()
            .timeout(Duration::from_secs(12))
            .redirect(Policy::none())
            .build()
            .map_err(|_| "Der Netzwerkclient konnte nicht gestartet werden.")?;

        match self {
            Self::Notion => {
                let body = request_json(
                    client
                        .post("https://api.notion.com/v1/search")
                        .header("Notion-Version", "2025-09-03")
                        .bearer_auth(token)
                        .json(&json!({
                            "page_size": 20,
                            "filter": {"property": "object", "value": "page"},
                            "sort": {"direction": "descending", "timestamp": "last_edited_time"}
                        })),
                )
                .await?;
                let pages = body["results"].as_array().ok_or(RESPONSE_ERROR)?;
                Ok(Snapshot {
                    items: pages.iter().map(notion_record).collect(),
                    more: body["has_more"].as_bool().unwrap_or(false),
                })
            }
            Self::Gumroad => {
                let body = request_json(
                    client
                        .get("https://api.gumroad.com/v2/products")
                        .bearer_auth(token),
                )
                .await?;
                if body["success"].as_bool() != Some(true) {
                    return Err("Gumroad hat den Zugriff auf Produkte abgelehnt.".into());
                }
                let products = body["products"].as_array().ok_or(RESPONSE_ERROR)?;
                Ok(Snapshot {
                    items: products.iter().take(20).map(gumroad_record).collect(),
                    more: products.len() > 20
                        || body["next_page_key"].is_string()
                        || body["next_page_url"].is_string(),
                })
            }
        }
    }
}

fn notion_record(page: &Value) -> Record {
    let title: String = page["properties"]
        .as_object()
        .and_then(|properties| {
            properties
                .values()
                .find(|property| property["type"] == "title")
        })
        .and_then(|property| property["title"].as_array())
        .into_iter()
        .flatten()
        .filter_map(|text| text["plain_text"].as_str())
        .collect();
    Record {
        title: if title.trim().is_empty() {
            "Ohne Titel".into()
        } else {
            title
        },
        url: allowed_url(page["url"].as_str(), &["notion.so", "notion.site"]),
    }
}

fn gumroad_record(product: &Value) -> Record {
    Record {
        title: product["name"]
            .as_str()
            .unwrap_or("Unbenanntes Produkt")
            .into(),
        url: allowed_url(
            product["short_url"]
                .as_str()
                .or_else(|| product["url"].as_str()),
            &["gumroad.com"],
        ),
    }
}

pub(crate) fn allowed_url(value: Option<&str>, domains: &[&str]) -> Option<String> {
    let url = Url::parse(value?).ok()?;
    let host = url.host_str()?;
    let allowed = domains.iter().any(|domain| {
        host == *domain
            || host
                .strip_suffix(domain)
                .is_some_and(|prefix| prefix.ends_with('.'))
    });
    (url.scheme() == "https"
        && url.username().is_empty()
        && url.password().is_none()
        && url.port().is_none()
        && allowed)
        .then(|| url.to_string())
}

async fn request_json(request: RequestBuilder) -> Result<Value, String> {
    let response = request
        .send()
        .await
        .map_err(|_| "Der Dienst ist gerade nicht erreichbar.")?;
    match response.status() {
        StatusCode::UNAUTHORIZED | StatusCode::FORBIDDEN => {
            return Err("API-Token oder Leseberechtigung prüfen.".into());
        }
        StatusCode::TOO_MANY_REQUESTS => {
            return Err("Der Dienst begrenzt gerade Anfragen. Versuche es später erneut.".into());
        }
        status if !status.is_success() => {
            return Err(format!(
                "Der Dienst antwortete mit HTTP {}.",
                status.as_u16()
            ));
        }
        _ => {}
    }
    response.json().await.map_err(|_| RESPONSE_ERROR.into())
}

pub(crate) fn check_main(window: &WebviewWindow) -> Result<(), String> {
    if window.label() == "main" {
        Ok(())
    } else {
        Err("Nur im Hauptfenster verfügbar.".into())
    }
}

#[tauri::command]
pub(crate) async fn integration_snapshot(
    window: WebviewWindow,
    provider: String,
    token: Option<String>,
) -> Result<Option<Snapshot>, String> {
    check_main(&window)?;
    let provider = Provider::parse(&provider)?;
    let entry = provider.keyring_entry()?;

    if let Some(token) = token {
        let token = token.trim();
        if token.is_empty()
            || token.len() > 1024
            || !token.bytes().all(|byte| byte.is_ascii_graphic())
        {
            return Err("Der API-Token hat ein ungültiges Format.".into());
        }
        let snapshot = provider.snapshot(token).await?;
        entry.set_password(token).map_err(|_| STORAGE_ERROR)?;
        return Ok(Some(snapshot));
    }

    match entry.get_password() {
        Ok(token) => provider.snapshot(&token).await.map(Some),
        Err(KeyringError::NoEntry) => Ok(None),
        Err(_) => Err(STORAGE_ERROR.into()),
    }
}

#[tauri::command]
pub(crate) async fn integration_forget(
    window: WebviewWindow,
    provider: String,
) -> Result<(), String> {
    check_main(&window)?;
    let entry = Provider::parse(&provider)?.keyring_entry()?;
    match entry.delete_credential() {
        Ok(()) | Err(KeyringError::NoEntry) => Ok(()),
        Err(_) => Err(STORAGE_ERROR.into()),
    }
}
