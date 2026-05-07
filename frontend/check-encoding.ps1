$filePath = 'D:\SmartCityProject\frontend\js\agents\SolutionDesignAgent.js'
$lines = Get-Content $filePath -Encoding UTF8

Write-Host "Last 10 lines:"
for ($i = [Math]::Max(0, $lines.Count - 10); $i -lt $lines.Count; $i++) {
    $line = $lines[$i]
    $bytes = [System.Text.Encoding]::UTF8.GetBytes($line)
    $hex = ($bytes | ForEach-Object { $_.ToString("X2") }) -join " "
    Write-Host "Line $i : $line"
    Write-Host "  Hex: $hex"
}
