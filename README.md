# TuneTime

**Scan. Luister. Raad.**

Een eigen, Hitster-achtige webapp voor je zelfgemaakte muziekkaarten. Elke kaart
draagt een QR-code met een Spotify-track-link. TuneTime scant de code, speelt
het nummer af zonder titel/artiest/albumhoes te tonen, en onthult het antwoord
pas op commando — inclusief een quiz-scoremodus en een Hitster-achtige
tijdlijnmodus.

## Inhoudsopgave

- [Hoe het werkt](#hoe-het-werkt)
- [Belangrijke beperking: volledige afspeelfunctionaliteit](#belangrijke-beperking-volledige-afspeelfunctionaliteit)
- [Spotify Developer Dashboard instellen](#spotify-developer-dashboard-instellen)
- [Installatie](#installatie)
- [Deployen op Vercel](#deployen-op-vercel)
- [Projectstructuur](#projectstructuur)
- [PWA — toevoegen aan beginscherm](#pwa--toevoegen-aan-beginscherm)
- [Debugpagina](#debugpagina)
- [Beveiliging](#beveiliging)
- [Foutafhandeling](#foutafhandeling)

## Hoe het werkt

1. Open TuneTime op je telefoon en tik op **Scan kaart**.
2. Scan de QR-code op je fysieke kaart (of plak de Spotify-link handmatig als
   de camera niet werkt).
3. TuneTime haalt de track-ID uit de link en toont een neutraal speelscherm:
   een draaiende plaat met een groot **?**, een audio-waveform en simpele
   afspeelknoppen. Titel, artiest, albumnaam en albumhoes blijven verborgen.
4. Druk op **Antwoord onthullen** om de albumhoes, titel, artiest en
   (groot) het releasejaar te tonen.
5. Druk op **Volgende kaart** om terug te gaan naar de scanner.

Optioneel kun je vooraf een **Nieuw spel** starten met spelers, in de modus
**Quiz** (goed/fout, punten per beurt) of **Tijdlijn** (elke speler bouwt een
eigen chronologische tijdlijn en plaatst elk nieuw nummer op de juiste
plek). Spelvoortgang wordt lokaal opgeslagen (`localStorage`), dus een
refresh gooit niets weg.

## Belangrijke beperking: volledige afspeelfunctionaliteit

TuneTime probeert nummers in deze volgorde af te spelen:

1. **Volledige track via de Spotify Web Playback SDK** — vereist dat de
   speler is ingelogd **en een Spotify Premium-account** heeft. Dit is een
   harde eis van Spotify zelf: de Web Playback SDK weigert afspelen op een
   gratis account (`account_error` / `PREMIUM_REQUIRED`).
2. **30 seconden preview via een eigen `<audio>`-element** — als er geen
   Premium-verbinding is, maar Spotify wél een `preview_url` teruggeeft voor
   de track. Ook hier wordt geen Spotify-UI getoond; wij besturen het
   audio-element zelf, dus de anti-spoiler-regels blijven gewoon gelden.
   **Let op:** Spotify heeft `preview_url` sinds eind 2024 voor veel nummers
   uit de Web API gehaald, dus deze fallback werkt niet gegarandeerd voor
   elke track.
3. **Geen afspeelmogelijkheid** — als geen van beide opties beschikbaar is,
   toont TuneTime een duidelijke foutmelding. Titel/artiest zijn dan nog
   steeds wel al opgehaald, dus de host kan er in dat geval voor kiezen het
   spel handmatig (zonder audio) door te laten gaan.

**Praktisch advies:** koppel voor het spelletje een Spotify Premium-account
zodat elk nummer volledig kan worden afgespeeld. Zonder Premium werkt
TuneTime nog steeds, maar met wisselend succes per nummer.

## Spotify Developer Dashboard instellen

1. Ga naar de [Spotify Developer Dashboard](https://developer.spotify.com/dashboard)
   en log in met het Spotify-account waarmee je wilt spelen.
2. Klik op **Create app**.
   - **App name:** bijvoorbeeld `TuneTime`
   - **App description:** vrij in te vullen
   - **Redirect URI:** voeg exact de URI toe die je gebruikt tijdens
     ontwikkelen/productie, bijvoorbeeld:
     - Lokaal ontwikkelen: `http://127.0.0.1:5173/callback`
       (Spotify staat `localhost` sinds 2023 niet meer toe als redirect URI
       voor nieuwe apps — gebruik altijd `127.0.0.1`.)
     - Productie: `https://jouw-domein.tld/callback`
   - **Which API/SDKs are you planning to use?** vink **Web API** en
     **Web Playback SDK** aan.
   - Accepteer de voorwaarden en klik op **Save**.
3. Open je nieuwe app en klik op **Settings** om je **Client ID** te vinden.
   Er is **geen Client Secret nodig** — TuneTime gebruikt uitsluitend de
   PKCE-flow, die zonder secret werkt.
4. Zorg dat elke Redirect URI die je gebruikt (lokaal én productie) exact
   overeenkomt met wat je in stap 2 hebt ingevuld — Spotify is hier
   strikt (inclusief `http` vs `https`, trailing slash, poortnummer).

## Installatie

```bash
npm install
cp .env.example .env
```

Vul in `.env` je Spotify Client ID en de redirect URI in die je in het
Dashboard hebt geregistreerd:

```bash
VITE_SPOTIFY_CLIENT_ID=jouw_spotify_client_id
VITE_SPOTIFY_REDIRECT_URI=http://127.0.0.1:5173/callback
```

Start de app:

```bash
npm run dev
```

Open de URL die Vite toont (standaard `http://127.0.0.1:5173`) op je telefoon
of in de browser. Voor camera-toegang op een telefoon heb je meestal HTTPS
nodig — gebruik tijdens ontwikkelen bijvoorbeeld `npx vite --host` samen met
een tool als [ngrok](https://ngrok.com/), of test lokaal op hetzelfde
apparaat via `127.0.0.1`.

Overige scripts:

```bash
npm run build     # productie-build (type-check + build)
npm run preview   # bekijk de productie-build lokaal
npm run lint      # oxlint
```

## Deployen op Vercel

1. Ga naar [vercel.com](https://vercel.com) → **Add New… → Project** → importeer
   `nielsvg22/Histerrosa-` vanuit GitHub.
2. Vercel herkent Vite automatisch. Controleer/vul in:
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build` (standaard)
   - **Output Directory:** `dist` (standaard)
   - **Install Command:** `npm install` (standaard)
3. Voeg onder **Environment Variables** toe:
   - `VITE_SPOTIFY_CLIENT_ID` = jouw Spotify Client ID
   - `VITE_SPOTIFY_REDIRECT_URI` = `https://<jouw-project>.vercel.app/callback`
     (pas aan zodra je het definitieve Vercel-domein kent; bij een custom
     domain gebruik je dat domein).
4. Klik **Deploy**.
5. **Belangrijk:** ga terug naar de
   [Spotify Developer Dashboard](https://developer.spotify.com/dashboard) →
   je app → **Settings** → **Redirect URIs** en voeg exact dezelfde
   `https://<jouw-project>.vercel.app/callback` toe (naast je lokale
   `http://127.0.0.1:5173/callback`, die je gewoon kunt laten staan).
   Zonder deze stap geeft Spotify een `INVALID_CLIENT: Invalid redirect URI`
   foutmelding bij het koppelen.
6. De meegeleverde `vercel.json` zorgt dat client-side routes (`/scan`,
   `/play`, `/debug`, `/callback`, …) ook bij een directe page-load of
   refresh gewoon `index.html` serveren, zoals een single-page app nodig
   heeft.

Elke push naar `main` deployt Vercel automatisch opnieuw (Preview
Deployments voor andere branches/PR's, Production Deployment voor `main`).

## Projectstructuur

```
src/
  components/       Herbruikbare UI-componenten (VinylDisc, PlaybackControls, ...)
    ui/             Kleine generieke bouwstenen (Button, GlassCard, IconButton)
  context/          React context: SpotifyAuthContext, GameContext
  hooks/            usePlayback (orkestreert SDK/preview-afspelen)
  pages/            Eén component per route
  services/         spotifyAuth, spotifyApi, spotifyPlayer, debugLog
  types/            Domeintypes (Spotify, game, Web Playback SDK ambient types)
  utils/            pkce, qrParser, storage, errorMessages
```

## PWA — toevoegen aan beginscherm

TuneTime is een Progressive Web App (manifest, service worker, standalone
display, safe-area-ondersteuning voor iPhone-notches).

- **iOS Safari:** open de site → Deelknop → **Zet op beginscherm**.
- **Android Chrome:** open de site → menu (⋮) → **App installeren** /
  **Toevoegen aan startscherm**.

Na installatie opent TuneTime als een losstaande app zonder browserbalk.

## Debugpagina

Ga naar **`/debug`** (niet gelinkt vanuit de gewone UI) om te zien:

- Spotify-loginstatus en profielinformatie
- Web Playback SDK device-status
- Tokenstatus — **gemaskeerd**, nooit de volledige access/refresh token
- De laatst gescande QR-inhoud en gedetecteerde track-ID
- Recente API-fouten
- Een handmatige playback-test (plak een track-URL/URI)

## Beveiliging

- **Geen client secret** in de frontend — uitsluitend de PKCE-flow
  (Authorization Code + code_verifier/code_challenge).
- Tokens staan in `localStorage`, alleen op het eigen apparaat; de
  access token wordt automatisch ververst vóórdat hij verloopt.
- QR- en geplakte invoer wordt gevalideerd tegen een strikt Spotify
  track-ID-patroon voordat er iets mee gebeurt.
- Debugpagina toont tokens altijd gemaskeerd (bijv. `a1b2…9z8y`).

## Foutafhandeling

Voor elk van deze situaties toont TuneTime een nette, niet-technische
melding (geen stack traces):

- Spotify niet gekoppeld
- Spotify Premium vereist voor volledige afspeelfunctionaliteit
- Geen camera toestemming
- QR-code niet herkend / geen geldig Spotify-nummer
- Track bestaat niet (meer) op Spotify
- Geen actief afspeelapparaat
- Spotify API rate limit
- Geen internetverbinding
