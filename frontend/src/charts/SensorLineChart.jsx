import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function SensorLineChart({ data, dataKey, color = '#14746A', unit = '', height = 220, xKey = 'label' }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#E5EDE9" vertical={false} />
        <XAxis dataKey={xKey} tick={{ fontSize: 11, fill: '#7C8F89' }} axisLine={{ stroke: '#DDE5E1' }} tickLine={false} />
        <YAxis tick={{ fontSize: 11, fill: '#7C8F89' }} axisLine={false} tickLine={false} width={40} />
        <Tooltip
          contentStyle={{ borderRadius: 12, borderColor: '#DDE5E1', fontSize: 12 }}
          formatter={(value) => [`${value} ${unit}`, '']}
          labelStyle={{ fontWeight: 600, color: '#0F231D' }}
        />
        <Line type="monotone" dataKey={dataKey} stroke={color} strokeWidth={2.25} dot={false} activeDot={{ r: 4 }} />
      </LineChart>
    </ResponsiveContainer>
  );
}
