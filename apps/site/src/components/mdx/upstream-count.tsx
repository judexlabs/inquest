import { resolveUpstreamCount } from '@/lib/upstream-markdown';

export interface UpstreamCountProps {
  readonly source: 'inquest-mcp';
  readonly metric: 'rules' | 'seoChecks' | 'geoChecks' | 'mcpTools' | 'errorCodes';
}

export function UpstreamCount({ source, metric }: UpstreamCountProps) {
  const count = resolveUpstreamCount(source, metric);

  return <span className="tabular-nums">{count}</span>;
}
