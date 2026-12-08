Add-Type -AssemblyName System.Drawing
$data = Get-Content -LiteralPath 'artifacts/verification/city-planning-surface-current.json' -Raw | ConvertFrom-Json
$assets = Get-Content -LiteralPath 'artifacts/verification/loaded-building-assets.json' -Raw | ConvertFrom-Json
$services = @{}; foreach ($asset in $assets) { $services[$asset.name] = $asset.service }
$bitmap = [Drawing.Bitmap]::new(1800, 1250)
$graphics = [Drawing.Graphics]::FromImage($bitmap)
$graphics.SmoothingMode = [Drawing.Drawing2D.SmoothingMode]::AntiAlias
$graphics.Clear([Drawing.Color]::FromArgb(250, 250, 245))
$font = [Drawing.Font]::new('Microsoft YaHei', 12)
$titleFont = [Drawing.Font]::new('Microsoft YaHei', 21, [Drawing.FontStyle]::Bold)
$smallFont = [Drawing.Font]::new('Microsoft YaHei', 10)
$black = [Drawing.Brushes]::Black
$scale = 1500.0 / 5760.0
function MapX([double]$x) { return [single](50 + ($x + 2880) * $scale) }
function MapY([double]$z) { return [single](90 + (960 - $z) * $scale) }
$graphics.DrawString('澄湾 · 原生地形与路网规划图', $titleFont, $black, 50, 24)
foreach ($point in $data.terrain) {
    $wet = ($point.surface_y - $point.terrain_y) -gt 0.25
    $color = if ($wet) { [Drawing.Color]::FromArgb(177, 217, 234) } else { $shade = [Math]::Max(0, [Math]::Min(35, ($point.terrain_y - 100) / 3)); [Drawing.Color]::FromArgb([int](232 - $shade), [int](241 - $shade), [int](215 - $shade)) }
    $brush = [Drawing.SolidBrush]::new($color)
    $graphics.FillRectangle($brush, (MapX ($point.x - 80)), (MapY ($point.z + 80)), [single](160*$scale+1), [single](160*$scale+1)); $brush.Dispose()
}
foreach ($segment in $data.networks) {
    $color = $null; $width = 1.0
    if ($segment.prefab -match '^Highway') { $color = [Drawing.Color]::FromArgb(206, 124, 49); $width = 2.6 }
    elseif ($segment.prefab -match '^Train.*Track') { $color = [Drawing.Color]::FromArgb(54, 60, 64); $width = 2.0 }
    elseif ($segment.prefab -match '^Metro.*Track') { $color = [Drawing.Color]::FromArgb(164, 84, 167); $width = 1.8 }
    elseif ($segment.prefab -match 'Road') { $color = [Drawing.Color]::FromArgb(155, 151, 143); $width = 1.5 }
    elseif ($segment.prefab -match '^Pedestrian') { $color = [Drawing.Color]::FromArgb(111, 142, 98); $width = 1.0 }
    if ($null -ne $color) { $pen = [Drawing.Pen]::new($color, $width); $graphics.DrawLine($pen, (MapX $segment.start.x), (MapY $segment.start.z), (MapX $segment.end.x), (MapY $segment.end.z)); $pen.Dispose() }
}
$palette = @{ Residential = [Drawing.Color]::FromArgb(51, 145, 109); Commercial = [Drawing.Color]::FromArgb(59, 119, 186); Industrial = [Drawing.Color]::FromArgb(167, 119, 51); Office = [Drawing.Color]::FromArgb(132, 105, 166) }
foreach ($building in $data.buildings) {
    if ($building.prefab -match 'Electricity Pole|Water Pipe Junction|Pillar|Boulder|Rock Formation') { continue }
    $service = $services[$building.prefab]; $color = if ($palette.ContainsKey([string]$service)) { $palette[$service] } else { [Drawing.Color]::FromArgb(189, 73, 76) }
    $brush = [Drawing.SolidBrush]::new($color); $size = if ($palette.ContainsKey([string]$service)) { 2.8 } else { 5.0 }
    $graphics.FillRectangle($brush, [single]((MapX $building.position.x)-$size/2), [single]((MapY $building.position.z)-$size/2), [single]$size, [single]$size); $brush.Dispose()
}
foreach ($label in @(@('老城',100,650),@('南岸学园',-400,-600),@('西城',-1400,-400),@('大学',-2400,-400),@('北湾',-2200,300),@('南门',-2450,-1800),@('南岭花园',-500,-1950),@('东岭文苑',400,-2250),@('青砚',1120,-2550),@('东站',1200,450),@('北研发',2500,150),@('南研发',2600,-1100),@('资源中心',-2000,-1500))) {
    $x = MapX $label[1]; $y = MapY $label[2]; $measure = $graphics.MeasureString([string]$label[0], $font)
    $graphics.FillRectangle([Drawing.Brushes]::White, $x-3, $y-3, $measure.Width+6, $measure.Height+6); $graphics.DrawString([string]$label[0], $font, $black, $x, $y)
}
$graphics.DrawRectangle([Drawing.Pens]::Gray, 50, 90, 1500, 1000)
$legend = @('蓝底：水面','绿底：干地高程','绿点：住宅','蓝点：商业','棕点：工业','紫点：办公','红点：公共设施','橙线：高速','黑线：铁路','紫线：实体地铁轨道','灰线：普通道路','绿线：步道')
for ($i=0; $i -lt $legend.Count; $i++) { $graphics.DrawString($legend[$i], $smallFont, $black, 1570, 120 + $i * 28) }
$graphics.DrawString(('人口 ' + $data.city.population + "`n交通 " + $data.audit.traffic_flow_percent + "%`n失业 " + $data.audit.unemployment_percent + '%'), $font, $black, 1570, 510)
$graphics.DrawString(('160米采样示意；细部选址须原生预检。  采样UTC：' + $data.at), $font, $black, 50, 1120)
$graphics.DrawString('已购6格土地；图中保留原高速与铁路。不能把湖面、加载资产或线路示意当成可施工土地。', $font, $black, 50, 1160)
$destination = Join-Path (Get-Location) 'docs/城市运营/图片/澄湾_原生地形与路网规划图.png'
$bitmap.Save($destination, [Drawing.Imaging.ImageFormat]::Png)
$graphics.Dispose(); $bitmap.Dispose(); $font.Dispose(); $smallFont.Dispose(); $titleFont.Dispose()
Write-Output $destination
