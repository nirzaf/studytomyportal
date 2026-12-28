[CmdletBinding()]
param()
$ErrorActionPreference = 'Stop'
$tool = Join-Path $HOME '.studytomy\loglane-tools'
$source = Join-Path $PSScriptRoot '..\..\..\..\loglane'
if (-not (Test-Path -LiteralPath (Join-Path $source 'packages\cli\src\commands\self-host.ts'))) {
    throw 'Expected the Loglane checkout beside the Studytomy Portal checkout.'
}
$previous = @{}
foreach ($name in 'PATH','DOCKER_HOST','DOCKER_CONFIG','LOGLANE_TELEMETRY','WRANGLER_SEND_METRICS','NUXT_TELEMETRY_DISABLED') {
    $previous[$name] = [Environment]::GetEnvironmentVariable($name)
}
Push-Location -LiteralPath $source
try {
    $env:LOGLANE_TELEMETRY = '0'
    $env:WRANGLER_SEND_METRICS = 'false'
    $env:NUXT_TELEMETRY_DISABLED = '1'
    if (Test-Path -LiteralPath (Join-Path $tool 'docker.exe')) {
        $env:PATH = "$tool;$env:PATH"
        $env:DOCKER_HOST = 'ssh://studytomy-loglane-builder'
        $env:DOCKER_CONFIG = Join-Path $tool 'docker-config'
    }
    docker.exe info --format 'Builder {{.Name}} {{.ServerVersion}}'
    if ($LASTEXITCODE) { throw 'The Docker retention builder is unavailable.' }
    docker.exe buildx version
    if ($LASTEXITCODE) { throw 'Docker Buildx is missing.' }
    Write-Host 'Use logs.studytomy.com as the domain. Enter the Cloudflare runtime token only in the masked prompt.'
    bunx loglane install
    if ($LASTEXITCODE) { throw 'Loglane installation did not finish.' }
} finally {
    Pop-Location
    foreach ($name in $previous.Keys) {
        [Environment]::SetEnvironmentVariable($name, $previous[$name], 'Process')
    }
}
