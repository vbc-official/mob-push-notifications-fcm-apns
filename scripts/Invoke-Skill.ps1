<#
.SYNOPSIS
PowerShell runner for standalone skill repository mob-push-notifications-fcm-apns.
#>
[CmdletBinding()]
param(
    [ValidateSet('Info', 'Checklist', 'Template', 'Validate', 'InstallLocal')]
    [string]$Mode = 'Info',
    [string]$Path = '',
    [string]$TargetDir = '.agents/skills/mob-push-notifications-fcm-apns'
)

$ErrorActionPreference = 'Stop'
$SkillId = '081'
$SkillSlug = 'mob-push-notifications-fcm-apns'
$RepoUrl = 'https://github.com/vbc-official/mob-push-notifications-fcm-apns.git'

$RequiredInputs = @(
    @{ Field = 'Platform Credentials'; Detail = 'APNs Auth Key (.p8, Key ID, Team ID) and Firebase Service Account JSON.' },
    @{ Field = 'Notification Categories'; Detail = 'Transactional alerts, marketing, silent data sync, and actionable buttons.' },
    @{ Field = 'Android Channel Matrix'; Detail = 'Required Android NotificationChannels with importance levels and sound rules.' },
    @{ Field = 'Deep-Link Targets'; Detail = 'Mapping of notification payload type/id fields to app routes.' }
)
$Checklist = @(
    'Configured APNs .p8 key, FCM credentials, and Android NotificationChannels.',
    'Token registration/revocation lifecycle tied to user authentication.',
    'Unified deep-link dispatcher handling foreground, background, and killed-app taps.',
    'Verified physical-device test matrix across iOS and Android.'
)

switch ($Mode) {
    'Info' {
        [PSCustomObject]@{
            Id = $SkillId
            Slug = $SkillSlug
            Title = 'Reliable Push Notifications via FCM and APNs with Deep-Link Routing'
            Category = 'Mobile, Desktop & Extensions'
            RequiredInputs = $RequiredInputs.Count
            ChecklistItems = $Checklist.Count
            CloneCommand = "git clone $RepoUrl $TargetDir"
        } | Format-List
    }
    'Checklist' {
        for ($i = 0; $i -lt $Checklist.Count; $i++) {
            Write-Output ("{0}. [ ] {1}" -f ($i + 1), $Checklist[$i])
        }
    }
    'Template' {
        $outPath = if ($Path) { $Path } else { "$SkillSlug-input.json" }
        $tpl = [ordered]@{}
        foreach ($item in $RequiredInputs) { $tpl[$item.Field] = '' }
        $tpl | ConvertTo-Json -Depth 4 | Set-Content -Path $outPath -Encoding UTF8
        Write-Output "Created template at $outPath"
    }
    'Validate' {
        if (-not $Path -or -not (Test-Path $Path)) { throw "Provide an existing JSON file via -Path." }
        $payload = Get-Content -Path $Path -Raw -Encoding UTF8 | ConvertFrom-Json
        $missing = @()
        $present = @()
        foreach ($item in $RequiredInputs) {
            $f = $item.Field
            $val = $payload.$f
            if ($null -eq $val -or [string]::IsNullOrWhiteSpace([string]$val)) { $missing += $f } else { $present += $f }
        }
        [PSCustomObject]@{ Skill = $SkillSlug; Ready = ($missing.Count -eq 0); Present = $present; Missing = $missing } | ConvertTo-Json -Depth 4
        if ($missing.Count -gt 0) { exit 2 }
    }
    'InstallLocal' {
        git clone $RepoUrl $TargetDir
    }
}
