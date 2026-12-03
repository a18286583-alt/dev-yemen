import type { AtlasItem } from './types';

export interface ParsedManifestCandidate {
  name: string;
  version: string;
  category: AtlasItem['category'];
  installType: AtlasItem['installType'];
  platform: string;
  command: string;
  notes: string;
  tags: string[];
}

export function parsePackageManifestText(rawText: string, fileName = ''): ParsedManifestCandidate[] {
  const trimmed = rawText.trim();
  if (!trimmed) return [];

  if (trimmed.startsWith('{') || fileName.toLowerCase().endsWith('.json')) {
    try {
      const json = JSON.parse(trimmed) as Record<string, unknown>;

      if (Array.isArray(json.Sources)) {
        const results: ParsedManifestCandidate[] = [];
        for (const source of json.Sources) {
          const packages = (
            source as { Packages?: Array<{ PackageIdentifier?: string; Version?: string }> }
          )?.Packages;
          if (!Array.isArray(packages)) continue;
          for (const pkg of packages) {
            if (!pkg.PackageIdentifier) continue;
            results.push({
              name: pkg.PackageIdentifier,
              version: pkg.Version || 'latest',
              category: 'program',
              installType: 'cli-tool',
              platform: 'Windows / Winget',
              command: `winget install --id ${pkg.PackageIdentifier} -e`,
              notes: 'أداة مستوردة من قائمة Winget.',
              tags: ['Winget', 'Windows'],
            });
          }
        }
        if (results.length > 0) return results;
      }

      const deps = {
        ...((json.dependencies as Record<string, string>) || {}),
        ...((json.devDependencies as Record<string, string>) || {}),
      };
      const entries = Object.entries(deps);
      if (entries.length > 0) {
        return entries.map(([pkgName, pkgVersion]) => ({
          name: pkgName,
          version: String(pkgVersion || '').replace(/^[\^~]/, ''),
          category: 'project',
          installType: 'source',
          platform: 'Node.js / npm',
          command: `npm install ${pkgName}@${String(pkgVersion || 'latest').replace(/^[\^~]/, '')}`,
          notes: `مكتبة مستوردة من package.json${json.name ? ` (${String(json.name)})` : ''}.`,
          tags: ['npm', 'Node.js'],
        }));
      }
    } catch {
      // Fallback to line-based parsing
    }
  }

  const lines = trimmed
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('#') && !line.startsWith('-'));

  return lines.map((line) => {
    const match = line.match(/^([A-Za-z0-9._-]+)\s*(?:==|>=|<=|~=|!=)?\s*([^\s;#]+)?/);
    const pkgName = match?.[1] || line;
    const pkgVersion = match?.[2] || 'latest';
    return {
      name: pkgName,
      version: pkgVersion,
      category: 'program',
      installType: 'cli-tool',
      platform: 'Python / pip',
      command: `pip install ${line}`,
      notes: 'حزمة مستوردة تلقائياً من requirements.txt.',
      tags: ['Python', 'pip'],
    };
  });
}
