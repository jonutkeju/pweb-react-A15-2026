# Aku Mw Magang

Aplikasi React untuk menemukan lowongan magang yang sesuai dengan skill dan menyimpan peluang yang menarik.

## Persiapan

- Node.js LTS dan npm

## Menjalankan aplikasi

```powershell
npm install
npm run dev
```

Buka alamat lokal yang ditampilkan Vite di terminal.

## Perintah pemeriksaan

```powershell
npx tsc --noEmit -p tsconfig.app.json
npm run lint
npm run build
```

Lowongan dimuat dari Remotive API. Pilih sumber **Lokal** untuk mencoba 15 lowongan dari `public/magang-fallback.json` tanpa bergantung pada API.
