# 修复所有 Agent 文件的导出 - 简化版本

$files = @(
    @{Path='D:\SmartCityProject\frontend\js\agents\SolutionDesignAgent.js'; Class='SolutionDesignAgent'},
    @{Path='D:\SmartCityProject\frontend\js\agents\OutlineGenerationAgent.js'; Class='OutlineGenerationAgent'},
    @{Path='D:\SmartCityProject\frontend\js\agents\DetailWritingAgent.js'; Class='DetailWritingAgent'},
    @{Path='D:\SmartCityProject\frontend\js\agents\PPTGenerationAgent.js'; Class='PPTGenerationAgent'},
    @{Path='D:\SmartCityProject\frontend\js\agents\AgentOrchestrator.js'; Class='AgentOrchestrator'},
    @{Path='D:\SmartCityProject\frontend\js\agents\DataChainLogger.js'; Class='DataChainLogger'},
    @{Path='D:\SmartCityProject\frontend\js\agents\DataChainVisualization.js'; Class='DataChainVisualization'}
)

foreach ($fileInfo in $files) {
    $filePath = $fileInfo.Path
    $className = $fileInfo.Class

    $content = Get-Content $filePath -Raw -Encoding UTF8

    # 检查是否已经有window导出
    if ($content -match "window\.$className") {
        Write-Host "✅ $filePath already has window export"
        continue
    }

    # 替换导出
    $oldExport = 'if (typeof module !== "undefined" && module.exports) {'
    $newExport = @"
if (typeof window !== "undefined") {
    window.$className = $className;
}
if (typeof module !== "undefined" && module.exports) {
"@

    $content = $content -replace [regex]::Escape($oldExport), $newExport

    $content | Set-Content $filePath -NoNewline -Encoding UTF8

    Write-Host "✅ Fixed $filePath"
}

Write-Host "`n✅ Done!"
