#requires -Version 7.2
# The platform entry points delegate here. All publication is local to this project.
param([ValidateSet('Both','Windows','Android','Launcher')][string]$Target='Both')
$ErrorActionPreference = 'Stop'
$root = (Get-Item -LiteralPath (Split-Path $PSScriptRoot)).FullName
$windows = $Target -in 'Both','Windows'
$android = $Target -in 'Both','Android'
$launcher = $windows -or $Target -eq 'Launcher'
$temp = Join-Path $root 'tmp'

function Assert-RealPath([string]$Path) {
    $item = Get-Item -Force -LiteralPath $Path
    if (($item.Attributes -band [IO.FileAttributes]::ReparsePoint) -or
        $item.FullName -ne [IO.Path]::GetFullPath($Path)) { throw "Unexpected link or path: $Path" }
}

function Confirm-Package([string]$Path, [string]$Prefix, [hashtable]$Payload) {
    $archive = [IO.Compression.ZipFile]::OpenRead($Path)
    try {
        $names = [Collections.Generic.HashSet[string]]::new([StringComparer]::OrdinalIgnoreCase)
        foreach ($entry in $archive.Entries) {
            $key = $entry.FullName
            if (!$names.Add($key) -or $key -match '\\|(^|/)\.\.(/|$)|^/|\.pdf$|/book\.js$') {
                throw "Unexpected package entry: $key"
            }
            if ($key.StartsWith($Prefix) -and $entry.Name -and !$Payload.ContainsKey($key.Substring($Prefix.Length))) {
                throw "Unexpected asset: $key"
            }
        }
        foreach ($name in $Payload.Keys) {
            $entry = $archive.GetEntry($Prefix+$name)
            if (!$entry) { throw "Missing asset: $name" }
            $stream = $entry.Open()
            try { $hash = [Convert]::ToHexString([Security.Cryptography.SHA256]::HashData($stream)) }
            finally { $stream.Dispose() }
            if ($hash -ne $Payload[$name]) { throw "Content mismatch: $name" }
        }
        if ($Prefix -eq 'app/') {
            $exe = $archive.GetEntry('Windows/Kill Team Guide.exe').Open()
            try { $hash = [Convert]::ToHexString([Security.Cryptography.SHA256]::HashData($exe)) }
            finally { $exe.Dispose() }
            if ($hash -ne (Get-FileHash -LiteralPath "$stage/Kill Team Guide.exe").Hash) { throw 'Launcher mismatch' }
        } elseif (!$archive.GetEntry('classes.dex') -or !$archive.GetEntry('AndroidManifest.xml')) {
            throw 'Missing Android application code'
        }
    } finally { $archive.Dispose() }
}

