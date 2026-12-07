from fastapi import FastAPI, HTTPException, Query, Response, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

app = FastAPI(title="API KRS")

# CORS: izinkan halaman Next.js di localhost:3000 memanggil API ini
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# NIM 124140123 -> A = 3 (digit terakhir), jadi batas bawaan = 5 + A = 8
A = 3
BATAS_BAWAAN = 5 + A

DATA: list[dict] = [
    {"kode": "IF25-22014", "nama": "Pengembangan Aplikasi Web", "sks": 3},
    {"kode": "IF25-22017", "nama": "Pengembangan Aplikasi Mobile", "sks": 3},
    {"kode": "IF25-21012", "nama": "Basis Data", "sks": 3},
    {"kode": "IF25-21099", "nama": "Kerja Praktik", "sks": 2},
]


# ---------- Model ----------
class MatkulIn(BaseModel):
    kode: str = Field(pattern=r"^IF\d{2}-\d{5}$", examples=["IF25-21020"])
    nama: str = Field(min_length=3, examples=["Jaringan Komputer"])
    sks: int = Field(ge=1, le=6, examples=[3])


class MatkulUbah(BaseModel):
    """Body untuk PUT: kode diambil dari path, jadi tidak ikut di body."""
    nama: str = Field(min_length=3)
    sks: int = Field(ge=1, le=6)


class MatkulOut(BaseModel):
    kode: str
    nama: str
    sks: int


def cari(kode: str) -> dict | None:
    return next((m for m in DATA if m["kode"] == kode), None)


# ---------- Bagian 1 ----------
@app.get("/")
def beranda():
    return {"pesan": "API KRS berjalan"}


# ---------- Bagian 2 ----------
@app.get("/halo/{nama}")
def halo(nama: str):
    return {"pesan": f"Halo, {nama}! Selamat datang di API KRS."}


@app.get("/matkul", response_model=list[MatkulOut])
def daftar_matkul(
    sks: int | None = None,
    batas: int = Query(default=BATAS_BAWAAN, ge=1),
):
    hasil = DATA if sks is None else [m for m in DATA if m["sks"] == sks]
    return hasil[:batas]


@app.get("/matkul/{kode}", response_model=MatkulOut)
def detail_matkul(kode: str):
    matkul = cari(kode)
    if matkul is None:
        raise HTTPException(status_code=404, detail=f"Mata kuliah {kode} tidak ditemukan")
    return matkul


# ---------- Bagian 3 & 4 ----------
@app.post("/matkul", response_model=MatkulOut, status_code=status.HTTP_201_CREATED)
def tambah_matkul(data: MatkulIn):
    if cari(data.kode):
        raise HTTPException(status_code=409, detail=f"Kode {data.kode} sudah ada")
    baru = data.model_dump()
    DATA.append(baru)
    return baru


@app.put("/matkul/{kode}", response_model=MatkulOut)
def ubah_matkul(kode: str, data: MatkulUbah):
    matkul = cari(kode)
    if matkul is None:
        raise HTTPException(status_code=404, detail=f"Mata kuliah {kode} tidak ditemukan")
    matkul.update(data.model_dump())
    return matkul


@app.delete("/matkul/{kode}", status_code=status.HTTP_204_NO_CONTENT)
def hapus_matkul(kode: str):
    matkul = cari(kode)
    if matkul is None:
        raise HTTPException(status_code=404, detail=f"Mata kuliah {kode} tidak ditemukan")
    DATA.remove(matkul)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
