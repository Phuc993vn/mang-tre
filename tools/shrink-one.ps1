# Thu nho anh: resize toi da 1600px rong, JPEG chat luong cao
# Dung: powershell -File tools\shrink-one.ps1 -src <in.png> -dst <out.jpg> [-MaxW 1600] [-Q 88]
param(
  [Parameter(Mandatory=$true)][string]$src,
  [Parameter(Mandatory=$true)][string]$dst,
  [int]$MaxW = 1600,
  [int]$Q = 88
)
Add-Type -AssemblyName System.Drawing
$bmp = [System.Drawing.Bitmap]::FromFile($src)
try {
  $w = $bmp.Width; $h = $bmp.Height
  if ($w -gt $MaxW) { $nw = $MaxW; $nh = [int]($h * $MaxW / $w) } else { $nw = $w; $nh = $h }
  $out = New-Object System.Drawing.Bitmap($nw, $nh)
  $g = [System.Drawing.Graphics]::FromImage($out)
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
  $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
  $g.DrawImage($bmp, (New-Object System.Drawing.Rectangle(0, 0, $nw, $nh)), (New-Object System.Drawing.Rectangle(0, 0, $w, $h)), [System.Drawing.GraphicsUnit]::Pixel)
  $g.Dispose()
  $codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
  $ep = New-Object System.Drawing.Imaging.EncoderParameters(1)
  $ep.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, [long]$Q)
  $out.Save($dst, $codec, $ep)
  $out.Dispose()
} finally { $bmp.Dispose() }
