param(
    [ValidateSet('deploy', 'status', 'rollback')]
    [string] $Action = 'deploy'
)
$ErrorActionPreference = 'Stop'
ssh.exe -o BatchMode=yes -o StrictHostKeyChecking=yes -o IdentitiesOnly=yes -o ServerAliveInterval=20 studytomy-loglane-builder "bash /opt/studytomy/release.sh $Action"
if ($LASTEXITCODE) { throw "Staging $Action failed with status $LASTEXITCODE." }
