# The WebViews may read only the files used by the bilingual catalogue.
# Do not discover documents by scanning the user's PDF directories.
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot
$data = Get-Content -LiteralPath "$root/app/data.js" -Encoding utf8 -Raw
$ops = Get-Content -LiteralPath "$root/app/ops.js" -Encoding utf8 -Raw
$main = [regex]::Match($data,'^const DB=(.+?),keywords=').Groups[1].Value | ConvertFrom-Json
$missions = [regex]::Match($ops,'(?m)^const missionDocs=(.+)$').Groups[1].Value | ConvertFrom-Json
if (!$main -or !$missions) { throw 'Missing publication catalogue' }
foreach ($doc in @($main) + @($missions)) {
    if (!$doc.team -and $doc.slug -notin 'warcom-core-rules','universal-equipment','kill-team-lite-rules','ops-companion','ops-log') {
        throw "Unreviewed publication: $($doc.slug)"
    }
    if ($doc.files.Count -ne 2) { throw "Missing language: $($doc.slug)" }
    foreach ($name in $doc.files) {
        if ($name -cnotmatch '^(eng|chi)_[a-zA-Z0-9_-]+\.pdf$' -or $name -match 'core[_-]?book') {
            throw "Unexpected publication name: $name"
        }
        $folder = if ($name.StartsWith('chi_')) {'Chinese'} else {'English'}
        Get-Item -LiteralPath "$root/PDFs/$folder/$name"
    }
}
