# Package the supplied artwork in the platform icon formats.
$ErrorActionPreference='Stop'
Set-Location (Split-Path $PSScriptRoot)
Add-Type -AssemblyName System.Drawing
Copy-Item -LiteralPath 'Reference\image_36a058.jpg' -Destination 'app\img\logo.jpg' -Force
$image=[Drawing.Image]::FromFile((Resolve-Path 'app\img\logo.jpg').Path)
$frames=@(16,24,32,48,64,128,256)
$ico=[IO.BinaryWriter]::new([IO.File]::Create("$pwd\Windows\guide.ico"))
try {
    $ico.Write([uint16]0)
    $ico.Write([uint16]1)
    $ico.Write([uint16]$frames.Length)
    $offset=6+16*$frames.Length
    $blocks=[Collections.Generic.List[byte[]]]::new()
    foreach($size in $frames) {
        $bitmap=[Drawing.Bitmap]::new($size,$size)
        $gfx=[Drawing.Graphics]::FromImage($bitmap)
        $gfx.InterpolationMode=[Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
        $gfx.PixelOffsetMode=[Drawing.Drawing2D.PixelOffsetMode]::HighQuality
        $gfx.DrawImage($image,[Drawing.Rectangle]::new(0,0,$size,$size))
        $gfx.Dispose()
        $stream=[IO.MemoryStream]::new()
        $bitmap.Save($stream,[Drawing.Imaging.ImageFormat]::Png)
        $bytes=$stream.ToArray()
        $stream.Dispose()
        $bitmap.Dispose()
        if($size -eq 256){ [IO.File]::WriteAllBytes("$pwd\Android\icon.png",$bytes) }
        $ico.Write([byte]($size%256))
        $ico.Write([byte]($size%256))
        $ico.Write([uint16]0)
        $ico.Write([uint16]1)
        $ico.Write([uint16]32)
        $ico.Write([uint32]$bytes.Length)
        $ico.Write([uint32]$offset)
        $offset+=$bytes.Length
        $blocks.Add($bytes)
    }
    foreach($block in $blocks){$ico.Write($block)}
}finally{
    $ico.Dispose()
    $image.Dispose()
}
