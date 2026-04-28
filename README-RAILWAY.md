# Deploy auf Railway

Schritt-für-Schritt-Anleitung, um die Synaptix Labs Website auf Railway zu deployen (via GitHub).

---

## 1. Code auf GitHub pushen

```bash
# Im Projektordner:
git init
git add .
git commit -m "Initial commit"

# Neues Repo auf github.com erstellen, dann:
git branch -M main
git remote add origin https://github.com/DEIN-USER/synaptix-labs-website.git
git push -u origin main
```

> Wichtig: `.env` darf NICHT mitgepusht werden (ist bereits in `.gitignore`). Für Railway werden Env-Variablen im Dashboard gesetzt.

---

## 2. Railway-Projekt erstellen

1. Auf https://railway.app einloggen.
2. **New Project** → **Deploy from GitHub repo**.
3. Repo auswählen → Railway erkennt `nixpacks.toml` und `railway.json` automatisch.
4. Erster Build startet — wird scheitern, weil `DATABASE_URL` und `JWT_SECRET` fehlen. Das ist okay, gleich behoben.

---

## 3. MySQL-Datenbank hinzufügen

1. Im Railway-Projekt: **+ New** → **Database** → **Add MySQL**.
2. Railway erstellt eine MySQL-Instanz und stellt automatisch Variablen wie `MYSQL_URL` bereit.

---

## 4. Environment-Variablen setzen

Im Service (deiner App, NICHT der DB) → Tab **Variables** → folgende eintragen:

| Variable | Wert |
|---|---|
| `NODE_ENV` | `production` |
| `DATABASE_URL` | `${{ MySQL.MYSQL_URL }}` *(Reference auf den MySQL-Service)* |
| `JWT_SECRET` | Ein langer Zufallswert. Mit `openssl rand -hex 32` generieren. |

Optional (nur wenn du die Features nutzt):

| Variable | Wofür |
|---|---|
| `VITE_APP_ID` | App-ID, die im Frontend verfügbar ist |
| `OAUTH_SERVER_URL` | OAuth-Login |
| `OWNER_OPEN_ID` | Owner-ID für OAuth |
| `BUILT_IN_FORGE_API_URL` | Forge-Integration |
| `BUILT_IN_FORGE_API_KEY` | Forge-API-Key |

> **PORT NICHT setzen** — das macht Railway selbst.

---

## 5. DB-Migration ausführen

Nach erstem erfolgreichem Deploy einmalig die Drizzle-Migrationen laufen lassen:

**Option A — Lokal (einfacher):**
```bash
# Railway CLI installieren: https://docs.railway.com/develop/cli
railway link              # Projekt verknüpfen
railway run pnpm db:push  # Nutzt die echte DATABASE_URL aus Railway
```

**Option B — Im Railway Service:**
- Im Service → **Settings** → temporär `Pre-deploy Command` auf `pnpm db:push` setzen.
- Einmal deployen, dann das Pre-deploy Command wieder leeren.

---

## 6. Domain aktivieren

Im Service → **Settings** → **Networking** → **Generate Domain**.
Du bekommst eine `*.up.railway.app` URL. Custom Domain kannst du dort auch hinzufügen.

---

## Was wurde am Code geändert?

Damit es auf Railway läuft, habe ich `server/_core/index.ts` minimal angepasst:

- In Production wird **exakt** auf `process.env.PORT` gebunden (vorher: Port-Scan, was Railway-Healthchecks scheitern lässt).
- Server bindet auf `0.0.0.0` statt nur localhost.

Der Dev-Modus (`pnpm dev`) bleibt unverändert: Port-Scan funktioniert weiterhin lokal.

---

## Troubleshooting

- **Build scheitert mit "patch fehlgeschlagen"** → die `wouter`-Patch-Datei ist in `patches/`. Stelle sicher, dass dieser Ordner mit committet wurde.
- **App startet, aber 502 von Railway** → meist Port-Problem. Logs checken: der Server muss `Server running on http://0.0.0.0:PORT/` ausgeben.
- **DB-Fehler "ECONNREFUSED"** → `DATABASE_URL` falsch oder MySQL noch nicht ready. Mit `${{ MySQL.MYSQL_URL }}` (Reference) statt manuell kopieren arbeiten.
- **Frontend lädt, aber API gibt 404** → Build hat das Server-Bundle nicht erzeugt. Im Build-Log nach `dist/index.js` suchen.
