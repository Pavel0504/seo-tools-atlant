import { IssueSeverity, SEVERITY_COLORS } from '../../types';

interface BadgeProps {
  severity: IssueSeverity;
  label?: string;
  className?: string;
}

export default function Badge({ severity, label, className = '' }: BadgeProps) {
  const colors = SEVERITY_COLORS[severity];

  return (
    <span
      className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${colors.bg} ${colors.text} ${className}`}
    >
      {label || severity.charAt(0).toUpperCase() + severity.slice(1)}
    </span>
  );
}
