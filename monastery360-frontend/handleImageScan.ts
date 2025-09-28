async function handleImageScan(file: File) {
  setQuerying(true);
  setScanResult(null);

  try {
    // Prepare form data
    const fd = new FormData();
    fd.append("image", file);

    // Call your backend /recognize endpoint
    const res = await fetch("http://localhost:4000/recognize", {
      method: "POST",
      body: fd,
    });

    if (!res.ok) throw new Error(`Server returned ${res.status}`);

    const data = await res.json();
    // data contains the mocked recognition result from backend
    setScanResult(data);
  } catch (err: any) {
    console.error(err);
    setScanResult({ error: err.message || "Recognition failed" });
  } finally {
    setQuerying(false);
  }
}
