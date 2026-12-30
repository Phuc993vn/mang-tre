# Mang Tre - phat hien & xoa watermark logo Gemini o goc anh (cat goc co logo)
# Chay: powershell -ExecutionPolicy Bypass -File tools\trim-watermark.ps1
# (file giu nguyen ASCII de PowerShell 5.1 doc dung)
Add-Type -AssemblyName System.Drawing

$dir = "E:\truyen-thieunhi\public\assets\art-gemini"
if (-not (Test-Path $dir)) { Write-Host "Thu muc $dir chua co."; exit 1 }
$C = 64          # kich thuoc vung goc kiem tra / so px cat
$THRESH = 26     # khac mau moi kenh coi la "khac"
$RATIO = 0.05    # >5% pixel khac => coi la co logo

function Test-Corner($bmp, [int]$x0, [int]$y0, [int]$xr, [int]$yr) {
  # so khoi goc (x0,y0) voi khoi tham chieu sat canh no (xr,yr)
  $diff = 0; $n = 0
  for ($i = 0; $i -lt $C; $i += 2) {
    for ($j = 0; $j -lt $C; $j += 2) {
      $a = $bmp.GetPixel($x0 + $i, $y0 + $j)
      $b = $bmp.GetPixel($xr + $i, $yr + $j)
      $n++
      if ([Math]::Abs($a.R - $b.R) -gt $THRESH -or [Math]::Abs($a.G - $b.G) -gt $THRESH -or [Math]::Abs($a.B - $b.B) -gt $THRESH) { $diff++ }
    }
  }
  return ($diff / $n) -gt $RATIO
}

$files = Get-ChildItem "$dir\*.png"
foreach ($f in $files) {
  $bmp = [System.Drawing.Bitmap]::FromFile($f.FullName)
  $w = $bmp.Width; $h = $bmp.Height
  $right = $false; $left = $false
  if ($w -gt 3 * $C -and $h -gt 3 * $C) {
    $right = Test-Corner $bmp ($w - $C) ($h - $C) ($w - 2 * $C) ($h - $C)
    $left  = Test-Corner $bmp 0 ($h - $C) $C ($h - $C)
  }
  $bmp.Dispose()
  if (-not ($right -or $left)) { Write-Host "sach  : $($f.Name) ($w x $h)"; continue }

  $srcX = 0; $srcY = 0; $newW = $w; $newH = $h - $C
  if ($right) { $newW = $w - $C } else { $srcX = $C; $newW = $w - $C }
  $orig = [System.Drawing.Bitmap]::FromFile($f.FullName)
  $crop = New-Object System.Drawing.Bitmap($newW, $newH)
  $g = [System.Drawing.Graphics]::FromImage($crop)
  $g.DrawImage($orig, (New-Object System.Drawing.Rectangle(0, 0, $newW, $newH)), (New-Object System.Drawing.Rectangle($srcX, $srcY, $newW, $newH)), [System.Drawing.GraphicsUnit]::Pixel)
  $g.Dispose(); $orig.Dispose()
  $tmp = $f.FullName + ".tmp.png"
  $crop.Save($tmp, [System.Drawing.Imaging.ImageFormat]::Png)
  $crop.Dispose()
  Move-Item $tmp $f.FullName -Force
  $side = "trai"; if ($right) { $side = "phai" }
  Write-Host "cat   : $($f.Name) - bo goc $side duoi, con $newW x $newH"
}
Write-Host "Xong."
