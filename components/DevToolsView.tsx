'use client';

import DevToolsHub from '@/components/devtools/DevToolsHub';
import DevToolRenderer from '@/components/devtools/DevToolRenderer';
import { getToolBySlug } from '@/lib/devtools/registry';
import type { DevToolId } from '@/lib/devtools/types';

interface DevToolsViewProps {
  activeTool: DevToolId | null;
  onSelectTool: (toolId: DevToolId | null) => void;
  favoriteToolIds: string[];
  recentToolIds: string[];
  usedToolIdsToday: string[];
  toolUsageCounts?: Record<string, number>;
  onToggleFavoriteTool: (toolId: string) => void;
  onToolUsed: (toolId: string, label: string) => void;
  onToast: (msg: string) => void;
}

export default function DevToolsView({
  activeTool,
  onSelectTool,
  favoriteToolIds,
  recentToolIds,
  usedToolIdsToday,
  toolUsageCounts,
  onToggleFavoriteTool,
  onToolUsed,
  onToast,
}: DevToolsViewProps) {
  const toolMeta = activeTool ? getToolBySlug(activeTool) : undefined;

  if (!toolMeta) {
    return (
      <DevToolsHub
        favoriteToolIds={favoriteToolIds}
        recentToolIds={recentToolIds}
        usedToolIdsToday={usedToolIdsToday}
        toolUsageCounts={toolUsageCounts}
        onToggleFavorite={onToggleFavoriteTool}
        onOpenTool={(id) => onSelectTool(id)}
      />
    );
  }

  return (
    <DevToolRenderer
      tool={toolMeta}
      isFavorite={favoriteToolIds.includes(toolMeta.id)}
      onToggleFavorite={onToggleFavoriteTool}
      onBackToHub={() => onSelectTool(null)}
      onJumpToTool={(id) => onSelectTool(id)}
      standaloneHref={`/devtools/${toolMeta.slug}`}
      onToolUsed={onToolUsed}
      onToast={onToast}
    />
  );
}
