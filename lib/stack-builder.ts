import JSZip from 'jszip';
import { formatBytesFromMB, sanitizeFileName } from './format';
import type { AtlasItem, StackExportTab, TechStack } from './types';

function escapeHtml(value: string): string {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

export function getOrderedStackItems(stack: TechStack, allItems: AtlasItem[]): AtlasItem[] {
  const byId = new Map(allItems.map((item) => [item.id, item]));
  return stack.itemIds.map((id) => byId.get(id)).filter((item): item is AtlasItem => Boolean(item));
}

export function buildStackShowcaseHtml(stack: TechStack, items: AtlasItem[]): string {
  const cards = items
    .map(
      (item, index) => `
      <article class="card">
        <div class="row">
          <span class="order">#${index + 1}</span>
          <span class="meta">${escapeHtml(item.version || 'v1')} · ${formatBytesFromMB(item.sizeMB)}</span>
        </div>
        <h3>${escapeHtml(item.name)}</h3>
        <p class="owner">المساهم: ${escapeHtml(item.ownerName)} · ${escapeHtml(item.platform || '-')}</p>
        ${item.repoOrPath ? `<code>${escapeHtml(item.repoOrPath)}</code>` : ''}
        ${item.command ? `<code class="cmd">${escapeHtml(item.command)}</code>` : ''}
        <p>${escapeHtml(item.notes || '')}</p>
      </article>`
    )
    .join('\n');

  return `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escapeHtml(stack.name)} — أطلس التقنية</title>
<style>
  body{font-family:system-ui,-apple-system,Tahoma,sans-serif;background:#12141e;color:#f1f5f9;padding:32px;margin:0}
  .wrap{max-width:1100px;margin:0 auto}
  h1{margin:0 0 8px;font-size:1.75rem}
  .sub{color:#94a3b8;margin:0 0 24px}
  .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:14px}
  .card{background:#1c2030;border:1px solid rgba(255,255,255,.08);border-radius:14px;padding:18px}
  .row{display:flex;justify-content:space-between;font-size:.78rem;color:#94a3b8;margin-bottom:8px}
  .order{font-weight:700;color:#8c94ff}
  .owner{font-size:.78rem;color:#94a3b8;margin:0 0 8px}
  h3{margin:0 0 6px;font-size:1.05rem}
  code{direction:ltr;display:block;word-break:break-all;background:#151928;padding:8px 10px;border-radius:8px;color:#67e8f9;font-size:.78rem;margin:6px 0}
  code.cmd{color:#a7f3d0}
</style>
</head>
<body>
  <div class="wrap">
    <h1>${escapeHtml(stack.name)} (${escapeHtml(stack.version)})</h1>
    <p class="sub">أطلس التقنية · ${escapeHtml(stack.targetOs)} · ${items.length} مكونات · بواسطة ${escapeHtml(stack.ownerName)}</p>
    <div class="grid">${cards}</div>
  </div>
</body>
</html>`;
}

export function buildStackExport(stack: TechStack, items: AtlasItem[], tab: StackExportTab): string {
  const totalSizeMB = items.reduce((sum, item) => sum + (Number(item.sizeMB) || 0), 0);
  const blueprint = {
    atlas: 'TechAtlas',
    name: stack.name,
    version: stack.version,
    author: stack.ownerName,
    targetOs: stack.targetOs,
    createdAt: new Date().toISOString(),
    itemCount: items.length,
    totalSizeMB,
    components: items.map((item, idx) => ({
      order: idx + 1,
      name: item.name,
      version: item.version,
      category: item.category,
      platform: item.platform,
      offlineReady: item.offlineReady,
      repoOrPath: item.repoOrPath,
      command: item.command,
    })),
  };

  if (tab === 'blueprint') {
    return JSON.stringify(blueprint, null, 2);
  }

  if (tab === 'html') {
    return buildStackShowcaseHtml(stack, items);
  }

  if (tab === 'readme') {
    const list = items
      .map(
        (item, idx) =>
          `${idx + 1}. **${item.name}** (${item.version || 'v1'}) — ${item.platform || item.category}\n   - المسار/المستودع: \`${item.repoOrPath || '-'}\`\n   - أمر التشغيل: \`${item.command || '-'}\``
      )
      .join('\n\n');

    return `# ${stack.name} (${stack.version})

> مُعدّة عبر منصة **أطلس التقنية** بواسطة: ${stack.ownerName}

${stack.description || 'بيئة عمل وقالب انطلاق سريع جاهز للتطبيق.'}

- **النظام المستهدف:** ${stack.targetOs}
- **عدد المكونات:** ${items.length}
- **الحجم التقديري:** ${formatBytesFromMB(totalSizeMB)}

## خطوات التجهيز بالترتيب

${list || '_لا توجد مكونات مضافة بعد._'}
`;
  }

  if (tab === 'env') {
    return [
      `# ${stack.name} (${stack.version}) - Environment Template`,
      `ATLAS_STACK_NAME="${stack.name}"`,
      `ATLAS_TARGET_OS="${stack.targetOs}"`,
      'NODE_ENV="development"',
      'PORT="3000"',
      '# Add your local service endpoints below:',
      'OLLAMA_HOST="http://localhost:11434"',
    ].join('\n');
  }

  if (tab === 'sh') {
    const steps = items
      .map((item, idx) => {
        const safeName = item.name.replace(/"/g, '\\"');
        const cmd = item.command
          ? item.command
          : `echo "Check repository/path: ${item.repoOrPath || item.name}"`;
        return `# [${idx + 1}/${items.length}] ${safeName}\necho "--> [${idx + 1}/${items.length}] Setting up ${safeName}..."\n${cmd}\n`;
      })
      .join('\n');

    return `#!/usr/bin/env bash
set -euo pipefail

echo "=================================================="
echo "  TechAtlas Stack: ${stack.name} (${stack.version})"
echo "=================================================="

${steps}
echo "Workspace stack setup completed (${items.length} components)."
`;
  }

  // Default: ps1
  const psSteps = items
    .map(
      (item, idx) => `# [${idx + 1}/${items.length}] ${item.name}
Write-Host "[${idx + 1}/${items.length}] Preparing ${item.name}..." -ForegroundColor Cyan
${item.command ? `Invoke-Expression "${item.command.replace(/"/g, '`"')}"` : `Write-Host "Source: ${item.repoOrPath || item.name}"`}`
    )
    .join('\r\n\r\n');

  return `# setup-stack.ps1 - TechAtlas Workspace Launcher
$ErrorActionPreference = "Stop"
Write-Host "Launching ${stack.name} (${stack.version})..." -ForegroundColor Magenta

${psSteps}

Write-Host "Stack setup completed." -ForegroundColor Green
`;
}

export async function buildStackZipBlob(stack: TechStack, items: AtlasItem[]): Promise<Blob> {
  const zip = new JSZip();
  const folderName = sanitizeFileName(`${stack.name}-${stack.version}`);
  const root = zip.folder(folderName) || zip;

  root.file('README.md', buildStackExport(stack, items, 'readme'));
  root.file('blueprint.json', buildStackExport(stack, items, 'blueprint'));
  root.file('.env.example', buildStackExport(stack, items, 'env'));
  root.file('setup-stack.ps1', buildStackExport(stack, items, 'ps1'));
  root.file('setup-stack.sh', buildStackExport(stack, items, 'sh'));
  root.file('atlas-showcase.html', buildStackExport(stack, items, 'html'));

  return zip.generateAsync({ type: 'blob' });
}
