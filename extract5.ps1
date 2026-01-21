$ErrorActionPreference = "Stop"

$zipPath = "node.zip"
$destPath = "."

Write-Host "Waiting for file to be released..."
Start-Sleep -Seconds 3

Write-Host "Checking if file exists..."
if (-not (Test-Path $zipPath)) {
    Write-Host "Error: File not found: $zipPath"
    exit 1
}

Write-Host "Extracting $zipPath to $destPath..."

try {
    $shell = New-Object -ComObject Shell.Application
    $zip = $shell.NameSpace((Resolve-Path $zipPath).Path)
    $dest = $shell.NameSpace((Resolve-Path $destPath).Path)
    
    Write-Host "Copying files..."
    $flags = 0x10  # Overwrite existing files
    $dest.CopyHere($zip.Items(), $flags)
    
    Write-Host "Waiting for extraction to complete..."
    Start-Sleep -Seconds 15
    
    Write-Host "Extraction completed!"
    
    $shell = $null
    [GC]::Collect()
    [GC]::WaitForPendingFinalizers()
} catch {
    Write-Host "Error: $_"
    exit 1
}
