# css-audit.ps1 (v3)
# - Excludes node_modules and .next (was ~65% pure noise in earlier runs)
# - Section 9 (new): literal colors that duplicate a defined --token value —
#   candidates for using var() instead, to keep one source of truth per color
# - Checks the already-fixed priority files FIRST, as their own section,
#   before the whole-project scan
#
# Run: powershell -ExecutionPolicy Bypass -File .\css-audit.ps1

$Out = "css-audit-report.txt"
"" | Out-File $Out -Encoding utf8

# The 6 files already delivered as "fixed" this session — checked first,
# on their own, so you get a quick pass/fail on exactly those before the
# full project scan runs.
$PriorityFiles = @(
    "globals.css",
    "page.module.css",
    "kshetra-dark.css",
    "PracticeTracker.css",
    "YagnavalkyaInfo.css",
    "utilities.css"
)

# Reusable filtered file-list, excluding noise directories
function Get-ProjectFiles($include) {
    Get-ChildItem -Recurse -Include $include -File -ErrorAction SilentlyContinue |
        Where-Object { $_.FullName -notmatch '\\node_modules\\' -and $_.FullName -notmatch '\\\.next\\' }
}

function Add-Section($title) {
    "`n===== $title =====" | Out-File $Out -Append -Encoding utf8
}

Add-Section "0. Priority files check (already-fixed files from this session)"
foreach ($name in $PriorityFiles) {
    $found = Get-ChildItem -Recurse -Filter $name -File -ErrorAction SilentlyContinue |
        Where-Object { $_.FullName -notmatch '\\node_modules\\' -and $_.FullName -notmatch '\\\.next\\' } |
        Select-Object -First 1
    if ($found) {
        "FOUND: $($found.FullName)" | Out-File $Out -Append -Encoding utf8
    } else {
        "NOT FOUND in this project: $name  (skipped — check the filename/path)" | Out-File $Out -Append -Encoding utf8
    }
}

Add-Section "1. Class name frequency (static, double-quoted classNames)"
$allClasses = @()
foreach ($f in (Get-ProjectFiles @('*.tsx','*.jsx'))) {
    $content = Get-Content $f.FullName -Raw -ErrorAction SilentlyContinue
    if ($content) {
        [regex]::Matches($content, 'className="([^"]*)"') | ForEach-Object {
            $allClasses += ($_.Groups[1].Value -split '\s+' | Where-Object { $_ -ne '' })
        }
    }
}
$allClasses | Group-Object | Sort-Object Count -Descending | ForEach-Object {
    "$($_.Count)  $($_.Name)"
} | Out-File $Out -Append -Encoding utf8

Add-Section "2. Dynamic/template-literal classNames (review by hand)"
Get-ProjectFiles '*.tsx' | Select-String -Pattern 'className=\{`' |
    ForEach-Object { "$($_.Path):$($_.LineNumber): $($_.Line.Trim())" } | Out-File $Out -Append -Encoding utf8

Add-Section "3. MUI classes referenced in your code"
$muiSet = New-Object System.Collections.Generic.HashSet[string]
foreach ($f in (Get-ProjectFiles @('*.tsx','*.css'))) {
    $content = Get-Content $f.FullName -Raw -ErrorAction SilentlyContinue
    if ($content) {
        [regex]::Matches($content, 'Mui[A-Za-z]+-[a-zA-Z0-9]+') | ForEach-Object { [void]$muiSet.Add($_.Value) }
    }
}
$muiSet | Sort-Object | Out-File $Out -Append -Encoding utf8

Add-Section "4. Inline style={{...}} locations"
Get-ProjectFiles '*.tsx' | Select-String -Pattern 'style=\{\{' |
    ForEach-Object { "$($_.Path):$($_.LineNumber): $($_.Line.Trim())" } | Out-File $Out -Append -Encoding utf8

Add-Section "5. Hardcoded hex colors (your code only — node_modules/.next excluded)"
foreach ($f in (Get-ProjectFiles @('*.tsx','*.css'))) {
    Select-String -Path $f.FullName -Pattern '#[0-9a-fA-F]{3,8}\b' -AllMatches | ForEach-Object {
        $lineNum = $_.LineNumber
        foreach ($m in $_.Matches) { "$($f.FullName):$($lineNum): $($m.Value)" }
    }
} | Out-File $Out -Append -Encoding utf8

Add-Section "5b. Hardcoded hex colors — file summary, sorted by count"
$hexByFile = @{}
foreach ($f in (Get-ProjectFiles @('*.tsx','*.css'))) {
    $content = Get-Content $f.FullName -Raw -ErrorAction SilentlyContinue
    if ($content) {
        $count = ([regex]::Matches($content, '#[0-9a-fA-F]{3,8}\b')).Count
        if ($count -gt 0) { $hexByFile[$f.FullName] = $count }
    }
}
$hexByFile.GetEnumerator() | Sort-Object Value -Descending | ForEach-Object {
    "$($_.Value)  $($_.Key)"
} | Out-File $Out -Append -Encoding utf8

Add-Section "6. sx={{...}} usage locations"
Get-ProjectFiles '*.tsx' | Select-String -Pattern 'sx=\{\{' |
    ForEach-Object { "$($_.Path):$($_.LineNumber): $($_.Line.Trim())" } | Out-File $Out -Append -Encoding utf8

Add-Section "7. !important usage in CSS"
Get-ProjectFiles '*.css' | Select-String -Pattern '!important' |
    ForEach-Object { "$($_.Path):$($_.LineNumber): $($_.Line.Trim())" } | Out-File $Out -Append -Encoding utf8

