$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
node export.mjs --gif
$ff=(Get-Command ffmpeg -ErrorAction SilentlyContinue).Source
if(!$ff){$ff=python -c 'import sys,tempfile;from pathlib import Path;sys.path.append(str(Path(tempfile.gettempdir())/"cc-motion-omni-1212"));import imageio_ffmpeg as f;print(f.get_ffmpeg_exe())'}
foreach ($item in @("motion","comparison")){
  $dim=if($item -eq "motion"){"648x336"}else{"864x224"}
  & $ff -loglevel error -y -f rawvideo -pixel_format rgba -video_size $dim -framerate 12 -i "$item.rgba" -filter_complex "[0:v]split[p][q];[p]palettegen=reserve_transparent=0[pal];[q][pal]paletteuse=dither=none" -loop 0 "$item.gif"
  if($LASTEXITCODE -eq 0){ Remove-Item -LiteralPath "$item.rgba" }
}

