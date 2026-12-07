# P11 - FastAPI (Pengembangan Aplikasi Web, IF25-22014)

NIM 124140123 -> A = 3 (batas bawaan 5 + A = 8), B = 2 (batas SKS 20 + B = 22).

## Menjalankan backend
```bash
cd p11/backend
python -m venv .venv
.venv\Scripts\activate          # Windows (PowerShell)
pip install -r requirements.txt
fastapi dev main.py             # http://localhost:8000/docs
```

## Menjalankan frontend
```bash
cd p11/frontend
npm install
npm run dev                     # http://localhost:3000 dan /krs
```
