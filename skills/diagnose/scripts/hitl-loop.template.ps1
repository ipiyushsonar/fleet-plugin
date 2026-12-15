# Human-in-the-loop reproduction loop.
# Copy this file, edit the steps below, and run it: powershell -NoProfile -ExecutionPolicy Bypass -File hitl-loop.template.ps1
# The agent runs the script; the user follows prompts in their terminal.
#
# Two helpers:
#   Step "<instruction>"        show the instruction, wait for Enter
#   Capture VAR "<question>"    show the question, store the answer in $captured[VAR]
#
# At the end, captured values are printed as KEY=VALUE for the agent to parse.
# Capture prints its value back to the terminal, where the agent reads it, so capture
# observations and leave signing in to the user as a Step.

$ErrorActionPreference = 'Stop'
$captured = [ordered]@{}

function Step([string]$Text) {
  Write-Host "`n>>> $Text"
  $null = Read-Host '    [Enter when done]'
}

function Capture([string]$Name, [string]$Question) {
  Write-Host "`n>>> $Question"
  $captured[$Name] = Read-Host '    >'
}

# --- edit below ---------------------------------------------------------

Step "Open the app at http://localhost:3000 and sign in."

Capture ERRORED "Click the 'Export' button. Did it throw an error? (y/n)"

Capture ERROR_MSG "Paste the error message (or 'none'):"

# --- edit above ---------------------------------------------------------

Write-Host "`n--- Captured ---"
foreach ($k in $captured.Keys) { Write-Host "$k=$($captured[$k])" }
