import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { IssuesTrendData } from '../../services/dashboardService';

interface HealthScoreTrendChartProps {
  data: IssuesTrendData[];
}

export default function HealthScoreTrendChart({ data }: HealthScoreTrendChartProps) {
  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-80 bg-slate-50 rounded-lg">
        <p className="text-slate-500">No trend data available</p>
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={320}>
      <AreaChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
        <defs>
          <linearGradient id="healthScoreGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
        <XAxis
          dataKey="date"
          stroke="#64748b"
          style={{ fontSize: '12px' }}
        />
        <YAxis
          stroke="#64748b"
          style={{ fontSize: '12px' }}
          domain={[0, 100]}
          ticks={[0, 20, 40, 60, 80, 100]}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: '#ffffff',
            border: '1px solid #e2e8f0',
            borderRadius: '8px',
            padding: '12px',
          }}
          labelStyle={{
            fontWeight: 600,
            color: '#1e293b',
            marginBottom: '8px',
          }}
          formatter={(value: number | undefined) => [`${value || 0}`, 'Health Score']}
        />
        <Area
          type="monotone"
          dataKey="healthScore"
          stroke="#10b981"
          strokeWidth={2}
          fill="url(#healthScoreGradient)"
          name="Health Score"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
