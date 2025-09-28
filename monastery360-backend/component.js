export default function Monastery360Page() {
  const [scanResult, setScanResult] = useState(null);
  const [querying, setQuerying] = useState(false);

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

  // ← Add handleFileInput here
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
      {scanResult && <pre>{JSON.stringify(scanResult, null, 2)}</pre>}
    </div>
  );
}
