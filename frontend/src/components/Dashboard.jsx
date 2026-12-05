import React from "react";
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  Wallet,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  AlertCircle,
  CheckCircle2,
  Trophy,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { useFinance } from "../context/FinanceContext";
import {
  formatCurrency,
  getMonthName,
  formatShortDate,
} from "../utils/formatters";
import "./Dashboard.css";

function KPICard({ label, value, subtext, icon: Icon, color, trend }) {
  return (
    <div className="kpi-card glass-panel">
      <div className="kpi-header">
        <span className="kpi-label">{label}</span>
        <div className="kpi-icon" style={{ background: color + "20", color }}>
          <Icon size={18} />
        </div>
      </div>
      <div className="kpi-value mono">{value}</div>
      {subtext && (
        <div className={`kpi-sub ${trend}`}>
          {trend === "up" && <TrendingUp size={12} />}
          {trend === "down" && <TrendingDown size={12} />}
          <span>{subtext}</span>
        </div>
      )}
    </div>
  );
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="chart-tooltip">
      <div className="tooltip-label">{label}</div>
      {payload.map((p) => (
        <div key={p.dataKey} className="tooltip-row">
          <span className="tooltip-dot" style={{ background: p.color }} />
          <span className="tooltip-name">{p.name}</span>
          <span className="tooltip-val mono">{formatCurrency(p.value)}</span>
        </div>
      ))}
    </div>
  );
};

