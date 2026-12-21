param([string]$Godot='D:\Godot\Godot_v4.8-stable_win64.exe')
$ErrorActionPreference='Stop'
Set-Location (Split-Path $PSScriptRoot)
$dest='发行/熄灯之后'
New-Item -ItemType Directory -Force $dest | Out-Null
New-Item -ItemType File -Force 发行/.gdignore | Out-Null
$job=Start-Process -FilePath $Godot -ArgumentList '--headless --log-file .godot/export.log --export-release "Windows Desktop" "发行/熄灯之后/熄灯之后.exe"' -WindowStyle Hidden -Wait -PassThru
if ($job.ExitCode -ne 0 -or (Get-Item "$dest/熄灯之后.pck").Length -lt 9000000) {throw 'Windows 导出失败，检查 .godot/export.log 和 Godot 4.8 导出模板'}
$license=Start-Process -FilePath $Godot -ArgumentList '--headless --script tools/package.gd --quit-after 5' -WindowStyle Hidden -Wait -PassThru
if ($license.ExitCode -ne 0) {throw '许可证生成失败'}
$ws="$dest/net/node_modules/ws"
New-Item -ItemType Directory -Force "$ws/lib" | Out-Null
Copy-Item net/node.exe,net/server.cjs,net/cloudflared.exe,net/known_hosts,net/*-license.md "$dest/net" -Force
Copy-Item net/node_modules/ws/index.js,net/node_modules/ws/LICENSE,net/node_modules/ws/package.json $ws -Force
Copy-Item net/node_modules/ws/lib/*.js "$ws/lib" -Force
$doors=(Get-Content -Raw -Encoding utf8 world/layout.json | ConvertFrom-Json).doors
Set-Content -LiteralPath "$dest/net/doors.json" -Value (ConvertTo-Json -InputObject $doors -Compress) -Encoding utf8
Copy-Item -LiteralPath 玩法.txt -Destination $dest -Force
Compress-Archive -LiteralPath $dest -DestinationPath '发行/熄灯之后-Godot-Windows.zip' -CompressionLevel Optimal -Force
