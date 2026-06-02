$ErrorActionPreference = 'Stop'

$root = Split-Path -Parent $PSScriptRoot
$src = Join-Path (Split-Path -Parent $root) 'ai-panorama.html'
$html = [System.IO.File]::ReadAllText($src, [System.Text.Encoding]::UTF8)
$scriptMatch = [regex]::Match($html, '<script>([\s\S]*?)</script>')
if (-not $scriptMatch.Success) {
  throw 'No inline script block found in ai-panorama.html'
}

$script = $scriptMatch.Groups[1].Value
$linksStart = $script.IndexOf('const links = [')
$afterLinksMarker = '];' + [Environment]::NewLine + [Environment]::NewLine + '//'
$afterLinks = $script.IndexOf($afterLinksMarker, $linksStart)
if ($linksStart -lt 0 -or $afterLinks -lt 0) {
  throw 'Could not split the inline script around const links'
}

$dataPart = $script.Substring(0, $afterLinks + 2)
$appPart = $script.Substring($afterLinks + 2)

$dataOut = @"
window.AIPANORAMA_DATA = (() => {
$dataPart
return { lanes, data, links };
})();
"@

$appOut = @"
(() => {
'use strict';

const { lanes, data, links } = window.AIPANORAMA_DATA || {};

function showFatal(error) {
  console.error(error);
  const stage = document.getElementById('stageWrap');
  if (!stage) return;
  stage.classList.add('render-error');
  stage.innerHTML = '<div class="fatal"><h2>图谱渲染失败</h2><pre></pre></div>';
  stage.querySelector('pre').textContent = error && error.stack ? error.stack : String(error);
}

try {
  if (!lanes || !data || !links) {
    throw new Error('AIPANORAMA_DATA is missing. Check js/data.js load order.');
  }
$appPart
} catch (error) {
  showFatal(error);
}
})();
"@

[System.IO.File]::WriteAllText((Join-Path $root 'js\data.js'), $dataOut, [System.Text.Encoding]::UTF8)
[System.IO.File]::WriteAllText((Join-Path $root 'js\app.js'), $appOut, [System.Text.Encoding]::UTF8)

Get-Item (Join-Path $root 'js\data.js'), (Join-Path $root 'js\app.js') |
  Select-Object FullName, Length
