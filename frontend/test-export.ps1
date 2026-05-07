$filePath = 'D:\SmartCityProject\frontend\js\agents\SolutionDesignAgent.js'
$c = Get-Content $filePath -Raw -Encoding UTF8
if ($c -match 'window\.SolutionDesignAgent') {
    Write-Host 'Found window export'
} else {
    Write-Host 'Missing window export'
    Write-Host 'Checking content...'
    if ($c -match 'if \(typeof module !== "undefined" && module\.exports\) \{') {
        Write-Host 'Found old module export pattern'
    }
}
