import React, { useState } from "react";

export default function Monastery360Page() {
  const [scanResult, setScanResult] = useState(null);
  const [querying, setQuerying] = useState(false);

  // Function to send image to backend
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

  // File input handler
  function handleFileInput(e) {
    const f = e.target.files?.[0];
    if (!f) return;
    handleImageScan(f);
  }

  return (
    <div>
      <h2>Scan an artifact</h2>
      <input type="file" accept="image/*" onChange={handleFileInput} />

      {querying && <p>Recognizing...</p>}

      {scanResult && (
        <div>
          <pre>{JSON.stringify(scanResult, null, 2)}</pre>
          {/* Show uploaded image */}
          {scanResult.filePath && (
            <img
              src={`http://localhost:4000/${scanResult.filePath}`}
              alt="Uploaded artifact"
              style={{ maxWidth: "300px", marginTop: "10px" }}
            />
          )}
        </div>
      )}
    </div>
  );
}
