# Deploy lokal ke Google Apps Script (update deployment aktif tanpa mengubah URL)
$ErrorActionPreference = "Stop"

Push-Location "$PSScriptRoot\apps-script"
try {
  clasp push --force
  clasp deploy -i "AKfycbwxhjrBCniIvNrroaucKZwWSfiY3gH3MOPh2dtQkC_DAFtivq3y1gY7A-VL8hIrqo6J" --description "Manual deploy $(Get-Date -Format 'yyyy-MM-dd HH:mm')"
} finally {
  Pop-Location
}
