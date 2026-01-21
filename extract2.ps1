$ErrorActionPreference = "Stop"

Write-Host "Starting extraction..."

$shell = New-Object -ComObject Shell.Application
$zipFile = (Resolve-Path "nodejs.zip").Path
$destDir = (Get-Location).Path

Write-Host "Opening zip file: $zipFile"
$zip = $shell.NameSpace($zipFile)

Write-Host "Getting items from zip..."
$items = $zip.Items()

Write-Host "Found $($items.Count) items"

Write-Host "Destination: $destDir"
$dest = $shell.NameSpace($destDir)

Write-Host "Copying items..."
$flags = 0x10  # Overwrite existing files
$dest.CopyHere($items, $flags)

Write-Host "Waiting for extraction to complete..."
Start-Sleep -Seconds 10

Write-Host "Extraction completed!"

$shell = $null
[GC]::Collect()
[GC]::WaitForPendingFinalizers()
