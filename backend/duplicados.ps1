Write-Host "🔍 Buscando archivos duplicados por nombre..." -ForegroundColor Cyan

# Lista todos los archivos (excluyendo node_modules y dist)
$archivos = Get-ChildItem -Recurse -File -Exclude node_modules, dist

# Agrupar por nombre de archivo (sin ruta completa)
$duplicados = $archivos | Group-Object Name | Where-Object { $_.Count -gt 1 }

if ($duplicados.Count -eq 0) {
    Write-Host "✅ No se encontraron archivos duplicados por nombre." -ForegroundColor Green
} else {
    Write-Host "`n❌ Archivos duplicados encontrados:" -ForegroundColor Red
    foreach ($grupo in $duplicados) {
        Write-Host "`n📄 Nombre: $($grupo.Name)" -ForegroundColor Yellow
        foreach ($archivo in $grupo.Group) {
            Write-Host "   ↪ Ruta: $($archivo.FullName)" -ForegroundColor Gray
        }
    }
}