function Get-GuideAssets {
    $files = @{'index.html'="$root/app/index.html"}
    $html = Get-Content -Raw -LiteralPath $files['index.html']
    foreach ($m in [regex]::Matches($html,'(?:src|href)="([a-z0-9-]+\.(?:js|css))"')) {
        $name = $m.Groups[1].Value
        $files[$name] = "$root/app/$name"
    }
    foreach ($name in 'version.js','app.js','native-data.js','data.js') {
        if (!$files.ContainsKey($name)) { throw "Missing reference in app/index.html: $name" }
    }
    $files['version.js'] = "$stage/version.js"
    foreach ($folder in 'vendor','img') {
        foreach ($item in Get-ChildItem -LiteralPath "$root/app/$folder" -File -Recurse) {
            if ($folder -eq 'vendor' -and $item.Extension -notin '.js','.mjs','.ttf','.txt') { continue }
            if ($folder -eq 'img' -and $item.Extension -notin '.png','.jpg','.webp') { continue }
            $name = [IO.Path]::GetRelativePath("$root/app",$item.FullName).Replace('\','/')
            $files[$name] = $item.FullName
        }
    }
    $hashes = @{}
    foreach ($name in $files.Keys) {
        $stream = [IO.File]::OpenRead($files[$name])
        try { $hashes[$name] = [Convert]::ToHexString([Security.Cryptography.SHA256]::HashData($stream)) }
        finally { $stream.Dispose() }
    }
    return $hashes
}

# Check both the filename and the embedded version before retiring an older Windows build.
function Remove-PreviousGuideZips {
    Assert-RealPath "$root/Release"
    Assert-RealPath "$root/Release/Windows"
    foreach ($file in Get-ChildItem -LiteralPath "$root/Release/Windows" -File -Filter '*.zip') {
        if ($file.Name -cnotmatch '^Kill Team Guide (\d+\.\d+(?:\.\d+)?) - Windows x64\.zip$') { continue }
        $old = $Matches[1]
        try {
            if ([version]$old -ge [version]$version) { continue }
            Assert-RealPath $file.FullName
            $zip = [IO.Compression.ZipFile]::OpenRead($file.FullName)
            try {
                $entry = $zip.GetEntry('app/version.js')
                if (!$entry -or $entry.Length -gt 256 -or !$zip.GetEntry('Windows/Kill Team Guide.exe') -or
                    !$zip.GetEntry('app/index.html')) { continue }
                $reader = [IO.StreamReader]::new($entry.Open())
                try { $tag = $reader.ReadToEnd().Trim() } finally { $reader.Dispose() }
                if ($tag -cne "const appVersion='$old'") { continue }
            } finally { $zip.Dispose() }
            Remove-Item -LiteralPath $file.FullName -Force
            Write-Host "Removed superseded package $($file.Name)"
        } catch { Write-Warning "Kept $($file.Name): $_" }
    }
}

function Remove-GuideWorkspace([string]$Path) {
    Assert-RealPath $root
    Assert-RealPath $temp
    Assert-RealPath $Path
    $resolved = (Resolve-Path -LiteralPath $Path).Path
    if ($resolved -ne $Path -or [IO.Path]::GetDirectoryName($resolved) -ne $temp -or
        [IO.Path]::GetFileName($resolved) -cnotmatch '^guide-build-[a-f0-9]{32}$') { throw "Unsafe build location: $Path" }
    foreach ($item in Get-ChildItem -LiteralPath $resolved -Recurse -Force) {
        if (($item.Attributes -band [IO.FileAttributes]::ReparsePoint) -or
            !$item.FullName.StartsWith($resolved+'\',[StringComparison]::OrdinalIgnoreCase)) {
            throw "Unexpected entry under $resolved"
        }
    }
    Remove-Item -LiteralPath $resolved -Recurse -Force
}

# Keep backups only until the entire set, including local launchers, has been verified.
function Publish-GuideFiles([Collections.IDictionary]$Outputs) {
    $done = [Collections.Generic.Stack[object]]::new()
    try {
        foreach ($relative in $Outputs.Keys) {
            $path = Join-Path $root $relative
            $source = $Outputs[$relative]
            $hash = (Get-FileHash -LiteralPath $source).Hash
            $backup = $null
            if (Test-Path -LiteralPath $path) {
                Assert-RealPath $path
                if ((Get-FileHash -LiteralPath $path).Hash -eq $hash) { continue }
                $backup = Join-Path $stage "prior-$($done.Count)"
                [IO.File]::Replace($source,$path,$backup)
            } else {
                [IO.File]::Move($source,$path)
            }
            $done.Push(@{Path=$path; Backup=$backup})
            if ((Get-FileHash -LiteralPath $path).Hash -ne $hash) { throw "Installation mismatch: $path" }
        }
    } catch {
        $failure = $_
        while ($done.Count) {
            $entry = $done.Pop()
            try {
                if ($entry.Backup) { [IO.File]::Move($entry.Backup,$entry.Path,$true) }
                else { Remove-Item -LiteralPath $entry.Path -Force }
            } catch {
                $script:keepWorkspace = $true
                Write-Warning "Restore failed for $($entry.Path). Recovery files retained in $stage"
            }
        }
        throw $failure
    }
}

$lock = [Threading.Mutex]::new($false,'Local\KillTeamGuideRelease')
$locked = $false
$stage = $null
$keepWorkspace = $false
Push-Location -LiteralPath $root
try {
    try { $locked = $lock.WaitOne(0) } catch [Threading.AbandonedMutexException] { $locked = $true }
    if (!$locked) { throw 'Another guide build is running.' }
    Assert-RealPath $root
    foreach ($dir in 'app','Windows','Android','tmp','Release','Release/Windows','Release/Android') {
        $path = Join-Path $root $dir
        if (!(Test-Path -LiteralPath $path)) { New-Item -Path $path -ItemType Directory | Out-Null }
        Assert-RealPath $path
    }
    $stage = (New-Item -ItemType Directory -Path (Join-Path $temp ("guide-build-"+[guid]::NewGuid().ToString('N')))).FullName
    $version = & "$PSScriptRoot/version.ps1" -Stage $stage
    $outputs = [ordered]@{}
    if ($launcher) {
        & "$root/Windows/build.ps1" -Stage $stage
        $outputs['Windows/Kill Team Guide.exe'] = "$stage/Kill Team Guide.exe"
    }
    $zipName = "Kill Team Guide $version - Windows x64.zip"
    if ($windows) { & "$root/Windows/package.ps1" -Stage $stage | Out-Host }
    if ($android) {
        $apkName = 'Kill Team Guide.apk'
        $live = Join-Path "$root/Release/Android" $apkName
        if (Test-Path -LiteralPath $live) {
            $badging = & "$root/tmp/deps/sdk/android-15/aapt.exe" dump badging $live
            $manifest = ([xml](Get-Content -LiteralPath "$root/Android/AndroidManifest.xml" -Raw)).manifest
            if ($LASTEXITCODE -or $badging[0] -notmatch "^package: name='([^']+)' versionCode='(\d+)' versionName='([\d.]+)'") {
                throw 'Cannot verify the installed Android release.'
            }
            if ($Matches[1] -ne $manifest.package -or [long]$Matches[2] -gt [long]$manifest.versionCode -or
                [version]$Matches[3] -gt [version]$version) { throw 'Refusing an Android package change or downgrade.' }
        }
        & "$root/Android/build.ps1" -Stage $stage | Out-Host
    }
    if ($windows -or $android) { $payload = Get-GuideAssets }
    if ($windows) {
        Confirm-Package "$stage/$zipName" 'app/' $payload
        $outputs["Release/Windows/$zipName"] = "$stage/$zipName"
        $index = "$root/Release/README.md"
        if (Test-Path -LiteralPath $index) {
            $content = Get-Content -LiteralPath $index -Raw
            $content = $content -replace 'Windows/Kill%20Team%20Guide%20\d+\.\d+(?:\.\d+)?%20-%20Windows%20x64\.zip', "Windows/$($zipName.Replace(' ','%20'))"
            Set-Content -LiteralPath "$stage/README.md" -Value $content -NoNewline -Encoding utf8
            $outputs['Release/README.md'] = "$stage/README.md"
        }
    }
    if ($android) {
        # Android uses the classic .js PDF worker. Module variants are Windows-only.
        foreach ($name in @($payload.Keys)) { if ($name.EndsWith('.mjs')) { $payload.Remove($name) } }
        Confirm-Package "$stage/$apkName" 'assets/' $payload
        Copy-Item -LiteralPath "$stage/$apkName" -Destination "$stage/release.apk"
        $outputs["Android/$apkName"] = "$stage/$apkName"
        if (Test-Path -LiteralPath "$stage/$apkName.idsig") {
            $outputs["Android/$apkName.idsig"] = "$stage/$apkName.idsig"
        }
        $outputs["Release/Android/$apkName"] = "$stage/release.apk"
    }
    $outputs['app/version.js'] = "$stage/version.js"
    Publish-GuideFiles $outputs
    Write-Host "Verified and installed $Target build $version locally."
    if ($windows) { Remove-PreviousGuideZips }
} finally {
    try {
        if ($stage -and !$keepWorkspace) { Remove-GuideWorkspace $stage }
    } finally {
        Pop-Location
        if ($locked) { $lock.ReleaseMutex() }
        $lock.Dispose()
    }
}
