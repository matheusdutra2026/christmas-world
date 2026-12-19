$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot
$runtime = Join-Path $HOME '.cache/codex-runtimes/codex-primary-runtime/dependencies/python/python.exe'
if (-not (Test-Path -LiteralPath $runtime)) {
    $runtime = (Get-Command python).Source
}
Remove-Item Env:PORT -ErrorAction SilentlyContinue
Write-Host 'Christmas World em http://127.0.0.1:8021/ (Ctrl+C para parar)'
& $runtime app.py --local-port 8021 @args
