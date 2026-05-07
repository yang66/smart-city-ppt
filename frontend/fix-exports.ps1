# 修复所有 Agent 文件的导出

$agents = @{
    'SolutionDesignAgent.js' = 'SolutionDesignAgent'
    'OutlineGenerationAgent.js' = 'OutlineGenerationAgent'
    'DetailWritingAgent.js' = 'DetailWritingAgent'
    'PPTGenerationAgent.js' = 'PPTGenerationAgent'
    'AgentOrchestrator.js' = 'AgentOrchestrator'
    'DataChainLogger.js' = 'DataChainLogger'
    'DataChainVisualization.js' = 'DataChainVisualization'
}

$basePath = 'D:\SmartCityProject\frontend\js\agents\'

foreach ($file in $agents.Keys) {
    $className = $agents[$file]
    $filePath = Join-Path $basePath $file

    $content = Get-Content $filePath -Raw

    $oldPattern = 'if \(typeof module !== "undefined" && module\.exports\) \{'

    $newExport = @"
if (typeof window !== "undefined") {
    window.$className = $className;
}
if (typeof module !== "undefined" && module.exports) {
"@

    $content = $content -replace [regex]::Escape('if (typeof module !== "undefined" && module.exports) {'), $newExport.Trim()

    $content | Set-Content $filePath -NoNewline

    Write-Host "✅ Fixed $file"
}

Write-Host "`n✅ All Agent exports fixed!"
