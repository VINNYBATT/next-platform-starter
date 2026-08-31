import { Badge } from './Badge';
import type { ConfidenceLevel } from '@/engines/confidence';
import type { DataQuality } from '@/types/domain';

export function ConfidenceBadge({ level }: { level: ConfidenceLevel }) {
  const tone = level === 'HIGH' ? 'edge' : level === 'MEDIUM' ? 'accent' : 'neutral';
  return <Badge tone={tone}>Confidence: {level}</Badge>;
}

export function DataQualityBadge({ quality }: { quality: DataQuality }) {
  const tone = quality === 'HIGH' ? 'edge' : quality === 'MODERATE' ? 'accent' : quality === 'LOW' ? 'caution' : 'danger';
  return <Badge tone={tone}>Data quality: {quality}</Badge>;
}

export function DemoDataBadge() {
  return (
    <Badge tone="caution" title="This value is generated from labeled synthetic development data, not a live or licensed feed.">
      DEMO DATA
    </Badge>
  );
}

export function NotConfiguredBadge({ label = 'DATA SOURCE NOT CONFIGURED' }: { label?: string }) {
  return <Badge tone="neutral">{label}</Badge>;
}

export function NoEdgeBadge() {
  return <Badge tone="neutral">NO EDGE DETECTED</Badge>;
}

export function EdgeBadge() {
  return <Badge tone="edge">EDGE DETECTED</Badge>;
}
