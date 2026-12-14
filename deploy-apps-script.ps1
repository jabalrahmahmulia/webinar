# Deploy lokal ke Google Apps Script (update deployment aktif tanpa mengubah URL)
$ErrorActionPreference = "Stop"

Push-Location "$PSScriptRoot\apps-script"
try {
  clasp push --force
  clasp deploy -i "AKfycbzP9zn1bpHWaoi9UEwXpmMF7X6vIcIMO87sjEJOrHDWpoDY23SrXQX2WaRBseXYAhn9" --description "Manual deploy $(Get-Date -Format 'yyyy-MM-dd HH:mm')"
} finally {
  Pop-Location
}
