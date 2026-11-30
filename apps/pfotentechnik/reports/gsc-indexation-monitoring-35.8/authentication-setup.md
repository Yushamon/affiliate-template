# Lokale Authentifizierung

Die vorhandene OAuth-Implementierung bleibt erhalten. Kein Widerruf, kein Reset und keine neue Authentifizierungsmethode. Der andere Laptop wird nicht verändert.

## Erwartete Quellen

Relativ zu `apps/pfotentechnik`:

- Client: Prozessumgebung oder `.env` mit `GOOGLE_SEARCH_CLIENT_ID` und `GOOGLE_SEARCH_CLIENT_SECRET`; alternativ `.search/google-client.json`.
- Token: `.search/google-token.json`.
- Konfiguration: `.search/google-config.json`.
- Alte `.gsc/client-secret.json`, `.gsc/client_secret.json`, `.gsc/token.json` und `.gsc/config.json` bleiben kompatibel.
- Weiterhin unterstützt: `GOOGLE_SEARCH_REDIRECT_URI`, `GOOGLE_SEARCH_PROPERTY`.

Es werden keine Werte von Zugangsdaten in dieser Dokumentation, in Reports oder in Git gespeichert. `.search/`, `.gsc/`, Client-Downloads und `.env`-Varianten sind ignoriert; `.env.example` bleibt als leeres Beispiel erlaubt. Der Token wird nur auf normale Weise durch den vorhandenen Refresh-Mechanismus erneuert.

## Bestehenden Workflow verwenden

1. Vorhandenen OAuth-Client im bisherigen Google-Cloud-Projekt verwenden; Google Search Console API muss dort aktiviert sein.
2. Bestehende Client-Datei lokal installieren, falls sie fehlt. Keine Secrets in Chat, Shell-Ausgaben oder Git kopieren.
3. `npm --workspace apps/pfotentechnik run seo:admin` und `npm --workspace apps/pfotentechnik run dev` starten. Letzteres verwendet `astro dev --background`.
4. Lokal `http://localhost:4321/admin/seo/` öffnen und „Google verbinden“ verwenden, wenn diese Installation noch keinen verwendbaren Token hat.
5. Desktop-OAuth-Client: Loopback-Redirect im Admin ist `http://127.0.0.1:4178/api/admin/search/google/callback`. Der vorhandene CLI-Workflow nutzt `http://127.0.0.1:53682/oauth2callback`. Desktop-Clients unterstützen Loopback-Redirects. Bei einem Web-Client müsste die tatsächlich verwendete Callback-URI exakt registriert sein; für den hier hinterlegten Desktop-Client ist das nicht erforderlich.
6. Scope bleibt `https://www.googleapis.com/auth/webmasters.readonly`; er reicht auch für URL Inspection.
7. Zugriff auf `sc-domain:pfotentechnik.de` prüfen. Das neue Monitoring akzeptiert ausschließlich diese Property und wechselt nicht auf eine andere Property.
8. `npm --workspace apps/pfotentechnik run gsc:test`; danach `gsc:sync` für Performance, `gsc:inspect` für Indexstatus.

Auf diesem Laptop liegen Client, Token und Property-Konfiguration bereits vor; echter Verbindungstest und Search-Analytics-Sync sind am 24.11.2026 erfolgreich ausgeführt worden. Eine erneute Autorisierung ist deshalb derzeit nicht nötig. Ein abgelaufener Access-Token allein erfordert keine Browser-Anmeldung, solange der vorhandene Refresh-Token funktioniert.

Fehler werden unterschieden: fehlender Client, fehlender/ungültiger Token, fehlender Property-Zugriff, erschöpftes Kontingent, temporärer Google-Fehler und nicht erreichbarer lokaler Admin-Service. Kein Fehler startet automatisch einen OAuth-Workflow oder löscht lokale Daten.

Referenz: https://developers.google.com/identity/protocols/oauth2/native-app
