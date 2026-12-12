Add-Type -AssemblyName System.Drawing
$d='C:\Users\ASUS\AppData\Local\Temp\claude\s\182252337513\scratchpad\r234\v3'
$s=[System.Drawing.Bitmap]::new('E:\Dev\cc\cyberpunk-8k-railcar-district.png')
function Save-Tint($n,$r,$g,$b,$o){ $m=New-Object System.Drawing.Imaging.ColorMatrix; $i=0
 foreach($v in $r){ $m.PSObject.Properties["Matrix${i}0"].Value=[single]$v; $i++ }; $i=0; foreach($v in $g){ $m.PSObject.Properties["Matrix${i}1"].Value=[single]$v; $i++ }; $i=0; foreach($v in $b){ $m.PSObject.Properties["Matrix${i}2"].Value=[single]$v; $i++ }
 $m.Matrix40=$o[0];$m.Matrix41=$o[1];$m.Matrix42=$o[2]
 $ia=New-Object System.Drawing.Imaging.ImageAttributes; $ia.SetColorMatrix($m)
 $c=New-Object System.Drawing.Bitmap 5440,3060; $q=[System.Drawing.Graphics]::FromImage($c); $q.InterpolationMode='HighQualityBicubic'
 $q.DrawImage($s,[System.Drawing.Rectangle]::new(0,0,5440,3060),0,0,10880,6120,[System.Drawing.GraphicsUnit]::Pixel,$ia)
 $k=New-Object System.Drawing.SolidBrush $c.GetPixel(700,40); $q.FillRectangle($k,110,80,850,360); $q.Dispose(); $c.Save("$d\style-$n.jpg",[System.Drawing.Imaging.ImageFormat]::Jpeg); $c.Dispose() }
Save-Tint 'M1' @(0.30,0.28,0.08) @(0.14,0.24,0.08) @(0.40,0.50,0.15) @(0.0,0.0,0.04)
Save-Tint 'C2' @(0.28,0.42,0.12) @(0.30,0.52,0.14) @(0.36,0.62,0.18) @(0.02,0.05,0.12)
Save-Tint 'R2' @(0.30,0.62,0.18) @(0.34,0.72,0.20) @(0.32,0.66,0.20) @(0.02,0.06,0.06)
$s.Dispose(); 'ok'
