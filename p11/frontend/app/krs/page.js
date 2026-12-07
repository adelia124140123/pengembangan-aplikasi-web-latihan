"use client";
// Tabel mata kuliah + formulir tambah yang terhubung ke FastAPI
import { useEffect, useState } from "react";
import { API, bacaGalat } from "../../lib/api";

const KOSONG = { kode: "", nama: "", sks: "" };

export default function Krs() {
  const [matkul, setMatkul] = useState([]);
  const [form, setForm] = useState(KOSONG);
  const [galatKolom, setGalatKolom] = useState({}); // { kode: "...", nama: "...", sks: "..." }
  const [galatUmum, setGalatUmum] = useState("");
  const [berhasil, setBerhasil] = useState("");

  async function muat() {
    try {
      const r = await fetch(`${API}/matkul`);
      setMatkul(await r.json());
    } catch {
      setGalatUmum("Gagal terhubung ke server FastAPI (localhost:8000)");
    }
  }
  useEffect(() => { muat(); }, []);

  function ubah(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function kirim(e) {
    e.preventDefault();
    setGalatKolom({}); setGalatUmum(""); setBerhasil("");

    // sks dikirim sebagai angka; kolom kosong tetap dikirim agar FastAPI yang memvalidasi
    const body = { ...form, sks: form.sks === "" ? null : Number(form.sks) };
    try {
      const r = await fetch(`${API}/matkul`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await r.json();
      if (r.status === 201) {
        setBerhasil(`Berhasil menambah ${data.nama}`);
        setForm(KOSONG);
        muat();
      } else {
        const { kolom, pesan } = bacaGalat(data.detail);
        if (kolom && ["kode", "nama", "sks"].includes(kolom)) setGalatKolom({ [kolom]: pesan });
        else setGalatUmum(pesan);
      }
    } catch {
      setGalatUmum("Gagal terhubung ke server FastAPI");
    }
  }

  async function hapus(kode) {
    const r = await fetch(`${API}/matkul/${kode}`, { method: "DELETE" });
    if (r.status === 204) muat();
    else setGalatUmum(bacaGalat((await r.json()).detail).pesan);
  }

  return (
    <main>
      <h1>KRS</h1>
      <table border="1" cellPadding="6">
        <thead>
          <tr><th>Kode</th><th>Nama</th><th>SKS</th><th>Aksi</th></tr>
        </thead>
        <tbody>
          {matkul.map((m) => (
            <tr key={m.kode}>
              <td>{m.kode}</td><td>{m.nama}</td><td>{m.sks}</td>
              <td><button onClick={() => hapus(m.kode)}>Hapus</button></td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2>Tambah mata kuliah</h2>
      <form onSubmit={kirim} noValidate>
        <p>
          <label>Kode <input name="kode" value={form.kode} onChange={ubah} placeholder="IF25-21020" /></label>
          {galatKolom.kode && <span role="alert"> {galatKolom.kode}</span>}
        </p>
        <p>
          <label>Nama <input name="nama" value={form.nama} onChange={ubah} /></label>
          {galatKolom.nama && <span role="alert"> {galatKolom.nama}</span>}
        </p>
        <p>
          <label>SKS <input name="sks" type="number" value={form.sks} onChange={ubah} /></label>
          {galatKolom.sks && <span role="alert"> {galatKolom.sks}</span>}
        </p>
        <button type="submit">Tambah</button>
      </form>
      {galatUmum && <p role="alert">{galatUmum}</p>}
      {berhasil && <p style={{ color: "green" }}>{berhasil}</p>}
      <p><a href="/">Kembali ke beranda</a></p>
    </main>
  );
}
