export const API = "http://localhost:8000";

// Ubah respons error FastAPI menjadi { kolom: pesan } atau pesan umum.
// 422 -> detail adalah array: detail[0].msg dan detail[0].loc (mis. ["body","sks"])
// 404/409 -> detail adalah string
export function bacaGalat(detail) {
  if (Array.isArray(detail)) {
    const pertama = detail[0];
    const kolom = pertama.loc[pertama.loc.length - 1];
    return { kolom, pesan: pertama.msg };
  }
  return { kolom: null, pesan: String(detail) };
}
