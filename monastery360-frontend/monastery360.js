import React, { useEffect, useRef, useState } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";

// Sample monasteries (replace with GraphQL fetch later)
const SAMPLE_MONASTERIES = [
  {
    id: "rumtek",
    name: "Rumtek Monastery",
    coords: [88.6304, 27.1425],
    thumbnail: "/samples/rumtek-thumb.jpg",
    panorama: "/samples/rumtek-360.jpg",
    description: "Historic monastery with murals and living tradition.",
  },
  {
    id: "tashiding",
    name: "Tashiding Monastery",
    coords: [88.349, 27.33],
    thumbnail: "/samples/tashiding-thumb.jpg",
    panorama: "/samples/tashiding-360.jpg",
    description: "Cliff-top monastery with excellent views.",
  },
];

export default function Monastery360Page() {
  const mapContainer = useRef(null);
  const mapInstance = useRef(null);

  const [selected, setSelected] = useState(SAMPLE_MONASTERIES[0]);
  const [show360, setShow360] = useState(false);
  const [scanResult, setScanResult] = useState(null);
  const [querying, setQuerying] = useState(false);

  // Initialize Mapbox
  useEffect(() => {
    if (!mapContainer.current) return;
    mapboxgl.accessToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN || "";
    if (!mapInstance.current) {
      mapInstance.current = new mapboxgl.Map({
        container: mapContainer.current,
        style: "mapbox://styles/mapbox/streets-v11",
        center: selected.coords,
        zoom: 10,
      });

      SAMPLE_MONASTERIES.forEach((m) => {
        const el = document.createElement("div");
        el.className = "marker w-8 h-8 rounded-full border-2 border-white bg-indigo-600 shadow-lg";
        el.title = m.name;
        el.addEventListener("click", () => {
          setSelected(m);
          mapInstance.current?.flyTo({ center: m.coords, zoom: 13 });
        });
        new mapboxgl.Marker(el).setLngLat(m.coords).addTo(mapInstance.current);
      });
    } else {
      mapInstance.current.setCenter(selected.coords);
    }
  }, [selected]);

  // 360 Viewer
  const open360 = () => setShow360(true);
  const close360 = () => setShow360(false);

  // Image recognition
  async function handleImageScan(file) {
    setQuerying(true);
    setScanResult(null);
    try {
      const fd = new FormData();
      fd.append("image", file);

      const res = await fetch("http://localhost:4000/recognize", {
        method: "POST",
        body: fd,
      });
      if (!res.ok) throw new Error(`Server returned ${res.status}`);
      const data = await res.json();
      setScanResult(data);
    } catch (err) {
      console.error(err);
      setScanResult({ error: err.message || "Recognition failed" });
    } finally {
      setQuerying(false);
    }
  }

  function handleFileInput(e) {
    const f = e.target.files?.[0];
    if (!f) return;
    handleImageScan(f);
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <h1 className="text-2xl font-bold mb-4">Monastery360</h1>

      {/* Map */}
      <div className="rounded-xl overflow-hidden shadow h-96 mb-4">
        <div ref={mapContainer} className="w-full h-full" />
      </div>

      {/* Selected monastery */}
      <div className="bg-white p-4 rounded-xl shadow mb-4 flex gap-4">
        <img src={selected.thumbnail} alt="thumb" className="w-24 h-24 rounded object-cover" />
        <div>
          <h2 className="font-semibold">{selected.name}</h2>
          <p className="text-sm text-gray-600">{selected.description}</p>
          <button className="mt-2 px-3 py-1 bg-indigo-600 text-white rounded" onClick={open360}>
            Open 360
          </button>
        </div>
      </div>

      {/* Artifact scan */}
      <div className="bg-white p-4 rounded-xl shadow mb-4">
        <h2 className="font-semibold">Scan an artifact</h2>
        <input type="file" accept="image/*" onChange={handleFileInput} className="mt-2" />
        {querying && <p>Recognizing...</p>}
        {scanResult && (
          <div className="mt-2">
            <pre className="text-xs overflow-x-auto">{JSON.stringify(scanResult, null, 2)}</pre>
            {scanResult.filePath && (
              <img
                src={`http://localhost:4000/${scanResult.filePath}`}
                alt="Uploaded artifact"
                className="mt-2 max-w-xs"
              />
            )}
          </div>
        )}
      </div>

      {/* 360 Viewer Overlay */}
      {show360 && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center">
          <div className="relative w-full max-w-5xl h-[80vh] bg-black rounded-lg overflow-hidden">
            <button
              className="absolute top-3 right-3 z-50 bg-white/90 px-3 py-1 rounded"
              onClick={close360}
            >
              Close
            </button>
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
                  </a-scene>
                </body>
                </html>
              `}
              className="w-full h-full border-0"
            />
          </div>
        </div>
      )}
    </div>
  );
}
