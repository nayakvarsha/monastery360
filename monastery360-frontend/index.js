import React, { useEffect, useRef, useState } from "react";

// Monastery360 - Single-file Next.js page (React + Tailwind + Mapbox + A-Frame for WebXR)
// Default export: Next.js page component
// Notes: This file is a scaffold / starter. It demonstrates integration points for Mapbox, WebXR (A-Frame), 360 viewer, AR overlays and UI for features described in the product brief.
// Requirements (install):
//  - next, react, react-dom
//  - tailwindcss configured in your Next.js project
//  - mapbox-gl and react-map-gl (or use mapbox-gl directly)
//  - aframe (for WebXR / 360 scenes)
//  - @react-three/fiber + @react-three/xr (optional advanced WebXR)
//  - How to run: put this file under pages/monastery360.tsx in a Next.js app and follow the notes below.

/*
ENVIRONMENT VARIABLES expected in .env.local:
NEXT_PUBLIC_MAPBOX_TOKEN=pk.xxx
NEXT_PUBLIC_GRAPHQL_ENDPOINT=https://your-backend/graphql
NEXT_PUBLIC_360_ASSETS_BUCKET=https://... (or serve from /public)
*/

// -- Imports for Mapbox and A-Frame --
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';

// A minimal 360 viewer using A-Frame
// We'll dynamically insert an A-Frame scene for the selected monastery 360 image.

// NOTE: This file focuses on the frontend integration points and demo UI. Image recognition, audio generation, document OCR, and AI search happen in the backend - the UI shows how to call them.

// Sample data - replace by GraphQL data fetch in real app
const SAMPLE_MONASTERIES = [
  {
    id: 'rumtek',
    name: 'Rumtek Monastery',
    coords: [88.6304, 27.1425],
    thumbnail: '/samples/rumtek-thumb.jpg',
    panorama: '/samples/rumtek-360.jpg',
    description: 'Historic monastery with murals and living tradition.',
  },
  {
    id: 'tashiding',
    name: 'Tashiding Monastery',
    coords: [88.349, 27.330],
    thumbnail: '/samples/tashiding-thumb.jpg',
    panorama: '/samples/tashiding-360.jpg',
    description: 'Cliff-top monastery with excellent views.',
  },
];

