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

**iOS-specifieke kanttekening:** Spotify's eigen documentatie meldt expliciet
dat op iOS "playback does not start automatically after transferring
playback — the user must interact with the SDK events to play audio."
Concreet: TuneTime start een nummer automatisch zodra het geladen is, maar op
iPhone kan het voorkomen dat er dan nog geen geluid klinkt totdat je zelf op
de grote ▶-knop tikt. Die knop roept de Web Playback SDK rechtstreeks aan
vanuit een echte tik (in plaats van via een achtergrond-netwerkverzoek), wat
op iOS wél altijd audio start. Daarnaast kan het apparaat vlak na het
verbinden nog niet meteen "gezien" worden door Spotify's Connect-netwerk
(`NO_ACTIVE_DEVICE`) — TuneTime probeert dat automatisch een paar keer
opnieuw, en toont anders een "Probeer opnieuw"-knop.

## Spotify Developer Dashboard instellen

TuneTime vraagt **geen build-time configuratie**. Je Spotify Client ID vul je
één keer in vanuit de app zelf, op het scherm **Instellingen** (tandwiel-icoon
rechtsboven op het startscherm, of ga direct naar `/instellingen`). De
redirect URI hoef je nergens in te vullen — die leidt de app automatisch af
van het domein waarop hij op dat moment draait (`127.0.0.1:5173` lokaal,
je Vercel-domein in productie, enzovoort).

1. Ga naar de [Spotify Developer Dashboard](https://developer.spotify.com/dashboard)
   en log in met het Spotify-account waarmee je wilt spelen.
2. Klik op **Create app**.
   - **App name:** bijvoorbeeld `TuneTime`
   - **App description:** vrij in te vullen
   - **Redirect URI:** open TuneTime (lokaal of op Vercel) en ga naar
     **Instellingen** — daar staat de exacte redirect URI die je hier moet
     invullen, bijvoorbeeld `http://127.0.0.1:5173/callback` lokaal of
     `https://jouw-project.vercel.app/callback` in productie. Voeg beide toe
     als je zowel lokaal als in productie wilt spelen.
   - **Which API/SDKs are you planning to use?** vink **Web API** en
     **Web Playback SDK** aan.
   - Accepteer de voorwaarden en klik op **Save**.
3. Open je nieuwe app en klik op **Settings** om je **Client ID** te vinden.
   Er is **geen Client Secret nodig** — TuneTime gebruikt uitsluitend de
   PKCE-flow, die zonder secret werkt. De Client ID zelf is niet geheim en
   mag gerust in de browser (localStorage) staan.
4. Plak die Client ID in TuneTime onder **Instellingen** en druk op
   **Opslaan**. Daarna werkt **Spotify koppelen** op het startscherm.

## Installatie

```bash
npm install
npm run dev
```

Open de URL die Vite toont (standaard `http://127.0.0.1:5173`) op je telefoon
of in de browser, ga naar **Instellingen** en vul je Spotify Client ID in
(zie hierboven). Voor camera-toegang op een telefoon heb je meestal HTTPS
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
2. Vercel herkent Vite automatisch (Build Command `npm run build`, Output
   Directory `dist`, Install Command `npm install`) — je hoeft niets aan te
   passen en **geen enkele environment variable** in te stellen.
3. Klik **Deploy**.
4. Open de gedeployde app, ga naar **Instellingen**, en vul daar je Spotify
   Client ID in (zie [Spotify Developer Dashboard instellen](#spotify-developer-dashboard-instellen)
   hierboven) — kopieer de getoonde redirect URI naar de Redirect URIs van
   je Spotify-app.
5. De meegeleverde `vercel.json` zorgt dat client-side routes (`/scan`,
   `/play`, `/debug`, `/instellingen`, `/callback`, …) ook bij een directe
   page-load of refresh gewoon `index.html` serveren, zoals een single-page
   app nodig heeft.

Elke push naar `main` deployt Vercel automatisch opnieuw (Preview
Deployments voor andere branches/PR's, Production Deployment voor `main`).

## Projectstructuur

```
src/
  components/       Herbruikbare UI-componenten (VinylDisc, PlaybackControls, ...)
    ui/             Kleine generieke bouwstenen (Button, GlassCard, IconButton)
  context/          React context: SpotifyAuthContext, GameContext
  hooks/            usePlayback (orkestreert SDK/preview-afspelen)
  pages/            Eén component per route (incl. SettingsPage voor de Client ID)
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

- **Geen client secret** in de frontend, en geen deploy-time secrets nodig —
  uitsluitend de PKCE-flow (Authorization Code + code_verifier/code_challenge)
  met een publieke Client ID die je zelf via **Instellingen** invoert.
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
