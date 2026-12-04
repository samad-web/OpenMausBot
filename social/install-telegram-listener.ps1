# Starts the Telegram listener now and at every logon, hidden. Undo: Unregister-ScheduledTask -TaskName 'Social Telegram bridge'
$node = (Get-Command node).Source
$script = Join-Path $PSScriptRoot 'telegram.mjs'
$log = Join-Path $env:USERPROFILE 'Social\telegram.log'
$arg = "-NoProfile -WindowStyle Hidden -Command `"& '$node' '$script' listen *>> '$log'`""
$action = New-ScheduledTaskAction -Execute 'powershell.exe' -Argument $arg
$trigger = New-ScheduledTaskTrigger -AtLogOn -User $env:USERNAME
$settings = New-ScheduledTaskSettingsSet -ExecutionTimeLimit ([TimeSpan]::Zero) -RestartCount 3 -RestartInterval (New-TimeSpan -Minutes 1) -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries
Register-ScheduledTask -TaskName 'Social Telegram bridge' -Action $action -Trigger $trigger -Settings $settings -Force | Out-Null
Start-ScheduledTask -TaskName 'Social Telegram bridge'
"Telegram listener installed. Log: $log"
