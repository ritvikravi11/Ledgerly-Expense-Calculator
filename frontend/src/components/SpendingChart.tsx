import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts'
import type { CategoryBreakdown } from '../types'

export interface SpendingChartData extends CategoryBreakdown {
  value: number
  color: string
}

interface SpendingChartProps {
  data: SpendingChartData[]
  total: number | string
  month: string
}

const currencyFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
})

function SpendingChart({ data, total, month }: SpendingChartProps) {
  return (
    <div className="chart-wrap">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="categoryName"
            innerRadius={69}
            outerRadius={94}
            paddingAngle={3}
            stroke="none"
            cornerRadius={5}
          >
            {data.map((item, index) => (
              <Cell key={`${item.categoryId}-${index}`} fill={item.color} />
            ))}
          </Pie>
          <Tooltip
            formatter={(value) => currencyFormatter.format(Number(value) || 0)}
            contentStyle={{
              border: '1px solid #e8ece8',
              borderRadius: 12,
              boxShadow: '0 8px 24px rgba(27, 44, 32, .1)',
            }}
          />
        </PieChart>
      </ResponsiveContainer>
      <div className="chart-center">
        <span>Total spent</span>
        <strong>{currencyFormatter.format(Number(total) || 0)}</strong>
        <small>{month}</small>
      </div>
    </div>
  )
}

export default SpendingChart
