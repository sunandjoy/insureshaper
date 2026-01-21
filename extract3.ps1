$ErrorActionPreference = "Stop"

Add-Type -AssemblyName System.IO.Compression.FileSystem

$zipPath = "nodejs.zip"
$destPath = "."

Write-Host "Extracting $zipPath to $destPath..."

try {
    $zip = [System.IO.Compression.ZipFile]::OpenRead($zipPath)
    
    foreach ($entry in $zip.Entries) {
        $destPathEntry = Join-Path $destPath $entry.FullName
        
        if ($entry.FullName.EndsWith('/')) {
            # Directory
            if (-not (Test-Path $destPathEntry)) {
                New-Item -ItemType Directory -Path $destPathEntry | Out-Null
            }
        } else {
            # File
            $destDir = Split-Path $destPathEntry -Parent
            if (-not (Test-Path $destDir)) {
                New-Item -ItemType Directory -Path $destDir -Force | Out-Null
            }
            
            [System.IO.Compression.ZipFileExtensions]::ExtractToFile($entry, $destPathEntry, $true)
        }
    }
    
    $zip.Dispose()
    
    Write-Host "Extraction completed successfully!"
} catch {
    Write-Host "Error: $_"
    exit 1
}
