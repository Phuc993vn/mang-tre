param($src, $dst)
Add-Type -AssemblyName System.Drawing
$bmp = [System.Drawing.Bitmap]::FromFile($src)
$crop = New-Object System.Drawing.Bitmap ($bmp.Width - 110), ($bmp.Height - 110)
$g = [System.Drawing.Graphics]::FromImage($crop)
$g.DrawImage($bmp, [System.Drawing.Rectangle]::new(0, 0, $crop.Width, $crop.Height), [System.Drawing.Rectangle]::new(0, 0, $crop.Width, $crop.Height), [System.Drawing.GraphicsUnit]::Pixel)
$g.Dispose()
$ow = 1600
$oh = [int]($ow * $crop.Height / $crop.Width)
$out = New-Object System.Drawing.Bitmap $ow, $oh
$g2 = [System.Drawing.Graphics]::FromImage($out)
$g2.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$g2.DrawImage($crop, 0, 0, $ow, $oh)
$g2.Dispose()
$crop.Dispose()
$bmp.Dispose()
$codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
$ep = New-Object System.Drawing.Imaging.EncoderParameters(1)
$ep.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, 92)
$out.Save($dst, $codec, $ep)
$out.Dispose()
Write-Output "OK $dst"
