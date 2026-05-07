# Verify window exports

$files = @(
    'D:\SmartCityProject\frontend\js\agents\SolutionDesignAgent.js',
    'D:\SmartCityProject\frontend\js\agents\DataChainLogger.js'
)

foreach ($file in $files) {
    $content = Get-Content $file -Encoding UTF8 -Raw
    $name = Split-Path $file -Leaf

    if ($content -match 'window\.') {
        Write-Host "✅ $name - window export found"
    } else {
        Write-Host "❌ $name - window export missing"
    }
}
