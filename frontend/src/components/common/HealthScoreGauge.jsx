import { HEALTH_STATUS } from '../../utils/status';

/**
 * Circular gauge for a 0-100 Pond Health Score.
 * Prototype scoring model - see backend/services/healthScoreService.js
 */
export default function HealthScoreGauge({ score, status, size = 148 }) {
  const cfg = HEALTH_STATUS[status] || HEALTH_STATUS.AT_RISK;
  const radius = (size - 16) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  const strokeColor =
    status === 'HEALTHY' ? '#14746A' : status === 'AT_RISK' ? '#D9A441' : '#B23A2E';

  return (
    <div className="flex flex-col items-center">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle cx={size / 2} cy={size / 2} r={radius} stroke="#E5EDE9" strokeWidth={12} fill="none" />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={strokeColor}
            strokeWidth={12}
            fill="none"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{ transition: 'stroke-dashoffset 0.6s ease' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-display text-4xl font-bold text-ink data-mono">{score}</span>
          <span className="text-xs text-ink-faint">/ 100</span>
        </div>
      </div>
      <span className={`mt-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${cfg.bg} ${cfg.text}`}>
        <span className={`h-1.5 w-1.5 rounded-full ${cfg.dot}`} />
        {cfg.label.toUpperCase()}
      </span>
    </div>
  );
}
