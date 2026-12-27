$ErrorActionPreference = 'Stop'
$items = @{
  'arched-house' = '1618221639244-c1a8502c0eb9'
  'villa-aurelia' = '1613490493576-7fde63acd811'
  'girgaon-sky' = '1600585152915-d208bec867a1'
  'worli-waterline' = '1600607687939-ce8a6c25118c'
  'connaught-salon' = '1578683010236-d716f9a3f461'
  'noor-bagh' = '1551882547-ff40c63fe5fa'
  'solis-pendants' = '1540932239986-30128078f3c5'
  'fold-chair' = '1592078615290-033ee584e267'
  'extra-noir-kitchen' = '1604014237800-1c9102c219da'
  'extra-sienna-suite' = '1616594039964-ae9021a400a0'
  'extra-sage-salon' = '1615529182904-14819c35db37'
  'extra-moody-lounge' = '1615874694520-474822394e73'
  'extra-brass-lamp' = '1507473885765-e6ed057f782c'
  'extra-atelier-stool' = '1503602642458-232111445657'
  'extra-stair-house' = '1600607687920-4e2a09cf159d'
  'extra-desert-resort' = '1571896349842-33c89424de2d'
  'partner-kabir' = '1560250097-0b93528c311a'
  'partner-ira' = '1573496359142-b8d87734a5a2'
}
$dir = Join-Path $PSScriptRoot '..\public\images\projects'
New-Item -ItemType Directory -Force -Path $dir | Out-Null
foreach ($key in $items.Keys) {
  $id = $items[$key]
  $out = Join-Path $dir "$key.jpg"
  $url = "https://images.unsplash.com/photo-${id}?fm=jpg&fit=crop&w=2000&q=82"
  & curl.exe -L -s --max-time 60 -o $out $url
  $len = (Get-Item $out).Length
  Write-Output "$key : $len bytes"
}
