param(
    [int]$Port = 8080
)

$ErrorActionPreference = "Stop"
$RootDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$FrontendDir = Join-Path $RootDir "frontend"
$DataDir = Join-Path $RootDir "data"

function Get-ContentType([string]$Path) {
    switch ([System.IO.Path]::GetExtension($Path).ToLowerInvariant()) {
        ".html" { return "text/html; charset=utf-8" }
        ".css"  { return "text/css; charset=utf-8" }
        ".js"   { return "application/javascript; charset=utf-8" }
        ".json" { return "application/json; charset=utf-8" }
        ".png"  { return "image/png" }
        ".jpg"  { return "image/jpeg" }
        ".svg"  { return "image/svg+xml" }
        default { return "application/octet-stream" }
    }
}

function Send-ResponseBytes($Response, [int]$StatusCode, [string]$ContentType, [byte[]]$Bytes) {
    $Response.StatusCode = $StatusCode
    $Response.ContentType = $ContentType
    $Response.Headers["Cache-Control"] = "no-store"
    $Response.ContentLength64 = $Bytes.Length
    $Response.OutputStream.Write($Bytes, 0, $Bytes.Length)
    $Response.Close()
}

function Send-JsonText($Response, [int]$StatusCode, [string]$JsonText) {
    $bytes = [System.Text.Encoding]::UTF8.GetBytes($JsonText)
    Send-ResponseBytes $Response $StatusCode "application/json; charset=utf-8" $bytes
}

function Find-EngineBinary {
    foreach ($name in @("space_colony.exe", "space_colony")) {
        $candidate = Join-Path $RootDir $name
        if (Test-Path -LiteralPath $candidate -PathType Leaf) {
            return $candidate
        }
    }
    return $null
}

$listener = New-Object System.Net.HttpListener
$prefix = "http://localhost:$Port/"
$listener.Prefixes.Add($prefix)
$listener.Start()

Write-Host "NOVA-7 Web Server aktif di $prefix"
Write-Host "Tekan Ctrl+C untuk berhenti."

try {
    while ($listener.IsListening) {
        $context = $listener.GetContext()
        $req = $context.Request
        $res = $context.Response
        $urlPath = $req.Url.AbsolutePath

        try {
            if ($req.HttpMethod -eq "GET" -and $urlPath -eq "/api/health") {
                $bin = Find-EngineBinary
                $health = @{
                    ok          = $true
                    engineReady = ($null -ne $bin)
                    binary      = if ($bin) { [System.IO.Path]::GetFileName($bin) } else { $null }
                } | ConvertTo-Json -Compress
                Send-JsonText $res 200 $health
                continue
            }

            if ($req.HttpMethod -eq "GET" -and $urlPath -eq "/data/sample_state.json") {
                $samplePath = Join-Path $DataDir "sample_state.json"
                if (Test-Path -LiteralPath $samplePath -PathType Leaf) {
                    $bytes = [System.IO.File]::ReadAllBytes($samplePath)
                    Send-ResponseBytes $res 200 "application/json; charset=utf-8" $bytes
                } else {
                    Send-JsonText $res 404 '{"ok":false,"message":"sample_state.json not found."}'
                }
                continue
            }

            if ($req.HttpMethod -eq "POST" -and $urlPath -eq "/api") {
                $reader = New-Object System.IO.StreamReader($req.InputStream, [System.Text.Encoding]::UTF8)
                $rawBody = $reader.ReadToEnd()
                $reader.Close()

                $payload = $rawBody | ConvertFrom-Json
                $cmd = [string]$payload.cmd
                if ([string]::IsNullOrWhiteSpace($cmd)) {
                    Send-JsonText $res 400 '{"ok":false,"message":"Perintah API kosong."}'
                    continue
                }

                $bin = Find-EngineBinary
                if ($null -eq $bin) {
                    $missing = @{
                        ok            = $false
                        engineMissing = $true
                        message       = "Binary C 'space_colony.exe' belum dikompilasi. Instal GCC lalu jalankan 'make' di folder proyek, atau gunakan Preview UI Snapshot."
                    } | ConvertTo-Json -Compress
                    Send-JsonText $res 200 $missing
                    continue
                }

                $cliArgs = @("--api", $cmd.Trim())
                if ($null -ne $payload.args) {
                    foreach ($a in $payload.args) {
                        $cliArgs += [string]$a
                    }
                }

                Push-Location $RootDir
                try {
                    $stdout = (& $bin @cliArgs) -join "`n"
                } finally {
                    Pop-Location
                }

                if ($stdout.TrimStart().StartsWith("{")) {
                    Send-JsonText $res 200 $stdout
                } else {
                    $errJson = @{ ok = $false; message = "Output engine C tidak valid." } | ConvertTo-Json -Compress
                    Send-JsonText $res 500 $errJson
                }
                continue
            }

            if ($req.HttpMethod -eq "GET") {
                $relPath = if ($urlPath -eq "/") { "index.html" } else { $urlPath.TrimStart("/").Replace("/", "\") }
                $fullPath = [System.IO.Path]::GetFullPath((Join-Path $FrontendDir $relPath))
                $frontendRoot = [System.IO.Path]::GetFullPath($FrontendDir)

                if ($fullPath.StartsWith($frontendRoot) -and (Test-Path -LiteralPath $fullPath -PathType Leaf)) {
                    $bytes = [System.IO.File]::ReadAllBytes($fullPath)
                    Send-ResponseBytes $res 200 (Get-ContentType $fullPath) $bytes
                } else {
                    $notFound = [System.Text.Encoding]::UTF8.GetBytes("404 Not Found")
                    Send-ResponseBytes $res 404 "text/plain; charset=utf-8" $notFound
                }
                continue
            }

            Send-JsonText $res 405 '{"ok":false,"message":"Method not allowed."}'
        } catch {
            $errMsg = @{ ok = $false; message = $_.Exception.Message } | ConvertTo-Json -Compress
            Send-JsonText $res 500 $errMsg
        }
    }
} finally {
    $listener.Stop()
    $listener.Close()
}
