$ErrorActionPreference = "Stop"

Add-Type -AssemblyName System.IO.Compression.FileSystem

$zipPath = "node.zip"
$destPath = "."

Write-Host "Extracting $zipPath to $destPath..."

try {
    [System.IO.Compression.ZipFile]::ExtractToDirectory($zipPath, $destPath)
    Write-Host "Extraction completed successfully!"
} catch {
    Write-Host "Error: $_"
    exit 1
}
