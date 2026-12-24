<#
    Claude Code Quest — offline static server (no-install fallback)

    Serves the game folder over loopback so the offline copy plays on a
    Windows machine with no Python installed. `Play Offline (Windows).bat`
    prefers save_server.py and only falls back to this.

    Read-only, with one exception: /verify-run and /verify-receipt, the same
    two endpoints as save_server.py (read "Verified runs" there and "Server
    security model" in CLAUDE.md). They run one fixed Claude Code command for
    the game's own page on this computer. PowerShell handles the game's static payload
    fine, the recorded character voices included (play/assets/voices/*.mp3).
    The Python server's /save (room editor) is not reimplemented here and
    answers 503; /tts (making a voice for a line without a recording) answers
    204, and the browser's built-in voice reads that line.

    Binds 127.0.0.1 via a plain TCP socket: no admin rights, no HttpListener
    URL reservation, and no Windows Firewall prompt. Needs PowerShell 3+
    (every Windows since 8; Windows 7 with WMF3+).
#>

param(
  [int]$Port = 8899,
  [string]$Root
)

$ErrorActionPreference = 'Stop'

if (-not $Root) { $Root = $PSScriptRoot }
if (-not $Root) { $Root = (Get-Location).Path }
$Root = [System.IO.Path]::GetFullPath($Root).TrimEnd([System.IO.Path]::DirectorySeparatorChar)

if (-not (Test-Path -LiteralPath (Join-Path $Root 'index.html'))) {
  Write-Host ''
  Write-Host "  Can't find index.html in $Root"
  Write-Host '  This server must sit in the unzipped game folder.'
  Write-Host ''
  exit 1
}

$mime = @{
  '.html' = 'text/html; charset=utf-8';  '.htm'  = 'text/html; charset=utf-8'
  '.js'   = 'text/javascript; charset=utf-8'; '.mjs' = 'text/javascript; charset=utf-8'
  '.css'  = 'text/css; charset=utf-8';   '.json' = 'application/json; charset=utf-8'
  '.txt'  = 'text/plain; charset=utf-8'; '.md'   = 'text/plain; charset=utf-8'
  '.svg'  = 'image/svg+xml';             '.png'  = 'image/png'
  '.jpg'  = 'image/jpeg';                '.jpeg' = 'image/jpeg'
  '.webp' = 'image/webp';                '.gif'  = 'image/gif'
  '.ico'  = 'image/x-icon';              '.bmp'  = 'image/bmp'
  '.glb'  = 'model/gltf-binary';         '.gltf' = 'model/gltf+json'
  '.bin'  = 'application/octet-stream';  '.wasm' = 'application/wasm'
  '.mp3'  = 'audio/mpeg';                '.wav'  = 'audio/wav'
  '.ogg'  = 'audio/ogg';                 '.m4a'  = 'audio/mp4'
  '.woff' = 'font/woff';                 '.woff2'= 'font/woff2'
  '.ttf'  = 'font/ttf';                  '.otf'  = 'font/otf'
  '.map'  = 'application/json'
}

# Mirrors _BLOCKED_PREFIXES in save_server.py (lowercase, no leading slash).
$blocked = @(
  'save_server.py', 'save_server.ps1', 'offline_server.ps1', 'save.php',
  '.git', 'resume.md', 'claude.md', 'scripts/', 'logs', 'tts-cache',
  'tts_config.json'
)

$handlerScript = @'
param($client, $root, $mime, $blocked, $port, $verify)

function Send-Simple($stream, $status, $body, $ctype) {
  $bytes = [System.Text.Encoding]::UTF8.GetBytes($body)
  $head  = "HTTP/1.1 $status`r`n" +
           "Content-Type: $ctype`r`n" +
           "Content-Length: $($bytes.Length)`r`n" +
           "Cache-Control: no-store`r`n" +
           "Connection: close`r`n`r`n"
  $hb = [System.Text.Encoding]::ASCII.GetBytes($head)
  $stream.Write($hb, 0, $hb.Length)
  if ($bytes.Length -gt 0) { $stream.Write($bytes, 0, $bytes.Length) }
  $stream.Flush()
}

# ---- verified runs (mirrors save_server.py) ---------------------------------
$utf8 = New-Object System.Text.UTF8Encoding($false)

function Get-PracticeDir {
  if ($env:CCQ_PRACTICE_DIR) { return $env:CCQ_PRACTICE_DIR.Trim() }
  return (Join-Path $env:USERPROFILE 'kedash-support')
}

# The game's own page, opened on this computer? The listener is loopback only,
# but other websites and DNS tricks can still reach it, so check who is asking.
function Test-OwnPage($method, $headers) {
  foreach ($k in 'x-forwarded-for', 'forwarded', 'x-forwarded-host', 'tailscale-funnel-request') { if ($headers[$k]) { return $false } }
  $h = ([string]$headers['host']).ToLowerInvariant()
  if ($h -ne "localhost:$port" -and $h -ne "127.0.0.1:$port") { return $false }
  if ($headers['sec-fetch-site'] -and $headers['sec-fetch-site'] -ne 'same-origin') { return $false }
  if ($method -ne 'POST') { return $true }
  $type = ([string]$headers['content-type']).Split(';')[0].Trim().ToLowerInvariant()
  return ((([string]$headers['origin']).ToLowerInvariant() -eq "http://$h") -and ($type -eq 'application/json'))
}

# The signing key lives in the user's own folder, outside the game folder, and
# is the same file save_server.py uses.
function Get-VerifyKey {
  $dir = if ($env:CCQ_KEY_DIR) { $env:CCQ_KEY_DIR.Trim() } else { Join-Path $env:USERPROFILE '.claude-code-quest' }
  $file = Join-Path $dir 'verify.key'
  if ([System.IO.File]::Exists($file)) {
    $key = [System.IO.File]::ReadAllText($file).Trim()
    if ($key -cmatch '^[0-9a-f]{64}$') { return $key }
    [System.IO.File]::Delete($file)
  }
  [void][System.IO.Directory]::CreateDirectory($dir)
  $bytes = New-Object byte[] 32
  $rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
  $rng.GetBytes($bytes); $rng.Dispose()
  $key = -join ($bytes | ForEach-Object { $_.ToString('x2') })
  $fs = [System.IO.File]::Open($file, [System.IO.FileMode]::CreateNew)   # fails if another run just made one
  $kb = [System.Text.Encoding]::ASCII.GetBytes($key); $fs.Write($kb, 0, $kb.Length); $fs.Dispose()
  return $key
}

function Get-ReceiptSig($r) {
  $mac = New-Object System.Security.Cryptography.HMACSHA256(, [System.Text.Encoding]::ASCII.GetBytes((Get-VerifyKey)))
  $sum = $mac.ComputeHash($utf8.GetBytes("ccq1|$($r.testId)|$($r.code)|$($r.ts)|$($r.hash)")); $mac.Dispose()
  return -join ($sum | ForEach-Object { $_.ToString('x2') })
}

function Test-Receipt($r) {
  foreach ($k in 'testId', 'code', 'hash', 'sig') { if ($r.$k -isnot [string] -or $r.$k.Length -gt 100) { return $false } }
  if ($r.ts -isnot [int] -and $r.ts -isnot [long]) { return $false }
  $want = Get-ReceiptSig $r
  if ($want.Length -ne $r.sig.Length) { return $false }
  $diff = 0
  for ($i = 0; $i -lt $want.Length; $i++) { $diff = $diff -bor ([int]$want[$i] -bxor [int]$r.sig[$i]) }
  return ($diff -eq 0)
}

function Find-Claude {
  $dirs = @($env:PATH -split ';') + @((Join-Path $env:USERPROFILE '.local\bin'), (Join-Path $env:APPDATA 'npm'))
  foreach ($d in $dirs) {
    $d = $d.Trim('"')
    if ($d -notmatch '^[A-Za-z]:[\\/]') { continue }     # never the current folder
    foreach ($ext in '.exe', '.cmd') {
      try { $f = [System.IO.Path]::Combine($d, "claude$ext") } catch { continue }
      if ([System.IO.File]::Exists($f)) { return $f }
    }
  }
}

# Runs the fixed command. Returns @{ raw = <JSON text>; run = <object> } or @{ reason = '...' }.
function Invoke-Claude($exe, $test, $code) {
  $dir = Get-PracticeDir
  [void][System.IO.Directory]::CreateDirectory($dir)
  # Windows PowerShell 5.1 has no argument list, so quote here. Prompts hold no
  # quotes, backslashes or % (scripts/audit/evaluator.cjs checks that).
  $list = @('-p', (Set-Slots $test.prompt $test.slots $code).Replace('{nonce}', $code)) + @($test.flags) + @('--output-format', 'json')
  $psi = New-Object System.Diagnostics.ProcessStartInfo
  $psi.FileName = $exe
  $psi.Arguments = ($list | ForEach-Object { '"' + $_ + '"' }) -join ' '
  $psi.WorkingDirectory = $dir
  $psi.UseShellExecute = $false
  $psi.CreateNoWindow = $true
  $psi.RedirectStandardInput = $true
  $psi.RedirectStandardOutput = $true
  $psi.RedirectStandardError = $true
  $psi.StandardOutputEncoding = $utf8
  $psi.StandardErrorEncoding = $utf8
  $proc = [System.Diagnostics.Process]::Start($psi)
  $proc.StandardInput.Close()
  $out = $proc.StandardOutput.ReadToEndAsync()
  $err = $proc.StandardError.ReadToEndAsync()
  if (-not $proc.WaitForExit($verify.TimeoutMs)) {
    & "$env:SystemRoot\System32\taskkill.exe" /T /F /PID $proc.Id | Out-Null
    return @{ reason = 'timeout' }
  }
  $raw = $out.Result.Trim()
  $run = $null
  if ($raw.Length -le 4MB) {
    try { $run = $raw | ConvertFrom-Json } catch { }
    if ($raw.StartsWith('[')) {      # "verbose" in the player's settings: a list of events
      $run = @($run | Where-Object { $_.type -eq 'result' })[-1]
      $raw = if ($run) { $run | ConvertTo-Json -Depth 30 -Compress } else { '' }
    }
  }
  if ($run -and $run.type -eq 'result' -and $run.is_error -eq $false -and $run.result -is [string]) { return @{ raw = $raw; run = $run } }
  $said = "$(if ($run) { $run.result } else { $raw }) $($err.Result)"
  if ($said -match '/login|not logged in|api key|authenticat|oauth') { return @{ reason = 'not-signed-in' } }
  if ($said -match 'usage limit|limit reached|hit your .{0,20}limit|rate.?limit|credit balance') { return @{ reason = 'limit' } }
  return @{ reason = 'failed' }
}

# The code picks which version of the details this attempt has (variantOf in
# engine/evaluator.js, _fill_slots in save_server.py).
function Set-Slots([string]$text, $slots, [string]$code) {
  if (-not $slots) { return $text }
  $sum = 0; foreach ($c in $code.ToCharArray()) { $sum += [int]$c }
  $count = 1; foreach ($p in $slots.PSObject.Properties) { $count = [Math]::Max($count, @($p.Value).Count) }
  foreach ($p in $slots.PSObject.Properties) { $text = $text.Replace('{' + $p.Name + '}', [string]@($p.Value)[$sum % $count]) }
  return $text
}

# What the run printed between `=== name ===` and the next such line ('' if nothing).
function Get-Part([string]$text, [string]$name) {
  $lines = ($text -replace "`r`n?", "`n") -split "`n"
  if ($name -eq '*') { return ($lines -join "`n") }
  $want = $name.ToLowerInvariant(); $on = $false; $out = New-Object System.Collections.Generic.List[string]
  foreach ($line in $lines) {
    $head = ''
    if ($line -match '^[\s>*`#]*={3,}[ \t]*(.*?)[ \t]*={3,}[\s*`]*$') { $head = ($matches[1] -replace '[`*]', '').Trim().ToLowerInvariant() }
    if (-not $on) { $on = $head -and ($head -eq $want -or $head.EndsWith('/' + $want)) }
    elseif ($head) { break }
    elseif ($line -notmatch '^\s*```[\w-]*\s*$') { $out.Add($line) }
  }
  $body = ($out -join "`n").Trim()
  if ($body -match '^\W*missing\W*$') { return '' }
  return $body
}

function Test-Rule($rule, $slots, [string]$text, [string]$code) {
  $s = Get-Part $text $rule.part
  if (-not $s) { return $false }
  $min = if ($rule.min) { [int]$rule.min } else { 1 }
  foreach ($p in @($rule.re)) { if ($p -and [regex]::Matches($s, (Set-Slots $p $slots $code), 'IgnoreCase, Multiline').Count -lt $min) { return $false } }
  foreach ($p in @($rule.not)) { if ($p -and [regex]::IsMatch($s, (Set-Slots $p $slots $code), 'IgnoreCase, Multiline')) { return $false } }
  if ($rule.minChars -and $s.Length -lt [int]$rule.minChars) { return $false }
  if ($rule.maxWords -and @($s -split '\s+').Count -gt [int](Set-Slots $rule.maxWords $slots $code)) { return $false }
  if ($rule.maxLines -and @($s -split "`n").Count -gt [int]$rule.maxLines) { return $false }
  return $true
}

function Test-Answer($test, $run, $code) {
  if ($run.result.IndexOf($code, [System.StringComparison]::OrdinalIgnoreCase) -lt 0) { return $false }
  foreach ($rule in $test.rules) { if (-not (Test-Rule $rule $test.slots $run.result $code)) { return $false } }
  if ($test.minSubagents -and -not ($run.subagent_stats.spawned -ge $test.minSubagents)) { return $false }
  return $true
}

function Invoke-Verify($stream, $target, $text) {
  $json = 'application/json'
  try { $body = $text | ConvertFrom-Json } catch { $body = $null }
  if ($body -isnot [System.Management.Automation.PSCustomObject]) { Send-Simple $stream '400 Bad Request' '{"ok":false,"error":"invalid JSON"}' $json; return }

  if ($target -eq '/verify-receipt') {
    $given = @($body.receipts)
    if (-not $body.receipts -or $given.Count -gt 100) { Send-Simple $stream '400 Bad Request' '{"ok":false,"error":"receipts array required"}' $json; return }
    $valid = @($given | Where-Object { $_ -and (Test-Receipt $_) } | ForEach-Object { '"' + $_.sig + '"' })
    Send-Simple $stream '200 OK' ('{"ok":true,"valid":[' + ($valid -join ',') + ']}') $json
    return
  }

  if ($body.code -isnot [string] -or $body.code -cnotmatch '\AKDQ-[0-9A-Z]{4,8}\z') { Send-Simple $stream '400 Bad Request' '{"ok":false,"error":"bad code"}' $json; return }
  $tests = ([System.IO.File]::ReadAllText((Join-Path $root 'data\verify_prompts.json')) | ConvertFrom-Json).tests
  $entry = @($tests.PSObject.Properties | Where-Object { $body.testId -is [string] -and $_.Name -ceq $body.testId })
  if ($entry.Count -ne 1) { Send-Simple $stream '400 Bad Request' '{"ok":false,"error":"unknown test"}' $json; return }
  $test = $entry[0].Value
  $exe = Find-Claude
  if (-not $exe) { Send-Simple $stream '200 OK' '{"ok":false,"reason":"no-claude"}' $json; return }

  if (-not [System.Threading.Monitor]::TryEnter($verify.Lock)) { Send-Simple $stream '429 Too Many Requests' '{"ok":false,"reason":"busy"}' $json; return }
  try {
    $now = [DateTime]::UtcNow
    $recent = @($verify.Starts | Where-Object { ($now - $_).TotalHours -lt 1 })
    if ($recent.Count -ge $verify.PerHour) { Send-Simple $stream '429 Too Many Requests' '{"ok":false,"reason":"hourly-limit"}' $json; return }
    $verify.Starts = $recent + $now
    $res = Invoke-Claude $exe $test $body.code
    if ($res.reason) { Send-Simple $stream '200 OK' ('{"ok":false,"reason":"' + $res.reason + '"}') $json; return }
    $receipt = 'null'
    if (Test-Answer $test $res.run $body.code) {
      $sha = [System.Security.Cryptography.SHA256]::Create()
      $hash = -join ($sha.ComputeHash($utf8.GetBytes($res.run.result)) | ForEach-Object { $_.ToString('x2') }); $sha.Dispose()
      $r = [pscustomobject]@{ testId = $entry[0].Name; code = $body.code; ts = [int][Math]::Floor(($now - [DateTime]'1970-01-01').TotalSeconds); hash = $hash }
      $receipt = '{"testId":"' + $r.testId + '","code":"' + $r.code + '","ts":' + $r.ts + ',"hash":"' + $hash + '","sig":"' + (Get-ReceiptSig $r) + '"}'
    }
    Send-Simple $stream '200 OK' ('{"ok":true,"run":' + $res.raw + ',"receipt":' + $receipt + '}') $json
  } catch {
    Send-Simple $stream '200 OK' '{"ok":false,"reason":"failed"}' $json
  } finally { [System.Threading.Monitor]::Exit($verify.Lock) }
}

$stream = $null
try {
  $client.NoDelay        = $true
  $client.ReceiveTimeout = 15000
  $client.SendTimeout    = 120000
  $stream = $client.GetStream()

  # ---- read the request head (browsers preconnect, so this may time out) --
  $buf = New-Object byte[] 4096
  $sb  = New-Object System.Text.StringBuilder
  $end = -1
  while ($true) {
    $n = $stream.Read($buf, 0, $buf.Length)
    if ($n -le 0) { return }
    [void]$sb.Append([System.Text.Encoding]::ASCII.GetString($buf, 0, $n))
    $end = $sb.ToString().IndexOf("`r`n`r`n")
    if ($end -ge 0) { break }
    if ($sb.Length -gt 16384) { return }
  }

  $lines = ($sb.ToString().Substring(0, $end)) -split "`r`n"
  $req   = $lines[0] -split ' '
  if ($req.Count -lt 2) { return }
  $method = $req[0].ToUpperInvariant()
  $target = $req[1]

  $headers = @{}
  if ($lines.Count -gt 1) {
    foreach ($line in $lines[1..($lines.Count - 1)]) {
      $c = $line.IndexOf(':')
      if ($c -gt 0) {
        $headers[$line.Substring(0, $c).Trim().ToLowerInvariant()] = $line.Substring($c + 1).Trim()
      }
    }
  }

  # ---- routing -----------------------------------------------------------
  if ($target -eq '/verify-run' -or $target -eq '/verify-receipt') {
    # Take in what was sent first: closing with unread bytes resets the connection.
    $want = 0
    if ($method -eq 'POST' -and (-not [int]::TryParse([string]$headers['content-length'], [ref]$want) -or $want -le 0 -or $want -gt 65536)) { $want = 0 }
    $text = $sb.ToString().Substring($end + 4)       # the bodies are plain ASCII JSON
    while ($text.Length -lt $want) {
      $n = $stream.Read($buf, 0, $buf.Length)
      if ($n -le 0) { return }
      $text += [System.Text.Encoding]::ASCII.GetString($buf, 0, $n)
    }
    # Refused looks exactly like "does not exist".
    if (-not (Test-OwnPage $method $headers) -or ($method -ne 'POST' -and ($method -ne 'GET' -or $target -ne '/verify-run'))) {
      Send-Simple $stream '404 Not Found' '{"ok":false,"error":"unknown path"}' 'application/json'
      return
    }
    if ($method -eq 'GET') {
      Send-Simple $stream '200 OK' (@{ available = $true; folder = (Get-PracticeDir) } | ConvertTo-Json -Compress) 'application/json'
      return
    }
    if ($want -eq 0) {
      Send-Simple $stream '400 Bad Request' '{"ok":false,"error":"invalid body size"}' 'application/json'
      return
    }
    Invoke-Verify $stream $target $text.Substring(0, $want)
    return
  }
  if ($method -eq 'POST') {
    # The recorded voices are plain files (play/assets/voices), which the game
    # fetches itself. It asks /tts only for a line without a recording; 204 = this
    # server can't make one, so the browser speaks it.
    if ($target -eq '/tts') { Send-Simple $stream '204 No Content' '' 'application/json'; return }
    # /save (room editor) is a Python-server feature.
    Send-Simple $stream '503 Service Unavailable' '{"ok":false,"error":"offline"}' 'application/json'
    return
  }
  if ($method -ne 'GET' -and $method -ne 'HEAD') {
    Send-Simple $stream '405 Method Not Allowed' 'Method not allowed' 'text/plain'
    return
  }

  $path = $target.Split('?')[0]
  try { $path = [System.Uri]::UnescapeDataString($path) } catch { }
  $rel = $path.TrimStart('/')
  if ($rel -eq '') { $rel = 'index.html' }

  $probe = $rel.ToLowerInvariant()
  foreach ($b in $blocked) {
    if ($probe.StartsWith($b) -or $probe -match '(^|[\\/])\.') {      # and never a dotfile
      Send-Simple $stream '403 Forbidden' '{"ok":false,"error":"forbidden"}' 'application/json'
      return
    }
  }

  $full = ''
  $native = $rel.Replace('/', [System.IO.Path]::DirectorySeparatorChar)
  try { $full = [System.IO.Path]::GetFullPath([System.IO.Path]::Combine($root, $native)) } catch { }
  if (-not $full -or -not $full.StartsWith($root, [System.StringComparison]::OrdinalIgnoreCase)) {
    Send-Simple $stream '403 Forbidden' 'Forbidden' 'text/plain'
    return
  }
  if ([System.IO.Directory]::Exists($full)) { $full = [System.IO.Path]::Combine($full, 'index.html') }
  if (-not [System.IO.File]::Exists($full)) {
    Send-Simple $stream '404 Not Found' 'Not found' 'text/plain'
    return
  }

  $ext   = [System.IO.Path]::GetExtension($full).ToLowerInvariant()
  $ctype = $mime[$ext]
  if (-not $ctype) { $ctype = 'application/octet-stream' }

  # ---- send the file, honouring a single Range (audio seeking) -----------
  $fs = [System.IO.File]::Open($full, [System.IO.FileMode]::Open, [System.IO.FileAccess]::Read, [System.IO.FileShare]::ReadWrite)
  try {
    $total  = $fs.Length
    # Unchanged since the browser fetched it: say so instead of sending it again.
    $etag = '"{0:x}-{1:x}"' -f [System.IO.File]::GetLastWriteTimeUtc($full).Ticks, $total
    if ($headers['if-none-match'] -eq $etag) {
      $hb = [System.Text.Encoding]::ASCII.GetBytes("HTTP/1.1 304 Not Modified`r`nETag: $etag`r`nCache-Control: no-cache`r`nConnection: close`r`n`r`n")
      $stream.Write($hb, 0, $hb.Length)
      $stream.Flush()
      return
    }
    $start  = [int64]0
    $last   = $total - 1
    $status = '200 OK'

    $rangeHeader = $headers['range']
    if ($rangeHeader -and ($rangeHeader -match '^bytes=(\d*)-(\d*)$')) {
      $rs = $Matches[1]; $re = $Matches[2]
      if ($rs -ne '') {
        $start = [int64]$rs
        if ($re -ne '') { $last = [int64]$re }
      } elseif ($re -ne '') {
        $start = $total - [int64]$re
        if ($start -lt 0) { $start = [int64]0 }
      }
      if ($last -gt $total - 1) { $last = $total - 1 }
      if ($start -le $last) { $status = '206 Partial Content' }
      else { $start = [int64]0; $last = $total - 1 }
    }

    $len  = $last - $start + 1
    $head = "HTTP/1.1 $status`r`n" +
            "Content-Type: $ctype`r`n" +
            "Content-Length: $len`r`n" +
            "Accept-Ranges: bytes`r`n" +
            "ETag: $etag`r`n" +
            "Cache-Control: no-cache`r`n" +
            "Connection: close`r`n"
    if ($status -eq '206 Partial Content') { $head += "Content-Range: bytes $start-$last/$total`r`n" }
    $head += "`r`n"
    $hb = [System.Text.Encoding]::ASCII.GetBytes($head)
    $stream.Write($hb, 0, $hb.Length)

    if ($method -eq 'GET') {
      $fs.Position = $start
      $chunk = New-Object byte[] 65536
      $left  = $len
      while ($left -gt 0) {
        $want = [int][Math]::Min([int64]$chunk.Length, [int64]$left)
        $got  = $fs.Read($chunk, 0, $want)
        if ($got -le 0) { break }
        $stream.Write($chunk, 0, $got)
        $left -= $got
      }
    }
    $stream.Flush()
  } finally { $fs.Dispose() }
} catch {
  # A browser closing a connection mid-asset is normal; never kill the server.
} finally {
  if ($stream) { try { $stream.Close() } catch { } }
  try { $client.Close() } catch { }
}
'@

# ---- listen ---------------------------------------------------------------
$listener = New-Object System.Net.Sockets.TcpListener([System.Net.IPAddress]::Loopback, $Port)
try {
  $listener.Start()
} catch {
  Write-Host ''
  Write-Host "  Could not start on 127.0.0.1:$Port -> $($_.Exception.Message)"
  Write-Host '  If a copy is already running, use that window instead.'
  Write-Host ''
  exit 1
}

# Concurrency matters: browsers open several sockets at once and preconnect
# without sending a request, so a single-threaded accept loop would stall the
# whole page load behind one idle socket.
$pool = [runspacefactory]::CreateRunspacePool(1, 12)
$pool.Open()
$live = New-Object System.Collections.ArrayList
# Shared by all requests: one verified run at a time, a cap per hour.
$verify = [hashtable]::Synchronized(@{ Lock = (New-Object object); Starts = @(); PerHour = 20; TimeoutMs = 180000 })

Write-Host "[offline_server] listening on 127.0.0.1:$Port | static root: $Root | voices from play/assets/voices, no /save"

try {
  while ($true) {
    $client = $listener.AcceptTcpClient()

    $ps = [powershell]::Create()
    $ps.RunspacePool = $pool
    [void]$ps.AddScript($handlerScript).AddArgument($client).AddArgument($Root).AddArgument($mime).AddArgument($blocked).AddArgument($Port).AddArgument($verify)
    [void]$live.Add([pscustomobject]@{ PS = $ps; Handle = $ps.BeginInvoke() })

    for ($i = $live.Count - 1; $i -ge 0; $i--) {
      if ($live[$i].Handle.IsCompleted) {
        try { [void]$live[$i].PS.EndInvoke($live[$i].Handle) } catch { }
        $live[$i].PS.Dispose()
        $live.RemoveAt($i)
      }
    }
  }
} finally {
  try { $listener.Stop() } catch { }
  try { $pool.Close() } catch { }
}
