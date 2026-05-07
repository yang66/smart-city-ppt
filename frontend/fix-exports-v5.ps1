# Fix Agent exports - preserve line breaks

$agentFiles = @(
    @{Path='D:\SmartCityProject\frontend\js\agents\SolutionDesignAgent.js'; Class='SolutionDesignAgent'},
    @{Path='D:\SmartCityProject\frontend\js\agents\OutlineGenerationAgent.js'; Class='OutlineGenerationAgent'},
    @{Path='D:\SmartCityProject\frontend\js\agents\DetailWritingAgent.js'; Class='DetailWritingAgent'},
    @{Path='D:\SmartCityProject\frontend\js\agents\PPTGenerationAgent.js'; Class='PPTGenerationAgent'},
    @{Path='D:\SmartCityProject\frontend\js\agents\AgentOrchestrator.js'; Class='AgentOrchestrator'},
    @{Path='D:\SmartCityProject\frontend\js\agents\DataChainLogger.js'; Class='DataChainLogger'},
    @{Path='D:\SmartCityProject\frontend\js\agents\DataChainVisualization.js'; Class='DataChainVisualization'}
)

foreach ($fileInfo in $agentFiles) {
    $filePath = $fileInfo.Path
    $className = $fileInfo.Class

    Write-Host "Processing $filePath..."

    # Read file as raw text to preserve line breaks
    $content = Get-Content $filePath -Raw -Encoding UTF8

    # Check if already has window export
    if ($content -match "window\.$className\s*=\s*$className") {
        Write-Host "  OK - Already has window export"
        continue
    }

    # Find and replace the module.exports pattern
    $pattern = "if \(typeof module !== 'undefined' \&\& module\.exports\) \{[\r\n]+(\s+)module\.exports = $className;[\r\n]+\}"

    $replacement = @"
if (typeof window !== 'undefined') {
    window.$className = $className;
}
if (typeof module !== 'undefined' && module.exports) {
    `$1module.exports = $className;
}
"@

    $newContent = $content -replace $pattern, $replacement

    if ($newContent -eq $content) {
        Write-Host "  WARNING - Pattern not matched, trying alternative..."

        # Alternative: insert before module.exports line
        $altPattern = "(\r?\n)(if \(typeof module !== 'undefined')"
        $altReplacement = "`r`nif (typeof window !== 'undefined') {`r`n    window.$className = $className;`r`n}`$1`$2"

        $newContent = $content -replace $altPattern, $altReplacement
    }

    # Write back preserving encoding
    [System.IO.File]::WriteAllText($filePath, $newContent, [System.Text.Encoding]::UTF8)

    Write-Host "  OK - Added window export"
}

Write-Host "`nAll done!"
