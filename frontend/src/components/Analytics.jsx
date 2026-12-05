import React, { useMemo } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { useFinance } from "../context/FinanceContext";
import { formatCurrency } from "../utils/formatters";
import "./Analytics.css";

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="chart-tooltip">
      <div className="tooltip-label">{label}</div>
      {payload.map((p) => (
        <div key={p.dataKey} className="tooltip-row">
          <span
            className="tooltip-dot"
            style={{ background: p.color || p.fill }}
          />
          <span className="tooltip-name">{p.name}</span>
          <span className="tooltip-val mono">
            {typeof p.value === "number" ? formatCurrency(p.value) : p.value}
          </span>
        </div>
      ))}
    </div>
  );
};

export default function Analytics() {
  const {
    transactions,
    selectedMonth,
    selectedYear,
    getLast6MonthsData,
    getCategoryBreakdown,
    CATEGORY_COLORS,
  } = useFinance();

  const trend = getLast6MonthsData();
  const categoryData = getCategoryBreakdown(selectedMonth, selectedYear);

  // Savings rate trend
  const savingsRateTrend = trend.map((m) => ({
    month: m.month,
    rate: m.income > 0 ? parseFloat(((m.net / m.income) * 100).toFixed(1)) : 0,
  }));

  // All-time category breakdown
  const allTimeCats = useMemo(() => {
    const map = {};
    transactions
      .filter((t) => t.type === "expense")
      .forEach((t) => {
        map[t.category] = (map[t.category] || 0) + t.amount;
      });
    return Object.entries(map)
      .map(([category, amount]) => ({
        category,
        amount,
        color: CATEGORY_COLORS[category] || "#9CA3AF",
      }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 8);
  }, [transactions, CATEGORY_COLORS]);

  const topMonthIncome = [...trend].sort((a, b) => b.income - a.income)[0];
  const topMonthExpense = [...trend].sort((a, b) => b.expenses - a.expenses)[0];
  const avgSavings = trend.length
    ? trend.reduce((s, m) => s + m.net, 0) / trend.length
    : 0;
  const avgSavingsRate = trend.length
    ? savingsRateTrend.reduce((s, m) => s + m.rate, 0) / trend.length
    : 0;

  return (
    <div className="analytics-page">
      <div className="page-header">
        <div>
          <h2 className="page-title">Analytics</h2>
          <p className="page-sub">6-month financial overview</p>
        </div>
      </div>

      {/* Insight Cards */}
      <div className="insight-row">
        <div className="insight-card">
          <span className="insight-label">Avg Monthly Savings</span>
          <span
            className={`insight-val mono ${avgSavings >= 0 ? "green" : "red"}`}
          >
            {formatCurrency(avgSavings)}
          </span>
        </div>
        <div className="insight-card">
          <span className="insight-label">Avg Savings Rate</span>
          <span
            className={`insight-val mono ${avgSavingsRate >= 20 ? "green" : avgSavingsRate >= 0 ? "amber" : "red"}`}
          >
            {avgSavingsRate.toFixed(1)}%
          </span>
        </div>
        <div className="insight-card">
          <span className="insight-label">Best Income Month</span>
          <span className="insight-val mono">{topMonthIncome?.month}</span>
          <span className="insight-sub">
            {topMonthIncome ? formatCurrency(topMonthIncome.income) : "—"}
          </span>
        </div>
        <div className="insight-card">
          <span className="insight-label">Highest Expense Month</span>
          <span className="insight-val mono red">{topMonthExpense?.month}</span>
          <span className="insight-sub">
            {topMonthExpense ? formatCurrency(topMonthExpense.expenses) : "—"}
          </span>
        </div>
      </div>

      {/* Bar Chart: Income vs Expenses */}
      <div className="analytics-chart-card">
        <div className="chart-header">
          <h3 className="chart-title">Income vs Expenses — 6 Months</h3>
        </div>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart
            data={trend}
            margin={{ top: 5, right: 10, left: 0, bottom: 0 }}
            barSize={24}
            barGap={4}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="var(--border-default)"
              vertical={false}
            />
            <XAxis
              dataKey="month"
              tick={{ fill: "var(--text-muted)", fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tickFormatter={(v) => formatCurrency(v, true)}
              tick={{ fill: "var(--text-muted)", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend
              formatter={(v) => (
                <span style={{ fontSize: 12, color: "var(--text-secondary)" }}>
                  {v}
                </span>
              )}
            />
            <Bar
              dataKey="income"
              name="Income"
              fill="var(--green)"
              radius={[3, 3, 0, 0]}
            />
            <Bar
              dataKey="expenses"
              name="Expenses"
              fill="var(--red)"
              radius={[3, 3, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Savings Rate Line */}
      <div className="analytics-chart-card">
        <div className="chart-header">
          <h3 className="chart-title">Savings Rate Trend (%)</h3>
          <span className="chart-sub">
            Percentage of income saved each month
          </span>
        </div>
        <ResponsiveContainer width="100%" height={200}>
          <LineChart
            data={savingsRateTrend}
            margin={{ top: 5, right: 10, left: 0, bottom: 0 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="var(--border-default)"
            />
            <XAxis
              dataKey="month"
              tick={{ fill: "var(--text-muted)", fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              unit="%"
              tick={{ fill: "var(--text-muted)", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip formatter={(v) => [`${v}%`, "Savings Rate"]} />
            <Line
              type="monotone"
              dataKey="rate"
              name="Savings Rate"
              stroke="var(--accent-blue)"
              strokeWidth={2.5}
              dot={{ r: 4, fill: "var(--accent-blue)" }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Charts bottom row */}
      <div className="analytics-bottom">
        {/* Pie: category breakdown */}
        <div className="analytics-chart-card">
          <div className="chart-header">
            <h3 className="chart-title">This Month — Category Split</h3>
          </div>
          {categoryData.length > 0 ? (
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                  dataKey="amount"
                  nameKey="category"
                  paddingAngle={2}
                  label={({ category, percent }) =>
                    `${category} ${(percent * 100).toFixed(0)}%`
                  }
                  labelLine={false}
                >
                  {categoryData.map((e, i) => (
                    <Cell key={i} fill={e.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => formatCurrency(v)} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="empty-chart">No expense data for this month</div>
          )}
        </div>

        {/* Top categories bar */}
        <div className="analytics-chart-card">
          <div className="chart-header">
            <h3 className="chart-title">All-Time Top Expense Categories</h3>
          </div>
          <div className="top-cats-list">
            {allTimeCats.map((c, i) => {
              const max = allTimeCats[0]?.amount || 1;
              return (
                <div key={c.category} className="top-cat-row">
                  <div className="tc-rank mono">{i + 1}</div>
                  <div className="tc-label">{c.category}</div>
                  <div className="tc-bar-wrap">
                    <div
                      className="tc-bar"
                      style={{
                        width: `${(c.amount / max) * 100}%`,
                        background: c.color,
                      }}
                    />
                  </div>
                  <div className="tc-amount mono">
                    {formatCurrency(c.amount, true)}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Net cashflow table */}
      <div className="analytics-chart-card">
        <div className="chart-header">
          <h3 className="chart-title">Monthly Summary Table</h3>
        </div>
        <table className="summary-table">
          <thead>
            <tr>
              <th>Month</th>
              <th className="right">Income</th>
              <th className="right">Expenses</th>
              <th className="right">Net</th>
              <th className="right">Savings Rate</th>
            </tr>
          </thead>
          <tbody>
            {trend.map((m, i) => {
              const rate = savingsRateTrend[i]?.rate ?? 0;
              return (
                <tr key={`${m.month}-${m.year}`}>
                  <td>
                    {m.month} {m.year}
                  </td>
                  <td className="right mono green">
                    {formatCurrency(m.income)}
                  </td>
                  <td className="right mono red">
                    {formatCurrency(m.expenses)}
                  </td>
                  <td className={`right mono ${m.net >= 0 ? "green" : "red"}`}>
                    {formatCurrency(m.net)}
                  </td>
                  <td
                    className={`right mono ${rate >= 20 ? "green" : rate >= 0 ? "amber" : "red"}`}
                  >
                    {rate}%
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
