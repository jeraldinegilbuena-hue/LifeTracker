import React from 'react';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  PieChart, 
  Pie, 
  Cell,
  AreaChart,
  Area
} from 'recharts';
import { 
  AlertTriangle, 
  CheckCircle, 
  TrendingDown, 
  TrendingUp, 
  Award, 
  Calendar, 
  Layers, 
  ShieldAlert, 
  Lightbulb, 
  DollarSign
} from 'lucide-react';
import { Expense, MonthlyBudget } from '../types';

interface BudgetDashboardProps {
  expenses: Expense[];
  budgets: MonthlyBudget[];
}

export default function BudgetDashboard({ expenses, budgets }: BudgetDashboardProps) {
  
  // Group categories label mappings
  const categoryLabelMap: Record<string, string> = {
    food: 'Food & Groceries',
    rent: 'Rent & Housing',
    utilities: 'Utilities & Bills',
    entertainment: 'Entertainment',
    transport: 'Transportation',
    shopping: 'Shopping',
    health: 'Medical & Health',
    other: 'Other/Misc',
  };

  // Group expenses by category
  const categoryTotals = expenses.reduce((acc, exp) => {
    acc[exp.category] = (acc[exp.category] || 0) + exp.amount;
    return acc;
  }, {} as Record<string, number>);

  // Compute stats
  const totalBudgetLimit = budgets.reduce((sum, b) => sum + b.limit, 0);
  const totalSpent = expenses.reduce((sum, exp) => sum + exp.amount, 0);
  const remainingBudget = Math.max(0, totalBudgetLimit - totalSpent);
  const percentSpent = totalBudgetLimit > 0 ? (totalSpent / totalBudgetLimit) * 100 : 0;

  // Find over-budget categories
  const overBudgetCategories = budgets.filter(b => {
    const spent = categoryTotals[b.category] || 0;
    return spent > b.limit;
  });

  // Prepare data for BarChart (Category Budget vs Actual Spent)
  const barChartData = budgets.map(b => {
    const spent = categoryTotals[b.category] || 0;
    return {
      name: categoryLabelMap[b.category] || b.category,
      Spent: parseFloat(spent.toFixed(2)),
      Limit: parseFloat(b.limit.toFixed(2)),
    };
  });

  // Prepare data for PieChart (Spent Breakdown by Category)
  const pieColors = [
    '#0f172a', // Slate 900
    '#1e293b', // Slate 800
    '#334155', // Slate 700
    '#475569', // Slate 600
    '#64748b', // Slate 500
    '#94a3b8', // Slate 400
    '#cbd5e1', // Slate 300
    '#e2e8f0', // Slate 200
  ];

  const pieChartData = Object.keys(categoryLabelMap)
    .map((key, index) => {
      const spent = categoryTotals[key] || 0;
      return {
        name: categoryLabelMap[key],
        value: parseFloat(spent.toFixed(2)),
        color: pieColors[index % pieColors.length]
      };
    })
    .filter(item => item.value > 0);

  // Prepare data for Trend Chart (Daily Cumulative Expenses)
  // Get all expenses from the current month (or past 30 days) sorted by date
  const sortedExpenses = [...expenses].sort((a, b) => a.date.localeCompare(b.date));
  
  // Aggregate spending by day
  const dailySpending: Record<string, number> = {};
  sortedExpenses.forEach(exp => {
    dailySpending[exp.date] = (dailySpending[exp.date] || 0) + exp.amount;
  });

  // Build cumulative spending array
  let runningTotal = 0;
  const trendChartData = Object.keys(dailySpending)
    .sort()
    .map(dateStr => {
      runningTotal += dailySpending[dateStr];
      
      // Shorten date label to MM-DD
      const parts = dateStr.split('-');
      const shortLabel = parts.length >= 3 ? `${parts[1]}-${parts[2]}` : dateStr;

      return {
        date: shortLabel,
        Spent: parseFloat(runningTotal.toFixed(2)),
      };
    });

  // Generate dynamic spending advice/insights
  const getBudgetInsights = () => {
    const insights: { type: 'success' | 'warning' | 'info'; title: string; text: string }[] = [];

    if (overBudgetCategories.length > 0) {
      const catNames = overBudgetCategories.map(c => categoryLabelMap[c.category] || c.category).join(', ');
      insights.push({
        type: 'warning',
        title: 'Budget Limit Exceeded',
        text: `You have spent more than your allocated limit in: ${catNames}. Try postponing non-essential purchases in these areas.`
      });
    } else if (percentSpent > 90) {
      insights.push({
        type: 'warning',
        title: 'Nearing Overall Monthly Budget Cap',
        text: `You have consumed ${percentSpent.toFixed(0)}% of your total combined budget limit. Watch your spending closely over the next few days.`
      });
    } else {
      insights.push({
        type: 'success',
        title: 'Excellent Budget Stewardship',
        text: 'All category outflows are currently resting safely below your targets. You are managing your finances perfectly!'
      });
    }

    // Specific category alerts
    const foodSpent = categoryTotals['food'] || 0;
    const foodLimit = budgets.find(b => b.category === 'food')?.limit || 0;
    if (foodLimit > 0 && foodSpent > foodLimit * 0.85 && foodSpent <= foodLimit) {
      insights.push({
        type: 'info',
        title: 'Food Budget Warning',
        text: 'Your food spending has reached 85% of your target limit. Cooking at home and meal-prepping can help stretch your remainder!'
      });
    }

    const entertainmentSpent = categoryTotals['entertainment'] || 0;
    const entertainmentLimit = budgets.find(b => b.category === 'entertainment')?.limit || 0;
    if (entertainmentLimit > 0 && entertainmentSpent > entertainmentLimit * 0.9) {
      insights.push({
        type: 'info',
        title: 'Entertainment Notice',
        text: 'You have consumed almost your entire entertainment allocation. Try looking for free museum admission, local parks, or outdoor hikes!'
      });
    }

    return insights;
  };

  const insightsList = getBudgetInsights();

  // Custom tooltip for Area/Line charts
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-955 text-white p-3.5 rounded-xl border border-slate-800 text-xs shadow-lg space-y-1">
          <p className="font-bold">{label}</p>
          <p className="text-slate-300 font-mono font-bold">Cumulative: ${payload[0].value.toFixed(2)}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6" id="dashboard-container">
      
      {/* High Level Stats Bento Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" id="dashboard-bento">
        {/* Total Budget Card */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/50 shadow-sm hover:shadow-md transition-all duration-300 space-y-2">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Total Monthly Budget</span>
          <span className="text-xl font-extrabold text-slate-900 font-mono">${totalBudgetLimit.toFixed(2)}</span>
          <div className="text-[11px] text-slate-500 font-medium">Combined allowances</div>
        </div>

        {/* Total Outflows Card */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/50 shadow-sm hover:shadow-md transition-all duration-300 space-y-2">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Total Spent Outflow</span>
          <span className="text-xl font-extrabold text-slate-900 font-mono">${totalSpent.toFixed(2)}</span>
          <div className="text-[11px] text-slate-550 font-medium flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-slate-900" />
            <span>{percentSpent.toFixed(0)}% consumed</span>
          </div>
        </div>

        {/* Remaining Budget Card */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/50 shadow-sm hover:shadow-md transition-all duration-300 space-y-2">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Remaining Balance</span>
          <span className="text-xl font-extrabold text-slate-900 font-mono">
            ${remainingBudget.toFixed(2)}
          </span>
          <div className="text-[11px] text-slate-500 font-medium">Safe buffer remaining</div>
        </div>

        {/* Alerts / Targets exceeded Card */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/50 shadow-sm hover:shadow-md transition-all duration-300 space-y-2">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Over-Budget Warnings</span>
          <span className={`text-xl font-extrabold font-mono ${overBudgetCategories.length > 0 ? 'text-slate-900' : 'text-slate-500'}`}>
            {overBudgetCategories.length}
          </span>
          <div className="text-[11px] text-slate-500 font-medium flex items-center gap-1.5">
            {overBudgetCategories.length > 0 ? (
              <>
                <AlertTriangle size={11} className="text-slate-900" />
                <span>Action requested</span>
              </>
            ) : (
              <>
                <CheckCircle size={11} className="text-slate-900" />
                <span>All targets healthy!</span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Graphical Layout Row 1: Category allowances vs spend & Pie Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="dashboard-visuals-row1">
        {/* Allowance vs Actual Bar Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200/50 shadow-sm flex flex-col justify-between min-h-[350px] hover:shadow-md transition duration-300">
          <div>
            <h3 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">Limits vs. Actual Spending</h3>
            <p className="text-xs text-slate-400 font-medium">Compare your target limits with actual outlays per category</p>
          </div>
          <div className="h-64 mt-4 text-[10px] font-bold">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={barChartData}
                margin={{ top: 10, right: 10, left: -25, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" tickLine={false} axisLine={false} stroke="#94a3b8" />
                <YAxis tickLine={false} axisLine={false} stroke="#94a3b8" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', border: 'none', borderRadius: '12px', color: '#fff', fontSize: '11px', fontFamily: 'monospace' }} 
                  itemStyle={{ color: '#fff' }}
                />
                <Legend iconType="circle" wrapperStyle={{ paddingTop: '10px', fontSize: '11px' }} />
                <Bar dataKey="Limit" fill="#cbd5e1" radius={[4, 4, 0, 0]} name="Allocated Target" />
                <Bar dataKey="Spent" fill="#0f172a" radius={[4, 4, 0, 0]} name="Actual Spend" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie breakdown */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/50 shadow-sm flex flex-col justify-between min-h-[350px] hover:shadow-md transition duration-300">
          <div>
            <h3 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">Category Breakdown</h3>
            <p className="text-xs text-slate-400 font-medium">Visualizing total expense allocations share</p>
          </div>
          
          {pieChartData.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-4">
              <Layers size={28} className="text-slate-300 mb-2" />
              <p className="text-xs font-bold text-slate-500">No data to display</p>
              <p className="text-[10px] text-slate-400 mt-1 max-w-[160px]">Record custom purchases or expenses to fill the visual breakdown!</p>
            </div>
          ) : (
            <div className="flex-1 flex flex-col justify-center items-center">
              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieChartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={65}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {pieChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip 
                      formatter={(value) => [`$${value}`, 'Amount']}
                      contentStyle={{ backgroundColor: '#0f172a', border: 'none', borderRadius: '12px', color: '#fff', fontSize: '11px', fontFamily: 'monospace' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* Legends list */}
              <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 w-full text-[10px] font-bold text-slate-500 px-2 mt-2">
                {pieChartData.map((item, i) => (
                  <div key={i} className="flex items-center gap-1.5 truncate">
                    <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: item.color }} />
                    <span className="truncate">{item.name}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Graphical Layout Row 2: Monthly trend and Insights list */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="dashboard-visuals-row2">
        {/* Cumulative Trend Area Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200/50 shadow-sm flex flex-col justify-between min-h-[300px] hover:shadow-md transition duration-300">
          <div>
            <h3 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">Monthly Spending Trajectory</h3>
            <p className="text-xs text-slate-400 font-medium">Observe spending acceleration and day-by-day velocity</p>
          </div>

          {trendChartData.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-4">
              <Calendar size={28} className="text-slate-300 mb-2" />
              <p className="text-xs font-bold text-slate-500">Timeline begins soon</p>
              <p className="text-[10px] text-slate-400 mt-1 max-w-xs">Log multiple days of expenses to populate the trajectory line!</p>
            </div>
          ) : (
            <div className="h-56 mt-4 text-[10px] font-bold">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={trendChartData}
                  margin={{ top: 10, right: 10, left: -25, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="colorSpent" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0f172a" stopOpacity={0.12}/>
                      <stop offset="95%" stopColor="#0f172a" stopOpacity={0.0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="date" tickLine={false} axisLine={false} stroke="#94a3b8" />
                  <YAxis tickLine={false} axisLine={false} stroke="#94a3b8" />
                  <Tooltip content={<CustomTooltip />} />
                  <Area type="monotone" dataKey="Spent" stroke="#0f172a" strokeWidth={2} fillOpacity={1} fill="url(#colorSpent)" name="Cumulative spending" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Dashboard Dynamic AI/Heuristic Insights Column */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/50 shadow-sm flex flex-col justify-between min-h-[300px] hover:shadow-md transition duration-300">
          <div>
            <h3 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
              <Lightbulb size={15} className="text-slate-800" />
              <span>Budget Advisory Insights</span>
            </h3>
            <p className="text-xs text-slate-400 font-medium">Automated analysis of your spending habits</p>
          </div>

          <div className="flex-1 mt-4 space-y-3 overflow-y-auto max-h-[220px] pr-1">
            {insightsList.map((ins, idx) => {
              const theme = 
                ins.type === 'warning' 
                  ? { bg: 'bg-white border-slate-350', text: 'text-slate-900', iconColor: 'text-slate-900', icon: <ShieldAlert size={14} /> }
                  : ins.type === 'info'
                    ? { bg: 'bg-slate-50 border-slate-200', text: 'text-slate-800', iconColor: 'text-slate-700', icon: <AlertTriangle size={14} /> }
                    : { bg: 'bg-white border-slate-200/80 shadow-xs', text: 'text-slate-900', iconColor: 'text-slate-900', icon: <Award size={14} /> };

              return (
                <div key={idx} className={`p-3.5 rounded-xl border ${theme.bg} ${theme.text} space-y-1`}>
                  <div className="flex items-center gap-1.5 font-extrabold text-[11px] uppercase tracking-wider">
                    <span className={theme.iconColor}>{theme.icon}</span>
                    <span>{ins.title}</span>
                  </div>
                  <p className="text-[11px] leading-relaxed opacity-95">{ins.text}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
