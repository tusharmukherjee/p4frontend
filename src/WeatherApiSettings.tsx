import { useEffect, useState } from "react";
import { weatherApi } from "./api";
import type { Credentials } from "./types";

export function WeatherApiSettings({ credentials }: { credentials: Credentials }) {
  const [configured, setConfigured] = useState(false);
  const [apiKey, setApiKey] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    weatherApi.keyStatus(credentials)
      .then((status) => { if (active) setConfigured(status.configured); })
      .catch((cause: unknown) => { if (active) setError(cause instanceof Error ? cause.message : "Unable to check WeatherAPI key"); });
    return () => { active = false; };
  }, [credentials]);

  const save = async () => {
    setBusy(true); setError("");
    try {
      await weatherApi.saveKey(credentials, apiKey);
      setApiKey(""); setConfigured(true);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to save WeatherAPI key");
    } finally { setBusy(false); }
  };

  return <section className="football-token-panel">
    <div>
      <p className="eyebrow">WEATHER INTEGRATION</p>
      <h2>WeatherAPI key</h2>
      <p>{configured
        ? "Key saved with AES-256-GCM encryption in the database. Enter a new key to replace it."
        : "Save your WeatherAPI key to load current weather and air-quality conditions."}</p>
      {error && <small className="field-error">{error}</small>}
    </div>
    <div className="football-token">
      <label>API key<input type="password" autoComplete="off" value={apiKey} onChange={(event) => setApiKey(event.target.value)} placeholder={configured ? "Enter replacement key" : "Paste WeatherAPI key"} /></label>
      <button className="button secondary" type="button" disabled={busy || !apiKey.trim()} onClick={save}>{busy ? "Saving…" : "Save key"}</button>
    </div>
  </section>;
}
