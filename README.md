# Form Pendaftaran Event SD Parenting — Jabal Rahmah Mulia

Form pendaftaran peserta Event SD Parenting yang terhubung langsung ke Google Spreadsheet melalui Google Apps Script, dengan antarmuka web statis siap tayang di GitHub Pages dan auto-deploy Apps Script via GitHub Actions.

## Informasi Integrasi
- **Spreadsheet ID**: `1tQqQUJy9ZOqBP0Es0Wtmn39F8ewFIk4EiZvISlzgmac`
- **Apps Script ID**: `1iieHPbxzeBQ46O5NvbbAcW3sW0dv_d8O-YA4VYDXhd33dqDYEveNf2k6`
- **Deployment ID**: `AKfycbwxhjrBCniIvNrroaucKZwWSfiY3gH3MOPh2dtQkC_DAFtivq3y1gY7A-VL8hIrqo6J`
- **Web App URL**: `https://script.google.com/macros/s/AKfycbwxhjrBCniIvNrroaucKZwWSfiY3gH3MOPh2dtQkC_DAFtivq3y1gY7A-VL8hIrqo6J/exec`
- **Grup WhatsApp**: `https://chat.whatsapp.com/HfHCgk1GlMJATS12UwZ9Sz?s=cl&p=a&iam=2`

## Struktur Proyek
- `index.html`, `styles.css`, `app.js` — Halaman form pendaftaran (untuk GitHub Pages).
- `apps-script/Code.gs`, `apps-script/appsscript.json` — Backend Google Apps Script.
- `.github/workflows/deploy-apps-script.yml` — Workflow GitHub Actions untuk auto-deploy perubahan di `apps-script/` ke Google Apps Script.
- `deploy-apps-script.ps1` — Skrip PowerShell untuk deploy langsung dari komputer lokal.

## Setup Auto-Deploy Apps Script (GitHub Actions)
Agar setiap `git push` ke branch `main` otomatis memperbarui deployment Apps Script:
1. Buka repository di GitHub: **Settings → Secrets and variables → Actions → New repository secret**.
2. Buat secret bernama `CLASPRC_JSON`.
3. Isi nilainya dengan isi file `C:\Users\<USER>\.clasprc.json` dari komputer yang sudah login `clasp`.

## Mengaktifkan GitHub Pages
1. Buka **Settings → Pages** di repository GitHub.
2. Pada bagian **Build and deployment**, pilih **Source: Deploy from a branch**.
3. Pilih branch `main` dan folder `/ (root)`, lalu klik **Save**.
