# Health Journal

A personal health journal app for logging daily food, symptoms, activities, and generating doctor-friendly reports with AI pattern analysis.

Health Journal is built for tracking day-to-day wellness details that are easy to forget: meals, activities, thoughts, symptom flare-ups, photos, and end-of-day symptom tags. It keeps the journal local to the browser, then turns the data into calendar views, printable reports, shareable daily cards, and optional Claude-powered health pattern analysis.

## Features

- Daily timeline logging for food, activities, thoughts, and symptom notes
- End-of-day symptom tagging
- Photo support for symptom or journal evidence
- Four-month calendar overview with logged and symptom days highlighted
- Doctor-friendly report page with symptom frequency stats
- Print or save reports as PDF
- Export the daily food log as an image
- Mobile share support for sending the daily log through WhatsApp or other apps
- Optional local WhatsApp helper server for sending report images to a group
- Claude AI analysis for spotting possible food, activity, environment, mood, and timing patterns
- Local-first storage using `localStorage` and IndexedDB

## Tech Stack

- React
- Vite
- Express
- `html-to-image`
- `react-to-print`
- IndexedDB via `idb`
- Claude API through Anthropic
- Optional WhatsApp integration with `whatsapp-web.js`

## Getting Started

Install dependencies:

```bash
npm install
```

Install server dependencies:

```bash
cd server
npm install
cd ..
```

Start the frontend only:

```bash
npm run dev
```

Start the frontend and local WhatsApp server together:

```bash
npm run start
```

The app will usually run at:

```text
http://localhost:5173
```

The local server runs at:

```text
http://localhost:3001
```

## AI Analysis Setup

AI analysis is optional. To use it:

1. Get a Claude API key from `https://console.anthropic.com`
2. Open the app
3. Go to Settings
4. Paste and save your API key
5. Use the AI tab to run a full analysis or ask questions about your journal

The Claude API key is stored in this browser's local storage. It is not committed to the repo.

## WhatsApp Server Setup

The app can share a daily log image through the browser's native share sheet. There is also an optional local Express server for WhatsApp group sending.

Create a server environment file:

```bash
cp server/.env.example server/.env
```

Set the WhatsApp group name:

```env
GROUP_NAME=Your Group Name
PORT=3001
```

Then run:

```bash
npm run start
```

On first run, the WhatsApp client may show a QR code in the terminal. Scan it with WhatsApp to link the local session.

## Project Scripts

```bash
npm run dev
```

Runs the Vite development server.

```bash
npm run build
```

Builds the app for production.

```bash
npm run preview
```

Previews the production build locally.

```bash
npm run lint
```

Runs ESLint.

```bash
npm run server
```

Runs the local Express/WhatsApp server.

```bash
npm run start
```

Runs the frontend and server together.

## Privacy Notes

Journal entries are stored locally in the browser. Text entries are saved in `localStorage`, while photos are saved in IndexedDB. The app does not upload journal data to a database.

AI analysis sends journal text to Anthropic only when you choose to run analysis or chat in the AI tab. WhatsApp sharing sends only the generated image/caption through the configured sharing method.

## Medical Disclaimer

This app is for personal tracking and pattern discovery. It is not a medical diagnosis tool. Use the reports and AI findings as supporting notes to discuss with a qualified healthcare professional.
