# Build a personal Windows transfer ZIP from the same publication list as the launcher.
param([string]$Stage)
$ErrorActionPreference = 'Stop'
if (!$Stage) {
    & "$PSScriptRoot/../tools/release.ps1" -Target Windows
    return
}
Add-Type -AssemblyName System.IO.Compression.FileSystem
$root = Split-Path $PSScriptRoot
$version = & "$root/tools/version.ps1" -Stage $Stage
if ((Get-Item -LiteralPath "$Stage/Kill Team Guide.exe").VersionInfo.ProductVersion -ne $version) {
    throw 'Run Windows/build.ps1 to update the launcher version before packaging.'
}
$target = Join-Path $Stage "Kill Team Guide $version - Windows x64.zip"
$files = [ordered]@{}
$files['START HERE.txt'] = "$root/Windows/START HERE.txt"
$files['Windows/Kill Team Guide.exe'] = "$Stage/Kill Team Guide.exe"
foreach ($file in 'Microsoft.Web.WebView2.Core.dll','Microsoft.Web.WebView2.WinForms.dll','WebView2Loader.dll','WebView2-LICENSE.txt','WebView2-NOTICE.txt') {
    $files["Windows/$file"] = "$root/Windows/$file"
}
$files['app/index.html'] = "$root/app/index.html"
$html = Get-Content -LiteralPath $files['app/index.html'] -Raw -Encoding utf8
foreach ($match in [regex]::Matches($html,'(?:src|href)="([a-z0-9-]+\.(?:js|css))"')) {
    $file = $match.Groups[1].Value
    if ($file -eq 'book.js') { throw 'Private index excluded' }
    $files["app/$file"] = "$root/app/$file"
}
$files['app/version.js'] = Join-Path $Stage 'version.js'
foreach ($folder in 'vendor','img') {
    foreach ($item in Get-ChildItem -LiteralPath "$root/app/$folder" -File -Recurse) {
        if ($folder -eq 'img' -and $item.Extension -notin '.webp','.png','.jpg') { continue }
        if ($folder -eq 'vendor' -and $item.Extension -notin '.ttf','.js','.mjs','.txt') { continue }
        $files[$item.FullName.Substring($root.Length+1).Replace('\','/')] = $item.FullName
    }
}
if (($files.Keys -match '\.pdf$') -or !$files.Contains('app/native-data.js')) { throw 'Expected offline reference and no PDFs' }
foreach ($source in $files.Values) {
    if (!(Test-Path -LiteralPath $source -PathType Leaf)) { throw "Missing file $source" }
}
$partial = "$target.$([guid]::NewGuid()).part"
$archive = [IO.Compression.ZipFile]::Open($partial, [IO.Compression.ZipArchiveMode]::Create)
try {
    foreach ($pair in $files.GetEnumerator()) {
        $level = if ($pair.Key -match '\.(webp|jpg|png)$') { 'NoCompression' } else { 'Optimal' }
        [void][IO.Compression.ZipFileExtensions]::CreateEntryFromFile($archive,$pair.Value,$pair.Key,[IO.Compression.CompressionLevel]$level)
    }
} finally { $archive.Dispose() }
Move-Item -LiteralPath $partial -Destination $target -Force
Write-Output "$($files.Count) files with native reference pages and no PDFs"
Get-Item -LiteralPath $target | Select-Object FullName,Length
