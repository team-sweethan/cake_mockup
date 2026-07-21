$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$listener = New-Object System.Net.Sockets.TcpListener([System.Net.IPAddress]::Any, 5500)
$listener.Start()
$types = @{ '.html'='text/html; charset=utf-8'; '.css'='text/css; charset=utf-8'; '.js'='text/javascript; charset=utf-8'; '.png'='image/png'; '.jpg'='image/jpeg'; '.jpeg'='image/jpeg' }
try {
  while ($true) {
    $client = $listener.AcceptTcpClient()
    try {
      $stream = $client.GetStream()
      $reader = New-Object System.IO.StreamReader($stream, [Text.Encoding]::ASCII, $false, 1024, $true)
      $request = $reader.ReadLine()
      while ($reader.ReadLine()) { }
      $requestPath = if ($request -match '^GET\s+([^\s]+)') { $Matches[1] } else { '/' }
      $relative = [Uri]::UnescapeDataString(($requestPath -split '[?#]')[0].TrimStart('/'))
      if (-not $relative) { $relative = 'index.html' }
      $target = [IO.Path]::GetFullPath((Join-Path $root $relative.Replace('/', '\')))
      $status = '200 OK'
      if (-not $target.StartsWith([IO.Path]::GetFullPath($root)) -or -not (Test-Path -LiteralPath $target -PathType Leaf)) {
        $status = '404 Not Found'; $contentType = 'text/plain; charset=utf-8'; $body = [Text.Encoding]::UTF8.GetBytes('Not Found')
      } else {
        $ext = [IO.Path]::GetExtension($target).ToLowerInvariant()
        $contentType = if ($types.ContainsKey($ext)) { $types[$ext] } else { 'application/octet-stream' }
        $body = [IO.File]::ReadAllBytes($target)
      }
      $headers = [Text.Encoding]::ASCII.GetBytes("HTTP/1.1 $status`r`nContent-Type: $contentType`r`nContent-Length: $($body.Length)`r`nConnection: close`r`n`r`n")
      $stream.Write($headers, 0, $headers.Length); $stream.Write($body, 0, $body.Length); $stream.Flush()
    } finally { $client.Close() }
  }
} finally { $listener.Stop() }
