param(
  [string]$Message = "Actualizacion cafeteria $(Get-Date -Format 'yyyy-MM-dd HH:mm')"
)

# Publica cambios de CODIGO hechos en esta carpeta.
# (Los textos, fotos y productos se editan desde el panel: <sitio>/#admin)

$ErrorActionPreference = 'Stop'
$repo = $PSScriptRoot

Push-Location $repo
try {
  # El panel admin hace commits directo en GitHub: traerlos antes de publicar.
  git pull --rebase origin main
  if ($LASTEXITCODE -ne 0) { throw 'git pull fallo. Resuelve los conflictos y reintenta.' }

  npm run build
  if ($LASTEXITCODE -ne 0) { throw 'La compilacion fallo. Revisa el proyecto antes de publicar.' }

  git add -A
  if (-not (git status --porcelain)) {
    Write-Host 'No hay cambios para publicar.'
    exit 0
  }

  git commit -m $Message
  if ($LASTEXITCODE -ne 0) { throw 'git commit fallo.' }

  git push origin main
  if ($LASTEXITCODE -ne 0) { throw 'git push fallo.' }

  Write-Host 'Publicado. GitHub Pages se actualiza en 1-2 minutos.'
} finally {
  Pop-Location
}
