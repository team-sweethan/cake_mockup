$ErrorActionPreference = 'Stop'
$root = if ($PSScriptRoot) { Split-Path -Parent $PSScriptRoot } else { Join-Path (Get-Location) 'html-mockup' }
$errors = New-Object System.Collections.Generic.List[string]
$htmlFiles = Get-ChildItem -LiteralPath $root -Recurse -Filter '*.html'
foreach ($file in $htmlFiles) {
  $source = [System.IO.File]::ReadAllText($file.FullName, [System.Text.Encoding]::UTF8)
  foreach ($match in [regex]::Matches($source, '(?:href|src|data-include)="([^"]+)"')) {
    $value = $match.Groups[1].Value
    if ($value -match '^(https?:|mailto:|tel:|#|javascript:)') { continue }
    $clean = ($value -split '[?#]')[0]
    if (-not $clean) { continue }
    if ($clean.StartsWith('/')) { $target = Join-Path $root $clean.TrimStart('/') } else { $target = Join-Path $file.DirectoryName $clean }
    if (-not (Test-Path -LiteralPath $target)) { $errors.Add("$($file.FullName) -> $value") }
  }
}
if ($errors.Count -gt 0) { $errors | ForEach-Object { Write-Error $_ }; exit 1 }
Write-Host "검사 완료: HTML $($htmlFiles.Count)개, 누락 링크 0개"
