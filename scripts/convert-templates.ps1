param(
  [string]$Source = "D:\Заготовки"
)
$ErrorActionPreference = "Stop"
python "$PSScriptRoot\convert_templates_core.py" $Source
