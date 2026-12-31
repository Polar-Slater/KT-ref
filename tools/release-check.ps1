#requires -Version 7.2
# Exercise the local release process with a disposable project and signing key.
$ErrorActionPreference='Stop'
$root=(Get-Item -LiteralPath (Split-Path $PSScriptRoot)).FullName
$tmp=Join-Path $root 'tmp'
foreach ($dir in $root,$tmp) {
    if ((Get-Item -LiteralPath $dir).Attributes -band [IO.FileAttributes]::ReparsePoint) { throw "Unexpected link: $dir" }
}
$name='release-check-'+[guid]::NewGuid().ToString('N')
$test=(New-Item -ItemType Directory -Path (Join-Path $tmp $name)).FullName
function Assert-NoStaging {
    if (Get-ChildItem -LiteralPath "$test/tmp" -Directory -Filter 'guide-build-*' | Where-Object Name -ne $foreign) { throw 'Build left staging files' }
}
function Assert-Unchanged($files) {
    foreach ($path in $files.Keys) {
        if ((Get-FileHash -LiteralPath "$test/$path").Hash -ne $files[$path]) { throw "Unexpected change to $path" }
    }
}
function Get-Snapshot($paths) {
    $result=@{}
    foreach ($path in $paths) { $result[$path]=(Get-FileHash -LiteralPath "$test/$path").Hash }
    return $result
}
try {
    $foreign='guide-build-00000000000000000000000000000000'
    foreach ($dir in 'tools','Android','Release/Windows','Release/Android','tmp/deps','PDFs/Reference',"tmp/$foreign") {
        New-Item -ItemType Directory -Path "$test/$dir" | Out-Null
    }
    $jdk=(Get-Item "$root/tmp/deps/jdk-17*").Name
    foreach ($dir in 'app','Windows',"tmp/deps/$jdk",'tmp/deps/sdk') {
        Copy-Item -LiteralPath "$root/$dir" -Destination "$test/$dir" -Recurse
    }
    foreach ($file in 'AndroidManifest.xml','MainActivity.java','icon.png','launcher.xml','build.ps1') {
        Copy-Item -LiteralPath "$root/Android/$file" -Destination "$test/Android"
    }
    foreach ($file in 'release.ps1','version.ps1') { Copy-Item -LiteralPath "$root/tools/$file" -Destination "$test/tools" }
    $markers=@('PDFs/Reference/original.pdf','tmp/keep.txt',"tmp/$foreign/keep.txt",'Release/Windows/other.zip','Release/Windows/Kill Team Guide 0.99 - Windows x64.zip')
    foreach ($file in $markers) { Set-Content -LiteralPath "$test/$file" -Value 'preserve' }
    & "$test/tmp/deps/$jdk/bin/keytool.exe" -genkeypair -keystore "$test/Android/local-test.p12" -storetype PKCS12 -storepass android -keypass android -alias fieldguide -validity 30 -keyalg RSA -keysize 2048 -dname 'CN=Disposable Build Test'
    if ($LASTEXITCODE) { throw 'Test key generation failed' }
    $protected=Get-Snapshot ($markers+@('Android/local-test.p12','app/app.js','Windows/Guide.cs','Android/MainActivity.java','tmp/deps/sdk/android-35/android.jar'))
    $manifest="$test/Android/AndroidManifest.xml"
    $xml=[xml](Get-Content -LiteralPath $manifest -Raw)
    $old=$xml.manifest.versionName
    $new="$(([version]$old).Major).$(([version]$old).Minor+1)"
    $zip="Release/Windows/Kill Team Guide $old - Windows x64.zip"
    $next="Release/Windows/Kill Team Guide $new - Windows x64.zip"
    $apk='Release/Android/Kill Team Guide.apk'
    Set-Content -LiteralPath "$test/Release/README.md" -Value "Windows/Kill%20Team%20Guide%20$old%20-%20Windows%20x64.zip"
    & "$test/Windows/build.ps1"
    & "$test/Windows/package.ps1"
    & "$test/Android/build.ps1"
    Assert-NoStaging
    $live=Get-Snapshot @($zip,$apk,'Android/Kill Team Guide.apk','Windows/Kill Team Guide.exe','app/version.js','Release/README.md')
    $mismatch='Release/Windows/Kill Team Guide 0.98 - Windows x64.zip'
    Copy-Item -LiteralPath "$test/$zip" -Destination "$test/$mismatch"
    $xml.manifest.versionName=$new
    $xml.manifest.versionCode=[string]([int]$xml.manifest.versionCode+1)
    $xml.Save($manifest)
    # Block only the final release APK replacement, after the new ZIP and launcher are in place.
    $handle=[IO.File]::Open("$test/$apk",'Open','Read','Read')
    $failed=$false
    try { & "$test/tools/release.ps1" }
    catch {
        if ($_.Exception -isnot [IO.IOException] -and $_.Exception.InnerException -isnot [IO.IOException]) { throw }
        $failed=$true
        Write-Host "Expected locked package failure: $_"
    } finally { $handle.Dispose() }
    if (!$failed -or (Test-Path -LiteralPath "$test/$next")) { throw 'Expected update rollback' }
    Assert-Unchanged $live
    Assert-Unchanged $protected
    Assert-NoStaging
    & "$test/tools/release.ps1"
    Assert-NoStaging
    Assert-Unchanged $protected
    if ((Test-Path -LiteralPath "$test/$zip") -or !(Test-Path -LiteralPath "$test/$next") -or
        (Get-FileHash -LiteralPath "$test/$mismatch").Hash -ne $live[$zip] -or
        (Get-FileHash -LiteralPath "$test/$apk").Hash -eq $live[$apk] -or
        (Get-Content -LiteralPath "$test/Release/README.md" -Raw) -notlike "*%20$new%20*") { throw 'Unexpected release inventory' }
    Write-Host "PASS: standalone builds, rollback, $old to $new cleanup and preservation"
} finally {
    $resolved=(Resolve-Path -LiteralPath $test).Path
    if ($resolved -ne (Join-Path $tmp $name) -or $name -cnotmatch '^release-check-[a-f0-9]{32}$' -or
        (Get-Item -LiteralPath $tmp).Attributes -band [IO.FileAttributes]::ReparsePoint -or
        (Get-Item -LiteralPath $resolved).Attributes -band [IO.FileAttributes]::ReparsePoint -or
        (Get-ChildItem -LiteralPath $resolved -Recurse -Force -Attributes ReparsePoint)) { throw 'Unsafe test path' }
    Remove-Item -LiteralPath $resolved -Recurse -Force
}

