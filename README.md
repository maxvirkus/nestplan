# NestPlan

Private Haushaltsplanungs-App fuer zwei Personen mit Aufgaben, Essen, Einkauf, Kalender und leichter Gamification.

## Aktueller Stand (MVP)

- Zwei vordefinierte Nutzer in einem gemeinsamen Haushalt
- Dashboard mit:
  - Aufgaben heute
  - Aufgaben der Woche
  - Mahlzeiten heute
  - offenen Einkaufsartikeln
  - Fairness-Score
  - letzten Danke-Reaktionen
- Aufgabenplaner:
  - einmalige und wiederkehrende Aufgaben
  - Erledigungen, Verschieben, Ueberspringen
  - Rotation der Zustaendigkeit bei Wiederholungen
- Fairness:
  - Punkte = Aufwand (Minuten) * Nerv-Faktor
  - neutrale Formulierung statt Wettbewerb
- Gamification:
  - Streaks fuer puenktliche Wiederholungen
  - einfache Badges
  - Danke-Button
- Essensplanung:
  - Essenswuensche
  - Wochenplan (Fruehstueck, Mittagessen, Abendessen)
- Einkaufsliste:
  - gemeinsam nutzbar
  - Zutaten aus geplanten Mahlzeiten uebernehmen
- Wochenkalender:
  - Aufgaben, Mahlzeiten und eigene Termine in einer Ansicht

## Tech Stack

- React + TypeScript + Vite
- Supabase Client vorbereitet (`@supabase/supabase-js`)
- Deployment-Ziel: Vercel + Supabase

## Entwicklung lokal starten

```bash
npm install
npm run dev
```

## Wichtige Kommandos

```bash
npm run lint
npm run build
npm run preview
```

## Vercel + Supabase Setup

### 1. Supabase Projekt anlegen

1. Neues Projekt in Supabase erstellen.
2. SQL aus [supabase/schema.sql](supabase/schema.sql) im SQL Editor ausfuehren.
3. Projektwerte kopieren:
   - `SUPABASE_URL`
   - `SUPABASE_ANON_KEY`

### 2. Umgebungsvariablen setzen

Datei [.env.example](.env.example) als Vorlage nutzen und lokal in `.env` eintragen:

```bash
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

Der Supabase-Client liegt in [src/lib/supabaseClient.ts](src/lib/supabaseClient.ts).

### 3. Vercel Deployment

1. Repository mit Vercel verbinden.
2. Build-Einstellungen (falls nicht auto-erkannt):
   - Build Command: `npm run build`
   - Output Directory: `dist`
3. In Vercel unter Project Settings -> Environment Variables setzen:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Deploy ausloesen.

`vercel.json` enthaelt eine SPA-Rewrite-Regel fuer clientseitige Routen.

## Naechster Schritt Richtung Produktion

- Aktuell nutzt die App Mock-Daten.
- Als naechstes koennen die State-Aktionen (`useHouseholdApp`) schrittweise auf Supabase-Tabellen umgestellt werden.