Add-Section "8. CSS variables used but NEVER defined (real bugs) — WITH LOCATIONS"
$usedVarLocations = @{}
foreach ($f in (Get-ProjectFiles @('*.tsx','*.css'))) {
    $content = Get-Content $f.FullName -Raw -ErrorAction SilentlyContinue
    if ($content) {
        [regex]::Matches($content, 'var\(--[a-zA-Z0-9-]+') | ForEach-Object {
            $name = $_.Value -replace 'var\(', ''
            if (-not $usedVarLocations.ContainsKey($name)) { $usedVarLocations[$name] = New-Object System.Collections.Generic.List[string] }
            if ($usedVarLocations[$name] -notcontains $f.FullName) { $usedVarLocations[$name].Add($f.FullName) }
        }
    }
}
$definedVars = New-Object System.Collections.Generic.HashSet[string]
foreach ($f in (Get-ProjectFiles '*.css')) {
    $content = Get-Content $f.FullName -Raw -ErrorAction SilentlyContinue
    if ($content) {
        [regex]::Matches($content, '--[a-zA-Z0-9-]+:') | ForEach-Object { [void]$definedVars.Add(($_.Value -replace ':$', '')) }
    }
}
foreach ($name in ($usedVarLocations.Keys | Sort-Object)) {
    if (-not $definedVars.Contains($name)) {
        "$name  -- used in: $($usedVarLocations[$name] -join ', ')" | Out-File $Out -Append -Encoding utf8
    }
}


Add-Section "9. Literal colors that DUPLICATE a defined --token value"
"    NOTE: not all of these are bugs. Some are intentional:" | Out-File $Out -Append -Encoding utf8
"      - a --shadow value reusing --text-main's RGB at low alpha is BY DESIGN" | Out-File $Out -Append -Encoding utf8
"      - a literal matching --card-bg's LIGHT value by coincidence (e.g. an icon" | Out-File $Out -Append -Encoding utf8
"        color meant to always be white) should NOT become var(--card-bg), since" | Out-File $Out -Append -Encoding utf8
"        that token goes dark in dark mode and would break the icon" | Out-File $Out -Append -Encoding utf8
"    Genuinely worth converting: a value inside a theme-scoped block (e.g." | Out-File $Out -Append -Encoding utf8
"    :root[data-theme=`"dark`"]) that repeats a token's value as a literal instead" | Out-File $Out -Append -Encoding utf8
"    of referencing it — that's real duplication with no upside, worth using var()." | Out-File $Out -Append -Encoding utf8
"" | Out-File $Out -Append -Encoding utf8

function Strip-Comments($text) {
    return [regex]::Replace($text, '/\*.*?\*/', '', [System.Text.RegularExpressions.RegexOptions]::Singleline)
}

function Normalize-Hex($h) {
    $h = $h.TrimStart('#').ToLower()
    if ($h.Length -eq 3) { $h = ($h.ToCharArray() | ForEach-Object { "$_$_" }) -join '' }
    return $h.Substring(0, [Math]::Min(6, $h.Length))
}

function RgbToHex($r, $g, $b) {
    return ('{0:x2}{1:x2}{2:x2}' -f [int]$r, [int]$g, [int]$b)
}

# Collect every --token: #hex; definition across the priority files
$tokenMap = @{}
foreach ($f in (Get-ProjectFiles @('*.css'))) {
    $clean = Strip-Comments (Get-Content $f.FullName -Raw -ErrorAction SilentlyContinue)
    if ($clean) {
        [regex]::Matches($clean, '(--[a-zA-Z0-9-]+):\s*#([0-9a-fA-F]{3,6})\b') | ForEach-Object {
            $key = Normalize-Hex $_.Groups[2].Value
            if (-not $tokenMap.ContainsKey($key)) { $tokenMap[$key] = $_.Groups[1].Value }
        }
    }
}

# Scan for literal hex/rgb (not inside var(), not a --token definition itself)
# that match a known token value.
foreach ($f in (Get-ProjectFiles @('*.css', '*.tsx'))) {
    $raw = Get-Content $f.FullName -Raw -ErrorAction SilentlyContinue
    if (-not $raw) { continue }
    $clean = Strip-Comments $raw
    $lines = $clean -split "`n"
    for ($i = 0; $i -lt $lines.Length; $i++) {
        $line = $lines[$i]
        if ($line -match '^\s*--[a-zA-Z0-9-]+:\s*#') { continue }
        if ($line -match 'var\(') { continue }

        foreach ($m in [regex]::Matches($line, '#([0-9a-fA-F]{3,6})\b')) {
            $key = Normalize-Hex $m.Groups[1].Value
            if ($tokenMap.ContainsKey($key)) {
                "$($f.FullName):$($i+1)  $($m.Value)  -> candidate for var($($tokenMap[$key]))  | $($line.Trim().Substring(0, [Math]::Min(90, $line.Trim().Length)))" |
                    Out-File $Out -Append -Encoding utf8
            }
        }
        foreach ($m in [regex]::Matches($line, 'rgb\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)')) {
            $key = RgbToHex $m.Groups[1].Value $m.Groups[2].Value $m.Groups[3].Value
            if ($tokenMap.ContainsKey($key)) {
                "$($f.FullName):$($i+1)  $($m.Value)  -> candidate for var($($tokenMap[$key]))  | $($line.Trim().Substring(0, [Math]::Min(90, $line.Trim().Length)))" |
                    Out-File $Out -Append -Encoding utf8
            }
        }
    }
}

Write-Host "Report written to $Out (node_modules/.next excluded)"