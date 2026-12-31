# The manifest version is shared by both packages and the offline interface.
param([string]$Stage)
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot
$version = ([xml](Get-Content -LiteralPath "$root/Android/AndroidManifest.xml" -Raw)).manifest.versionName
if ($version -notmatch '^\d+\.\d+(\.\d+)?$') { throw 'Missing release version' }
$file = if ($Stage) { Join-Path $Stage 'version.js' } else { "$root/app/version.js" }
$js = "const appVersion='$version'"
if (!(Test-Path -LiteralPath $file) -or (Get-Content -LiteralPath $file -Raw).Trim() -cne $js) {
    Set-Content -LiteralPath $file -Value $js -Encoding ascii
}
$version