export default function Dashboard() {
  const {
    selectedMonth,
    selectedYear,
    setMonth,
    getMonthSummary,
    getLast6MonthsData,
    getCategoryBreakdown,
    transactions,
    getBudgetStatus,
    goals,
  } = useFinance();

  const { income, expenses, net } = getMonthSummary(
    selectedMonth,
    selectedYear,
  );
  const trend6 = getLast6MonthsData();
  const categoryData = getCategoryBreakdown(selectedMonth, selectedYear);
  const recentTxns = transactions.slice(0, 5);

  const prevMonth = () => {
    if (selectedMonth === 0) setMonth(11, selectedYear - 1);
    else setMonth(selectedMonth - 1, selectedYear);
  };

  const nextMonth = () => {
    if (selectedMonth === 11) setMonth(0, selectedYear + 1);
    else setMonth(selectedMonth + 1, selectedYear);
  };

  const savingsRate =
    income > 0 ? parseFloat(((net / income) * 100).toFixed(1)) : 0;

  // Smart Health Score Calculation
  const healthScore = (() => {
    // 1. Savings rate (40 points)
    let savingsScore = 0;
    if (savingsRate >= 20) savingsScore = 40;
    else if (savingsRate > 0) savingsScore = (savingsRate / 20) * 40;

    // 2. Budget adherence (40 points)
    const budgetStatus = getBudgetStatus(selectedMonth, selectedYear);
    const overBudgets = budgetStatus.filter((b) => b.spent > b.limit).length;
    let budgetScore = 40;
    if (budgetStatus.length > 0) {
      budgetScore = Math.max(0, 40 - overBudgets * 15);
    }

    // 3. Goal progress (20 points)
    let goalScore = 10; // Default baseline if no goals
    if (goals && goals.length > 0) {
      const avgGoalCompletion =
        goals.reduce(
          (s, g) => s + (g.target > 0 ? Math.min(1, (g.saved || 0) / g.target) : 0),
          0
        ) / goals.length;
      goalScore = avgGoalCompletion * 20;
    }

    return Math.min(100, Math.round(savingsScore + budgetScore + goalScore));
  })();

  const healthLevel =
    healthScore >= 80
      ? "Excellent"
      : healthScore >= 50
        ? "Good"
        : "Needs Attention";
  const healthColor =
    healthScore >= 80
      ? "var(--green)"
      : healthScore >= 50
        ? "var(--amber)"
        : "var(--red)";

  // Smart insights generator
  const insights = (() => {
    const list = [];
    const budgetStatus = getBudgetStatus(selectedMonth, selectedYear);
    const overBudgets = budgetStatus.filter((b) => b.spent > b.limit);

    if (net < 0) {
      list.push({
        type: "danger",
        text: "Cash flow is negative this month. Reduce non-essential shopping.",
      });
    }
    if (overBudgets.length > 0) {
      list.push({
        type: "warning",
        text: `Over budget in ${overBudgets.length} categories (${overBudgets
          .map((o) => o.category)
          .slice(0, 2)
          .join(", ")}).`,
      });
    } else if (budgetStatus.length > 0) {
      list.push({
        type: "success",
        text: "All category spending is within your budget limits. Outstanding!",
      });
    }
    if (savingsRate >= 20) {
      list.push({
        type: "success",
        text: "Your savings rate is above the 20% gold standard. Keep it up!",
      });
    } else if (savingsRate > 0) {
      list.push({
        type: "info",
        text: "Try cutting entertainment or subscription costs to lift savings rate to 20%.",
      });
    }
    if (!goals || goals.length === 0) {
      list.push({
        type: "info",
        text: "Set a savings goal to keep your long-term ambitions on track.",
      });
    }
    return list.slice(0, 2);
  })();

  const ringRadius = 40;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset =
    ringCircumference - (healthScore / 100) * ringCircumference;

  return (
    <div className="dashboard">
      {/* Month Selector */}
      <div className="month-nav">
        <button className="icon-btn" onClick={prevMonth}>
          <ChevronLeft size={16} />
        </button>
        <span className="month-label">
          {getMonthName(selectedMonth, selectedYear)}
        </span>
        <button className="icon-btn" onClick={nextMonth}>
          <ChevronRight size={16} />
        </button>
      </div>

      {/* KPI Row */}
      <div className="kpi-row">
        <KPICard
          label="Total Income"
          value={formatCurrency(income)}
          subtext={`${savingsRate}% saved`}
          icon={TrendingUp}
          color="var(--green)"
          trend="up"
        />
        <KPICard
          label="Total Expenses"
          value={formatCurrency(expenses)}
          subtext={`${categoryData.length} categories`}
          icon={TrendingDown}
          color="var(--red)"
          trend="down"
        />
        <KPICard
          label="Net Savings"
          value={formatCurrency(net)}
          subtext={net >= 0 ? "Surplus cash flow" : "Deficit this month"}
          icon={Wallet}
          color={net >= 0 ? "var(--accent-blue)" : "var(--red)"}
          trend={net >= 0 ? "up" : "down"}
        />
        <KPICard
          label="Savings Rate"
          value={`${savingsRate}%`}
          subtext="of total income"
          icon={DollarSign}
          color="var(--purple)"
        />
      </div>

      {/* Health & charts */}
      <div className="dashboard-grid">
        {/* Smart Financial Health Card */}
        <div className="health-card glass-panel">
          <div className="card-header">
            <h3 className="card-title">
              <Sparkles size={16} className="sparkle-icon" /> Smart Insights
            </h3>
          </div>
          <div className="health-card-body">
            <div className="score-container">
              <svg width="100" height="100" className="health-ring">
                <circle
                  className="ring-bg"
                  cx="50"
                  cy="50"
                  r={ringRadius}
                  strokeWidth="8"
                />
                <circle
                  className="ring-fill"
                  cx="50"
                  cy="50"
                  r={ringRadius}
                  strokeWidth="8"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                  style={{ stroke: healthColor }}
                />
              </svg>
              <div className="score-text">
                <span className="score-value">{healthScore}</span>
                <span className="score-max">/100</span>
                <div className="score-level" style={{ color: healthColor }}>
                  {healthLevel}
                </div>
              </div>
            </div>

            <div className="insights-list">
              {insights.length === 0 ? (
                <div className="insight-item info">
                  <CheckCircle2 size={15} />
                  <span>
                    No new insights. Complete a transaction to generate advice!
                  </span>
                </div>
              ) : (
                insights.map((ins, i) => (
                  <div key={i} className={`insight-item ${ins.type}`}>
                    {ins.type === "success" && (
                      <CheckCircle2 size={16} className="green" />
                    )}
                    {ins.type === "warning" && (
                      <AlertCircle size={16} className="amber" />
                    )}
                    {ins.type === "danger" && (
                      <AlertCircle size={16} className="red" />
                    )}
                    {ins.type === "info" && (
                      <Trophy size={16} className="accent" />
                    )}
                    <span>{ins.text}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Trend Chart */}
        <div className="chart-card wide glass-panel">
          <div className="chart-header">
            <h3 className="chart-title">6-Month Trend</h3>
            <div className="chart-legend">
              <span
                className="legend-dot"
                style={{ background: "var(--green)" }}
              />{" "}
              Income
              <span
                className="legend-dot"
                style={{ background: "var(--red)", marginLeft: 12 }}
              />{" "}
              Expenses
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart
              data={trend6}
              margin={{ top: 5, right: 10, left: -20, bottom: 0 }}
            >
              <defs>
                <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="5%"
                    stopColor="var(--green)"
                    stopOpacity={0.12}
                  />
                  <stop offset="95%" stopColor="var(--green)" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="expGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--red)" stopOpacity={0.12} />
                  <stop offset="95%" stopColor="var(--red)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="var(--border-default)"
                vertical={false}
              />
              <XAxis
                dataKey="month"
                tick={{ fill: "var(--text-secondary)", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tickFormatter={(v) => formatCurrency(v, true)}
                tick={{ fill: "var(--text-secondary)", fontSize: 10 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey="income"
                name="Income"
                stroke="var(--green)"
                strokeWidth={2.5}
                fill="url(#incomeGrad)"
              />
              <Area
                type="monotone"
                dataKey="expenses"
                name="Expenses"
                stroke="var(--red)"
                strokeWidth={2.5}
                fill="url(#expGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="dashboard-grid-bottom">
        {/* Spending Pie */}
        <div className="chart-card glass-panel">
          <div className="chart-header">
            <h3 className="chart-title">Spending Split</h3>
          </div>
          {categoryData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  dataKey="amount"
                  nameKey="category"
                  paddingAngle={3}
                >
                  {categoryData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => formatCurrency(v)} />
                <Legend
                  formatter={(v) => (
                    <span
                      style={{ fontSize: 11, color: "var(--text-secondary)" }}
                    >
                      {v}
                    </span>
                  )}
                  iconSize={6}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="empty-chart">No expenses logged this month</div>
          )}
        </div>

        {/* Recent Transactions */}
        <div className="recent-card glass-panel">
          <div className="chart-header">
            <h3 className="chart-title">Recent Transactions</h3>
          </div>
          <div className="recent-list">
            {recentTxns.length === 0 ? (
              <div className="empty-state">No transactions yet. Add one!</div>
            ) : (
              recentTxns.map((t) => (
                <div key={t._id || t.id} className="recent-item">
                  <div className={`txn-dot ${t.type}`} />
                  <div className="txn-info">
                    <span className="txn-desc">{t.description}</span>
                    <span className="txn-cat">{t.category}</span>
                  </div>
                  <div className="txn-date mono">{formatShortDate(t.date)}</div>
                  <div className={`txn-amount mono ${t.type}`}>
                    {t.type === "income" ? "+" : "-"}
                    {formatCurrency(t.amount)}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
