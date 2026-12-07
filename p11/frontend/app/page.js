"use client";
// Beranda: daftar mata kuliah dari API FastAPI (bukan lagi matkul.json)
import { useEffect, useState } from "react";
import KartuMatkul from "../components/KartuMatkul";
import { API } from "../lib/api";

const B = 2; // digit kedua dari belakang NIM 124140123 = 2
const BATAS_SKS = 20 + B;

export default function Beranda() {
  const [matkul, setMatkul] = useState([]);
  const [diambil, setDiambil] = useState([]);
  const [memuat, setMemuat] = useState(true);
  const [galat, setGalat] = useState("");

  useEffect(() => {
    fetch(`${API}/matkul`)
      .then((r) => {
        if (!r.ok) throw new Error(`Server membalas ${r.status}`);
        return r.json();
      })
      .then(setMatkul)
      .catch((e) => setGalat(`Gagal memuat data: ${e.message}`))
      .finally(() => setMemuat(false));
  }, []);

  const totalSks = diambil.reduce((t, m) => t + m.sks, 0);

  function ambil(m) {
    if (diambil.some((d) => d.kode === m.kode)) return;
    if (totalSks + m.sks > BATAS_SKS) {
      setGalat(`Batas ${BATAS_SKS} SKS terlampaui`);
      return;
    }
    setGalat("");
    setDiambil([...diambil, m]);
  }

  return (
    <main>
      <h1>Mata kuliah</h1>
      <p>Total SKS: {totalSks} / {BATAS_SKS}</p>
      {memuat && <p>Memuat...</p>}
      {galat && <p role="alert">{galat}</p>}
      {matkul.map((m) => (
        <div key={m.kode}>
          <KartuMatkul {...m} />
          <button onClick={() => ambil(m)} disabled={diambil.some((d) => d.kode === m.kode)}>
            Ambil mata kuliah
          </button>
        </div>
      ))}
      <p><a href="/krs">Kelola mata kuliah (tabel + formulir)</a></p>
    </main>
  );
}
