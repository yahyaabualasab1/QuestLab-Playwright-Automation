$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path -Parent $PSScriptRoot
Set-Location -LiteralPath $projectRoot
$env:TEMP = Join-Path $projectRoot '.temp'
$env:TMP = $env:TEMP
$env:TMPDIR = $env:TEMP
$env:PLAYWRIGHT_BROWSERS_PATH = Join-Path $projectRoot '.playwright-browsers'
$env:npm_config_cache = Join-Path $projectRoot '.npm-cache'
$env:npm_config_logs_dir = Join-Path $env:npm_config_cache '_logs'
foreach ($directory in @($env:TEMP, $env:PLAYWRIGHT_BROWSERS_PATH, $env:npm_config_cache, $env:npm_config_logs_dir)) {
  New-Item -ItemType Directory -Force -Path $directory | Out-Null
}
& npm install
exit $LASTEXITCODE
