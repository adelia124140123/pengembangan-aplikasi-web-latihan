import gaya from "./kartu.module.css";

export default function KartuMatkul({ kode, nama, sks }) {
  return (
    <article className={gaya.kartu}>
      <h2>{nama}</h2>
      <p>{kode} · {sks} SKS</p>
    </article>
  );
}
