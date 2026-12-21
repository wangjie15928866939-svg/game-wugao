param([string]$Archive)
$ErrorActionPreference = 'Stop'
$net = Join-Path (Split-Path $PSScriptRoot) 'net'
$expected = @{
    'node.exe' = '3331E1FFE19874215472217C5E94F5A0C6D8E18C4AC7111D3937AA0AD5E9B4A5'
    'cloudflared.exe' = '6957105ACAF646BD45A85F651057BDE93738A7124DC41D6324F8ABFE530A7264'
}
$temporary = $null
try {
    if (!$Archive) {
        $temporary = [IO.Path]::GetTempFileName()
        $Archive = $temporary
        Invoke-WebRequest 'https://github.com/wangjie15928866939-svg/game-wugao/releases/download/godot-4fb1890/game-wugao-Godot-Windows.zip' -OutFile $Archive
    }
    $zip = [IO.Compression.ZipFile]::OpenRead((Resolve-Path -LiteralPath $Archive).Path)
    try {
        foreach ($name in $expected.Keys) {
            $entry = $zip.GetEntry("熄灯之后/net/$name")
            if (!$entry) { throw "缺少 $name" }
            $inputStream = $entry.Open()
            try {
                if ((Get-FileHash -InputStream $inputStream).Hash -ne $expected[$name]) { throw "$name 校验失败" }
            } finally { $inputStream.Dispose() }
            $dest = Join-Path $net $name
            if (Test-Path -LiteralPath $dest) {
                if ((Get-FileHash -LiteralPath $dest).Hash -ne $expected[$name]) { throw "$dest 已有其他版本，请先备份并移走。" }
            } else {
                [IO.Compression.ZipFileExtensions]::ExtractToFile($entry, $dest)
            }
            Write-Output "$name 校验通过"
        }
    } finally { $zip.Dispose() }
} finally {
    if ($temporary) { Remove-Item -LiteralPath $temporary }
}
