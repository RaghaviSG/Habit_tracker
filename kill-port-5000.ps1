# Kill any process using port 5000
$connections = Get-NetTCPConnection -LocalPort 5000 -State Listen -ErrorAction SilentlyContinue
if ($connections) {
    foreach ($conn in $connections) {
        $processId = $conn.OwningProcess
        if ($processId) {
            try {
                Stop-Process -Id $processId -Force -ErrorAction SilentlyContinue
                Write-Host "Killed process $processId on port 5000"
            } catch {
                Write-Host "Could not kill process $processId"
            }
        }
    }
} else {
    Write-Host "No process found on port 5000"
}
