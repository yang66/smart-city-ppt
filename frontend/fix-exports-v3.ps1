# 修复 Agent 文件导出 - 直接读取和写入

$agentFiles = @(
    @{Path='D:\SmartCityProject\frontend\js\agents\SolutionDesignAgent.js'; Class='SolutionDesignAgent'; Comment='// 导出Agent类'},
    @{Path='D:\SmartCityProject\frontend\js\agents\OutlineGenerationAgent.js'; Class='OutlineGenerationAgent'; Comment='// 导出Agent类'},
    @{Path='D:\SmartCityProject\frontend\js\agents\DetailWritingAgent.js'; Class='DetailWritingAgent'; Comment='// 导出Agent类'},
    @{Path='D:\SmartCityProject\frontend\js\agents\PPTGenerationAgent.js'; Class='PPTGenerationAgent'; Comment='// 导出Agent类'},
    @{Path='D:\SmartCityProject\frontend\js\agents\AgentOrchestrator.js'; Class='AgentOrchestrator'; Comment='// 导出Agent编排器'},
    @{Path='D:\SmartCityProject\frontend\js\agents\DataChainLogger.js'; Class='DataChainLogger'; Comment='// 导出日志记录器'},
    @{Path='D:\SmartCityProject\frontend\js\agents\DataChainVisualization.js'; Class='DataChainVisualization'; Comment='// 导出'}
)

foreach ($fileInfo in $agentFiles) {
    $filePath = $fileInfo.Path
    $className = $fileInfo.Class
    $comment = $fileInfo.Comment

    Write-Host "Processing $filePath..."

    # 读取文件
    $lines = Get-Content $filePath -Encoding UTF8

    # 查找导出部分的索引
    $exportIndex = -1
    for ($i = 0; $i -lt $lines.Count; $i++) {
        if ($lines[$i] -match 'typeof module !== "undefined"') {
            $exportIndex = $i
            break
        }
    }

    if ($exportIndex -eq -1) {
        Write-Host "  ⚠️  No export found"
        continue
    }

    # 检查是否已经有window导出
    $hasWindowExport = $false
    for ($i = [Math]::Max(0, $exportIndex - 5); $i -lt $exportIndex; $i++) {
        if ($lines[$i] -match "window\.$className") {
            $hasWindowExport = $true
            break
        }
    }

    if ($hasWindowExport) {
        Write-Host "  ✅ Already has window export"
        continue
    }

    # 在module.exports前插入window导出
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

    # 写回文件
    $newLines | Out-File $filePath -Encoding UTF8 -NoNewline

    Write-Host "  ✅ Added window export"
}

Write-Host "`n✅ All files processed!"