export default function Monastery360Page() {
  const mapContainer = useRef<HTMLDivElement | null>(null);
  const mapInstance = useRef<mapboxgl.Map | null>(null);
  const [selected, setSelected] = useState(SAMPLE_MONASTERIES[0]);
  const [show360, setShow360] = useState(false);
  const [querying, setQuerying] = useState(false);
  const [scanResult, setScanResult] = useState<any>(null);

  useEffect(() => {
    if (!mapContainer.current) return;
    mapboxgl.accessToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN || '';
    if (!mapInstance.current) {
      mapInstance.current = new mapboxgl.Map({
        container: mapContainer.current,
        style: 'mapbox://styles/mapbox/streets-v11',
        center: selected.coords,
        zoom: 10,
      });

      // Add markers
      SAMPLE_MONASTERIES.forEach((m) => {
        const el = document.createElement('div');
        el.className = 'marker w-8 h-8 rounded-full border-2 border-white bg-indigo-600 shadow-lg';
        el.title = m.name;
        el.addEventListener('click', () => {
          setSelected(m);
          mapInstance.current?.flyTo({ center: m.coords, zoom: 13 });
        });
        new mapboxgl.Marker(el).setLngLat(m.coords).addTo(mapInstance.current);
      });
    } else {
      mapInstance.current.setCenter(selected.coords);
    }

    return () => {
      // don't destroy map to preserve state between navigations in dev; in production consider cleanup
    };
  }, [mapContainer, selected]);

  // Image recognition stub - call your backend / GraphQL to identify artifact
  async function handleImageScan(file) {
    setQuerying(true);
    setScanResult(null);
    try {
      // Prepare form data
      const fd = new FormData();
      fd.append('image', file);

      // Replace with your backend route that runs the image recognition model and returns metadata
      const endpoint = (process.env.NEXT_PUBLIC_GRAPHQL_ENDPOINT || '/api') + '/recognize';
      const res = await fetch(endpoint, { method: 'POST', body: fd });
      if (!res.ok) throw new Error(`Server returned ${res.status}`);
      const data = await res.json();
      // Example response: { id, title, description, translations: { en: '...', hi: '...' }, ar_overlays: [...] }
      setScanResult(data);
    } catch (err) {
      console.error(err);
      setScanResult({ error: 'Recognition failed - please try again or check backend.' });
    } finally {
      setQuerying(false);
    }
  }

  function handleFileInput(e)
  {
    const f = e.target.files?.[0];
    if (!f) return;
    handleImageScan(f);
  }

  // Start playing AR / 360 viewer
  function open360() {
    setShow360(true);
    // optionally lock orientation / request WebXR features
  }

  function close360() {
    setShow360(false);
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800">
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-semibold">Monastery360</h1>
          <nav className="flex items-center gap-4 text-sm">
            <a className="hover:underline" href="#map">Map</a>
            <a className="hover:underline" href="#tour">Virtual Tours</a>
            <a className="hover:underline" href="#archives">Archives</a>
            <a className="hover:underline" href="#calendar">Calendar</a>
          </nav>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-4 grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column: Info & Scan */}
        <section className="col-span-1 space-y-4">
          <div className="rounded-xl bg-white p-4 shadow">
            <h2 className="font-semibold text-lg">Selected monastery</h2>
            <div className="mt-3 flex gap-3 items-center">
              <img src={selected.thumbnail} alt="thumb" className="w-24 h-24 rounded object-cover" />
              <div>
                <h3 className="font-semibold">{selected.name}</h3>
                <p className="text-sm text-gray-600">{selected.description}</p>
                <div className="mt-2 flex gap-2">
                  <button className="px-3 py-1 bg-indigo-600 text-white rounded" onClick={open360}>Open 360</button>
                  <button className="px-3 py-1 border rounded" onClick={() => alert('Booking flow -> backend / payments integration')}>Book Visit</button>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-white p-4 shadow">
            <h2 className="font-semibold text-lg">Scan an artifact</h2>
            <p className="text-sm text-gray-600">Point camera at a mural or upload a photo. The backend will return identification, translations, and suggested AR overlays.</p>
            <div className="mt-3">
              <input type="file" accept="image/*" onChange={handleFileInput} />
              <div className="mt-2 text-sm">
                {querying ? <span>Recognizing...</span> : null}
                {scanResult ? (
                  <div className="mt-2 p-2 border rounded bg-gray-50">
                    <pre className="text-xs overflow-x-auto">{JSON.stringify(scanResult, null, 2)}</pre>
                    {/* In a real app, render translations, audio playback, and AR overlay buttons here */}
                  </div>
                ) : null}
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-white p-4 shadow">
            <h2 className="font-semibold text-lg">Audio guide</h2>
            <p className="text-sm text-gray-600">Choose language and play narrated walkthroughs.</p>
            <div className="mt-3 flex gap-2">
              <select className="border rounded p-1 text-sm">
                <option>English</option>
                <option>Hindi</option>
                <option>Bhutia</option>
                <option>Nepali</option>
              </select>
              <button className="px-3 py-1 bg-indigo-600 text-white rounded">Play Sample</button>
            </div>
          </div>

          <div className="rounded-xl bg-white p-4 shadow">
            <h2 className="font-semibold text-lg">Offline mode</h2>
            <p className="text-sm text-gray-600">Download maps and selected 360 panoramas for offline use in remote areas.</p>
            <div className="mt-3 flex gap-2">
              <button className="px-3 py-1 border rounded">Download for offline</button>
            </div>
          </div>

        </section>

        {/* Middle column: Map */}
        <section id="map" className="col-span-2 space-y-4">
          <div className="rounded-xl overflow-hidden shadow h-96 bg-white">
            <div ref={mapContainer} className="w-full h-full" />
          </div>

          <div className="rounded-xl bg-white p-4 shadow flex gap-4">
            <div className="w-1/3">
              <h3 className="font-semibold">Nearby attractions</h3>
              <ul className="mt-2 text-sm space-y-2">
                <li>Local market — 1.2 km</li>
                <li>Tea estate viewpoint — 3.4 km</li>
                <li>Handicraft centre — 2.1 km</li>
              </ul>
            </div>
            <div className="w-2/3">
              <h3 className="font-semibold">Travel integration</h3>
              <p className="text-sm text-gray-600">Connect to local transport providers for last-mile bookings. Example API calls and webhook flow should be implemented in the backend.</p>
            </div>
          </div>

          <div id="tour" className="rounded-xl bg-white p-4 shadow">
            <h3 className="font-semibold">Virtual Tour list</h3>
            <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3">
              {SAMPLE_MONASTERIES.map((m) => (
                <article key={m.id} className="border rounded p-3 flex gap-3 items-center">
                  <img src={m.thumbnail} className="w-20 h-20 rounded object-cover" />
                  <div>
                    <h4 className="font-semibold">{m.name}</h4>
                    <p className="text-sm text-gray-600">{m.description}</p>
                    <div className="mt-2 flex gap-2">
                      <button className="px-2 py-1 border rounded text-sm" onClick={() => { setSelected(m); open360(); }}>Open 360</button>
                      <button className="px-2 py-1 border rounded text-sm">Preview AR</button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>

          <div id="archives" className="rounded-xl bg-white p-4 shadow">
            <h3 className="font-semibold">Digital Archives</h3>
            <p className="text-sm text-gray-600">Scanned manuscripts, high-res photography and metadata. Accessible with search and AI categorization (backend).</p>
            <div className="mt-3 grid grid-cols-2 md:grid-cols-4 gap-2">
              <img src="/samples/scroll1.jpg" className="rounded h-24 object-cover" />
              <img src="/samples/scroll2.jpg" className="rounded h-24 object-cover" />
              <img src="/samples/mural1.jpg" className="rounded h-24 object-cover" />
              <img src="/samples/mural2.jpg" className="rounded h-24 object-cover" />
            </div>
          </div>

          <div id="calendar" className="rounded-xl bg-white p-4 shadow">
            <h3 className="font-semibold">Cultural Calendar</h3>
            <p className="text-sm text-gray-600">Events, festivals and ritual schedules. Click an event to register or book.</p>
            <ul className="mt-2 space-y-2 text-sm">
              <li className="flex justify-between"><span>Losar Festival</span><span><button className="px-2 py-1 border rounded text-sm">Details</button></span></li>
              <li className="flex justify-between"><span>Butter Lamp Ceremony</span><span><button className="px-2 py-1 border rounded text-sm">Register</button></span></li>
            </ul>
          </div>

        </section>

      </main>

      {/* 360 / WebXR overlay (A-Frame) */}
      {show360 ? (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center">
          <div className="relative w-full max-w-5xl h-[80vh] bg-black rounded-lg overflow-hidden">
            <button className="absolute top-3 right-3 z-50 bg-white/90 px-3 py-1 rounded" onClick={close360}>Close</button>
            {/* A-Frame scene for 360 panorama */}
            <iframe
              title="360-view"
              srcDoc={`
                <!DOCTYPE html>
                <html>
                <head>
                  <meta name="viewport" content="width=device-width, initial-scale=1">
                  <script src="https://aframe.io/releases/1.4.0/aframe.min.js"></script>
                  <style>html,body{margin:0;height:100%;background:#000}</style>
                </head>
                <body>
                  <a-scene embedded vr-mode-ui="enabled: true">
                    <a-sky src="${selected.panorama}" rotation="0 -90 0"></a-sky>
                    <!-- Example hotspots - replace with real data from backend -->
                    <a-entity geometry="primitive: plane; height: 1; width: 1" material="color: #FFF; opacity: 0.8" position="0 1.6 -3">
                      <a-text value="Info" align="center" color="#000"></a-text>
                    </a-entity>
                  </a-scene>
                </body>
                </html>
              `}
              className="w-full h-full border-0"
            />
          </div>
        </div>
      ) : null}

      <footer className="mt-8 text-center py-6 text-sm text-gray-600">
        Monastery360 — Prototype UI · connect to your GraphQL backend for full data, AI services, and bookings.
      </footer>

      <style jsx>{`
        .marker { cursor: pointer; }
      `}</style>
    </div>
  );
}

/*
IMPLEMENTATION NOTES & NEXT STEPS
1) Backend integration (GraphQL):
   - Query monasteries, panoramas, archive items, calendar events and booking mutations.
   - Example GraphQL operations should be run from getStaticProps / getServerSideProps or client-side with urql/apollo.

2) Image recognition & AR overlays:
   - Build a backend endpoint (/api/recognize) that accepts an image and returns identification with:
     { id, name, description, translations, audio_urls:{en,hi,...}, ar_overlays: [{type:'mask'|'colorize'|'highlight', coords:..., svg:...}], timeline: [...] }
   - For AR overlay preview in the browser, use WebXR / AR.js or native mobile AR SDK (ARCore / ARKit) via the mobile app.

3) WebXR & 360 experiences:
   - The embedded A-Frame scene demonstrates a simple panorama viewer. For advanced interactions and AR, consider @react-three/xr or Babylon.js.

4) Offline mode:
   - Use a service worker + Cache Storage to pre-cache selected 360 panoramas, map tiles (MBTiles) and audio files.
   - Provide download management UI and storage quota checks.

5) Smart audio guides:
   - Store pre-recorded MP3s per language or synthesize on-demand using TTS in your backend; stream via signed URLs.
   - Use geofencing or Bluetooth beacon detection in the native mobile app to trigger audio segments.

6) Security & privacy:
   - Protect backend endpoints with API keys/OAuth.
   - For user uploads, scan and sanitize files and limit size.

7) Mapbox usage:
   - Set NEXT_PUBLIC_MAPBOX_TOKEN env var. For offline maps consider MBTiles and a custom tile server.

8) Further UI improvements:
   - Add a searchable list with filters (era, style, accessibility), a dedicated AR preview page, user accounts, favorites, and analytics.

This scaffold is intentionally self-contained so you can prototype quickly. Replace sample images and endpoints with your real assets and backend integrations.
*/
