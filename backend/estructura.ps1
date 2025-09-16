Write-Host "`n📁 Estructura completa del backend (monseo-backend):`n" -ForegroundColor Cyan

function Mostrar-Estructura {
    param (
        [string]$Ruta,
        [string]$Prefijo = ""
    )

    # Filtrar carpetas basura
    $items = Get-ChildItem -Path $Ruta -Force | Where-Object {
        $_.Name -notin @("node_modules", "dist", ".git") -and $_.Name -notmatch '^\..*'
    }

    foreach ($item in $items) {
        $name = $item.Name

        if ($item.PSIsContainer) {
            Write-Host "$Prefijo📁 $name" -ForegroundColor Yellow
            Mostrar-Estructura -Ruta $item.FullName -Prefijo "$Prefijo    "
        }
        else {
            Write-Host "$Prefijo└── $name" -ForegroundColor Gray
        }
    }
}

# Punto de partida
Mostrar-Estructura -Ruta ".\src"

# Agregar public si existe
if (Test-Path ".\public") {
    Write-Host "`n📁 public" -ForegroundColor Yellow
    Get-ChildItem ".\public" -File | ForEach-Object {
        Write-Host "    └── $($_.Name)" -ForegroundColor Gray
    }
}
