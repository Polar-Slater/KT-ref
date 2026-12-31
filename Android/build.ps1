param([string]$Stage)
$ErrorActionPreference='Stop'
if (!$Stage) {
    & "$PSScriptRoot/../tools/release.ps1" -Target Android
    return
}
$work = Join-Path $Stage 'apk'
Set-Location (Split-Path $PSScriptRoot)
$jdk=(Get-Item 'tmp/deps/jdk-17*/bin').FullName
$bt=(Get-Item 'tmp/deps/sdk/android-15').FullName
$jar=(Get-Item 'tmp/deps/sdk/android-35/android.jar').FullName
function Check-BuildExit { if($LASTEXITCODE){throw "Build tool exited with $LASTEXITCODE"} }
New-Item -ItemType Directory -Force -Path $work, $work/res/drawable-nodpi,$work/res/values,$work/res/values-zh,$work/assets/vendor,$work/classes | Out-Null
Copy-Item 'Android/icon.png' $work/res/drawable-nodpi/
New-Item -ItemType Directory -Force -Path $work/res/mipmap-anydpi-v26 | Out-Null
Copy-Item 'Android/launcher.xml' $work/res/mipmap-anydpi-v26/
'<resources><string name="app_name">Kill Team Guide</string></resources>'|Set-Content $work/res/values/strings.xml
'<resources><string name="app_name">杀戮小队指南</string></resources>'|Set-Content $work/res/values-zh/strings.xml
Copy-Item app/index.html,app/banners.js,app/app.js,app/style.css,app/data.js,app/rules.js,app/selection.js,app/validate.js,app/examples.js,app/roster.js,app/figures.js,app/variants.js,app/gallery.js $work/assets/
Copy-Item app/battle.js,app/battle.css,app/sequence.js,app/ops.js,app/duel.css,app/duel.js,app/checks.js,app/current.js,app/revisions.js,app/current.css,app/library.js,app/weapon-types.js,app/combat.js,app/effects.js,app/play.css,app/objectives.js,app/timing.js,app/abilities.js,app/action-effects.js,app/reactions.js $work/assets/
Copy-Item app/topics.js,app/details.js,app/procedures.js,app/reference.js,app/reference.css,app/diagrams.js,app/diagrams.css $work/assets/
Copy-Item app/archetypes.js,app/quick-notes.js,app/team-guide.js,app/team-guide.css,app/local-reader.js $work/assets/
& ./tools/version.ps1 -Stage $Stage | Out-Null
Copy-Item app/season-boards.js,app/season-cards.js,app/mission-data.js,app/missions.js,app/mission-rules.js,app/mission-score.js,app/missions.css $work/assets/
Copy-Item app/field.js,app/maps.js,app/briefing.js,app/field.css $work/assets/
Copy-Item "$Stage/version.js" $work/assets/
Copy-Item app/img $work/assets -Recurse -Force
Copy-Item app/vendor/*.ttf,app/vendor/*.txt,app/vendor/*.js $work/assets/vendor/
Copy-Item app/markers.css,app/markers.js,app/marker-data.js,app/native-data.js,app/native.js,app/native.css $work/assets/
if ((Test-Path $work/assets/book.js) -or (Get-ChildItem $work/assets -Recurse -File -Filter '*.pdf')) { throw 'Unexpected book or PDF in staging' }
& "$bt/aapt2.exe" compile --dir $work/res -o $work/res.zip
Check-BuildExit
& "$bt/aapt2.exe" link -I $jar --manifest Android/AndroidManifest.xml -o $work/base.apk $work/res.zip
Check-BuildExit
& "$jdk/javac.exe" -encoding UTF-8 -source 8 -target 8 -classpath $jar -d $work/classes Android/MainActivity.java
Check-BuildExit
& "$jdk/jar.exe" cf $work/code.jar -C $work/classes .
Check-BuildExit
& "$jdk/java.exe" -cp "$bt/lib/d8.jar" com.android.tools.r8.D8 --min-api 26 --lib $jar --output $work $work/code.jar
Check-BuildExit
# This Windows aapt2 writes backslashes in nested assets. jar uses Android's forward slashes.
& "$jdk/jar.exe" u0f $work/base.apk -C $work classes.dex -C $work assets
Check-BuildExit
$entries=& "$jdk/jar.exe" tf $work/base.apk
Check-BuildExit
if(($entries -match '\.pdf$') -or $entries -cnotcontains 'assets/native-data.js' -or ($entries -match '\\') -or $entries -cnotcontains 'assets/img/logo.jpg' -or $entries -cnotcontains 'assets/vendor/pdf.min.js'){
 throw 'Missing Android assets or invalid path separators'
}
& "$bt/zipalign.exe" -f 4 $work/base.apk $work/aligned.apk
Check-BuildExit
if (!(Test-Path -LiteralPath Android/local-test.p12 -PathType Leaf)) { throw 'Restore the existing signing key before building an update.' }
$apk=Join-Path $Stage 'Kill Team Guide.apk'
& "$jdk/java.exe" -jar "$bt/lib/apksigner.jar" sign --ks Android/local-test.p12 --ks-pass pass:android --out $apk $work/aligned.apk
Check-BuildExit
& "$jdk/java.exe" -jar "$bt/lib/apksigner.jar" verify --verbose $apk
Check-BuildExit
$badging=& "$bt/aapt.exe" dump badging $apk
Check-BuildExit
$manifest=([xml](Get-Content -Raw Android/AndroidManifest.xml)).manifest
$expected="package: name='$($manifest.package)' versionCode='$($manifest.versionCode)' versionName='$($manifest.versionName)'"
if (!$badging[0].StartsWith($expected)) { throw 'Unexpected APK identity or version' }
$badging[0]
Get-Item -LiteralPath $apk
