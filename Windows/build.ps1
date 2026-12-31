param([string]$Stage)
$ErrorActionPreference='Stop'
if (!$Stage) {
    & "$PSScriptRoot/../tools/release.ps1" -Target Launcher
    return
}
Set-Location (Split-Path $PSScriptRoot)
$version = & ./tools/version.ps1 -Stage $Stage

$numeric = ($version.Split('.') + @('0','0') | Select-Object -First 4) -join '.'
@"
using System.Reflection;
[assembly: AssemblyVersion("$numeric")]
[assembly: AssemblyFileVersion("$numeric")]
[assembly: AssemblyInformationalVersion("$version")]
"@ | Set-Content -Encoding ascii -LiteralPath "$Stage\GuideVersion.cs"
& 'C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe' /nologo /target:winexe /platform:x64 /out:"$Stage\Kill Team Guide.exe" /win32icon:Windows\guide.ico /reference:Windows\Microsoft.Web.WebView2.Core.dll /reference:Windows\Microsoft.Web.WebView2.WinForms.dll Windows\Guide.cs "$Stage\GuideVersion.cs"
if($LASTEXITCODE){throw "Windows compilation failed"}

