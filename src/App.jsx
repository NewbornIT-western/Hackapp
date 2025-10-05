import { useEffect, useMemo, useState } from "react";
import "./App.css";

const debounce = (fn, wait = 300) => {
  let t; return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), wait); };
};

export default function App() {
  const [q, setQ] = useState("");
  const [qDebounced, setQDebounced] = useState("");
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // cập nhật qDebounced sau 300ms
  useEffect(() => debounce(setQDebounced, 300)(q), [q]);

  // fetch 1 lần khi mở trang
  useEffect(() => {
    const ac = new AbortController();
    (async () => {
      try {
        setLoading(true); setError("");
        const res = await fetch("https://dummyjson.com/products?limit=100", { signal: ac.signal });
        if (!res.ok) throw new Error("HTTP " + res.status);
        const data = await res.json();
        setRows(data.products || []);
      } catch (e) {
        if (e.name !== "AbortError") setError(e.message);
      } finally {
        setLoading(false);
      }
    })();
    return () => ac.abort();
  }, []);

  const filtered = useMemo(() => {
    const k = qDebounced.trim().toLowerCase();
    if (!k) return rows;
    return rows.filter(p =>
      [p.title, p.brand, p.category].some(v => String(v).toLowerCase().includes(k))
    );
  }, [rows, qDebounced]);

  return (
    <main style={{ maxWidth: 860, margin: "32px auto", padding: "0 16px", fontFamily: "system-ui" }}>
      <h1>Hackapp — Day 1</h1>

      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Tìm theo tên / brand / category…"
        aria-label="Ô tìm kiếm"
        style={{ width: "100%", padding: 12, borderRadius: 8, border: "1px solid #ddd", marginBottom: 12 }}
      />

      {loading && <p>Đang tải…</p>}
      {error && <p style={{ color: "crimson" }}>Lỗi: {error}</p>}
      {!loading && !error && filtered.length === 0 && <p>Không có dữ liệu phù hợp.</p>}

      <ul style={{ listStyle: "none", padding: 0, display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(220px,1fr))", gap: 12 }}>
        {filtered.map(p => (
          <li key={p.id} style={{ border: "1px solid #eee", borderRadius: 12, padding: 12 }}>
            <strong>{p.title}</strong>
            <div>Brand: {p.brand}</div>
            <div>Category: {p.category}</div>
            <div>Price: ${p.price}</div>
          </li>
        ))}
      </ul>
    </main>
  );
}
