# css-audit.ps1
# PowerShell version of the CSS/className audit — run from your project root:
#   powershell -ExecutionPolicy Bypass -File .\css-audit.ps1
# (the -ExecutionPolicy Bypass is needed because Windows blocks running .ps1
# scripts by default; this only bypasses it for this one run, not permanently)

$Out = "css-audit-report.txt"
"" | Out-File $Out

function Add-Section($title) {
    "`n===== $title =====" | Out-File $Out -Append
}

# ── 1. Class name frequency (static, double-quoted classNames) ──
# NOTE: only handles className="..." (double quotes). Prettier's default
# formatting always uses double quotes for JSX attributes, so this should
# catch the vast majority — single-quoted classNames are skipped to avoid
# a much messier regex, and template-literal ones are caught separately below.
Add-Section "1. Class name frequency (static, double-quoted classNames)"
$files = Get-ChildItem -Recurse -Include *.tsx, *.jsx -File -ErrorAction SilentlyContinue
$allClasses = @()
foreach ($f in $files) {
    $content = Get-Content $f.FullName -Raw -ErrorAction SilentlyContinue
    if ($content) {
        $ms = [regex]::Matches($content, 'className="([^"]*)"')
        foreach ($m in $ms) {
            $allClasses += ($m.Groups[1].Value -split '\s+' | Where-Object { $_ -ne '' })
        }
    }
}
$allClasses | Group-Object | Sort-Object Count -Descending | ForEach-Object {
    "$($_.Count)  $($_.Name)"
} | Out-File $Out -Append

# ── 2. Dynamic/template-literal classNames — review by hand ──
Add-Section "2. Dynamic/template-literal classNames (review by hand)"
Get-ChildItem -Recurse -Include *.tsx -File -ErrorAction SilentlyContinue |
    Select-String -Pattern 'className=\{`' |
    ForEach-Object { "$($_.Path):$($_.LineNumber): $($_.Line.Trim())" } |
    Out-File $Out -Append

# ── 3. MUI classes referenced in your code ──
Add-Section "3. MUI classes referenced in your code"
$muiSet = New-Object System.Collections.Generic.HashSet[string]
Get-ChildItem -Recurse -Include *.tsx, *.css -File -ErrorAction SilentlyContinue | ForEach-Object {
    $content = Get-Content $_.FullName -Raw -ErrorAction SilentlyContinue
    if ($content) {
        [regex]::Matches($content, 'Mui[A-Za-z]+-[a-zA-Z0-9]+') | ForEach-Object {
            [void]$muiSet.Add($_.Value)
        }
    }
}
$muiSet | Sort-Object | Out-File $Out -Append

# ── 4. Inline style={{...}} locations ──
Add-Section "4. Inline style={{...}} locations"
Get-ChildItem -Recurse -Include *.tsx -File -ErrorAction SilentlyContinue |
    Select-String -Pattern 'style=\{\{' |
    ForEach-Object { "$($_.Path):$($_.LineNumber): $($_.Line.Trim())" } |
    Out-File $Out -Append

# ── 5. Hardcoded hex colors ──
Add-Section "5. Hardcoded hex colors"
Get-ChildItem -Recurse -Include *.tsx, *.css -File -ErrorAction SilentlyContinue | ForEach-Object {
    $path = $_.FullName
    Select-String -Path $path -Pattern '#[0-9a-fA-F]{3,8}\b' -AllMatches | ForEach-Object {
        $lineNum = $_.LineNumber
        foreach ($m in $_.Matches) {
            "$($path):$($lineNum): $($m.Value)"
        }
    }
} | Out-File $Out -Append

# ── 6. sx={{...}} usage locations ──
Add-Section "6. sx={{...}} usage locations"
Get-ChildItem -Recurse -Include *.tsx -File -ErrorAction SilentlyContinue |
    Select-String -Pattern 'sx=\{\{' |
    ForEach-Object { "$($_.Path):$($_.LineNumber): $($_.Line.Trim())" } |
    Out-File $Out -Append

# ── 7. !important usage in CSS ──
Add-Section "7. !important usage in CSS"
Get-ChildItem -Recurse -Include *.css -File -ErrorAction SilentlyContinue |
    Select-String -Pattern '!important' |
    ForEach-Object { "$($_.Path):$($_.LineNumber): $($_.Line.Trim())" } |
    Out-File $Out -Append

# ── 8. CSS variables used but NEVER defined (real bugs) ──
Add-Section "8. CSS variables used but NEVER defined (real bugs)"
$usedVars = New-Object System.Collections.Generic.HashSet[string]
Get-ChildItem -Recurse -Include *.tsx, *.css -File -ErrorAction SilentlyContinue | ForEach-Object {
    $content = Get-Content $_.FullName -Raw -ErrorAction SilentlyContinue
    if ($content) {
        [regex]::Matches($content, 'var\(--[a-zA-Z0-9-]+') | ForEach-Object {
            [void]$usedVars.Add(($_.Value -replace 'var\(', ''))
        }
    }
}
$definedVars = New-Object System.Collections.Generic.HashSet[string]
Get-ChildItem -Recurse -Include *.css -File -ErrorAction SilentlyContinue | ForEach-Object {
    $content = Get-Content $_.FullName -Raw -ErrorAction SilentlyContinue
    if ($content) {
        [regex]::Matches($content, '--[a-zA-Z0-9-]+:') | ForEach-Object {
            [void]$definedVars.Add(($_.Value -replace ':$', ''))
        }
    }
}
$usedVars | Where-Object { -not $definedVars.Contains($_) } | Sort-Object | Out-File $Out -Append

Write-Host "Report written to $Out"
Get-Content $Out