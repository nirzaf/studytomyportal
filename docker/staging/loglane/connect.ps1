# Send only the workspace ingest credential to the forwarder, never Cloudflare credentials.
$ErrorActionPreference = 'Stop'
$token = Read-Host 'Loglane staging ingest token (lli_...)' -AsSecureString
$plain = [System.Net.NetworkCredential]::new('', $token).Password
try {
    if ($plain -notmatch '^lli_[!-~]{12,}$') { throw 'Expected a Loglane ingest token.' }
    $remote = @'
set -eu
umask 077
cd /opt/studytomy
test ! -e .env.loglane-token || { echo 'An ingest token is already set.' >&2; exit 1; }
tr -d "\r\n" >.env.loglane-token.new
mv .env.loglane-token.new .env.loglane-token
systemctl start studytomy-loglane.service
systemctl show studytomy-loglane.service -p Result -p ExecMainStatus
'@
    $plain | ssh.exe -o BatchMode=yes -o StrictHostKeyChecking=yes -o IdentitiesOnly=yes studytomy-loglane-builder $remote.Replace("`r","")
    if ($LASTEXITCODE) { throw 'Check the forwarder status before retrying.' }
} finally {
    $plain = $null
    $token.Dispose()
}
