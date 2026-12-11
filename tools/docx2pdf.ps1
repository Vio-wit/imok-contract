param(
  [Parameter(Mandatory = $true)][string]$In,
  [Parameter(Mandatory = $true)][string]$Out
)

# 用本机 Word 把 docx 转成 PDF。比 LibreOffice 更接近客户看到的版式。
$ErrorActionPreference = 'Stop'
$word = New-Object -ComObject Word.Application
$word.Visible = $false
$word.DisplayAlerts = 0
try {
  $doc = $word.Documents.Open($In, $false, $true)
  $pages = $doc.ComputeStatistics(2)
  $doc.SaveAs([ref]$Out, [ref]17)
  $doc.Close($false)
  Write-Output $pages
}
finally {
  $word.Quit()
  [void][System.Runtime.InteropServices.Marshal]::ReleaseComObject($word)
}