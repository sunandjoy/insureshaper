$ErrorActionPreference = "Stop"
$zipFile = "nodejs.zip"
$destDir = "."

Write-Host "Waiting for file to be released..."
Start-Sleep -Seconds 5

Write-Host "Extracting $zipFile to $destDir..."

try {
    $shell = New-Object -ComObject Shell.Application
    $zip = $shell.Namespace((Resolve-Path $zipFile).Path)
    $dest = $shell.Namespace((Resolve-Path $destDir).Path)
    
    $items = $zip.Items()
    $dest.CopyHere($items, 0x10)
    
    Write-Host "Extraction completed successfully!"
} catch {
    Write-Host "Error: $_"
    exit 1
}
