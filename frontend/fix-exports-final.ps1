# Fix Agent exports - using single quotes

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

    # Read file
    $lines = Get-Content $filePath -Encoding UTF8

    # Find export line index (look for single quotes)
    $exportIndex = -1
    for ($i = 0; $i -lt $lines.Count; $i++) {
        if ($lines[$i] -match "typeof module !== 'undefined'") {
            $exportIndex = $i
            break
        }
    }

    if ($exportIndex -eq -1) {
        Write-Host "  No export found"
        continue
    }

    # Check if window export exists
    $hasWindowExport = $false
    for ($i = [Math]::Max(0, $exportIndex - 5); $i -lt $exportIndex; $i++) {
        if ($lines[$i] -match "window\.$className") {
            $hasWindowExport = $true
            break
        }
    }

    if ($hasWindowExport) {
        Write-Host "  OK - Already has window export"
        continue
    }

    # Insert window export before module.exports
    $newLines = @()
    for ($i = 0; $i -lt $lines.Count; $i++) {
        if ($i -eq $exportIndex) {
            $newLines += ""
            $newLines += "if (typeof window !== 'undefined') {"
            $newLines += "    window.$className = $className;"
            $newLines += "}"
        }
        $newLines += $lines[$i]
    }

    # Write back to file
    $newLines | Out-File $filePath -Encoding UTF8 -NoNewline

    Write-Host "  OK - Added window export"
}

Write-Host "`nAll done!"
