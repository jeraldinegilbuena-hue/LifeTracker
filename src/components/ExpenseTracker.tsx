import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  Trash2, 
  DollarSign, 
  TrendingUp, 
  Calendar, 
  CreditCard, 
  Sliders, 
  Search,
  Settings,
  X,
  PlusCircle,
  HelpCircle,
  ListFilter
} from 'lucide-react';
import { Expense, MonthlyBudget } from '../types';

interface ExpenseTrackerProps {
  expenses: Expense[];
  onUpdateExpenses: (expenses: Expense[]) => void;
  budgets: MonthlyBudget[];
  onUpdateBudgets: (budgets: MonthlyBudget[]) => void;
}

export default function ExpenseTracker({ 
  expenses, 
  onUpdateExpenses, 
  budgets, 
  onUpdateBudgets 
}: ExpenseTrackerProps) {
  // UI and Filtering State
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [paymentFilter, setPaymentFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'date_desc' | 'date_asc' | 'amount_desc' | 'amount_asc'>('date_desc');
  const [showAddForm, setShowAddForm] = useState(false);
  const [showBudgetEditor, setShowBudgetEditor] = useState(false);

  // Form State - Expense
  const [newTitle, setNewTitle] = useState('');
  const [newAmount, setNewAmount] = useState('');
  const [newCategory, setNewCategory] = useState<Expense['category']>('food');
  const [newDate, setNewDate] = useState(new Date().toISOString().split('T')[0]);
  const [newPaymentMethod, setNewPaymentMethod] = useState<Expense['paymentMethod']>('card');
  const [newNotes, setNewNotes] = useState('');

  // Form State - Budget Limits (temporary editing limits state)
  const [tempBudgets, setTempBudgets] = useState<Record<string, string>>(
    budgets.reduce((acc, b) => ({ ...acc, [b.category]: b.limit.toString() }), {})
  );

  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newAmount.trim() || parseFloat(newAmount) <= 0) return;

    const newExpense: Expense = {
      id: 'exp_' + Date.now(),
      title: newTitle,
      amount: parseFloat(newAmount),
      category: newCategory,
      date: newDate,
      paymentMethod: newPaymentMethod,
      notes: newNotes.trim() || undefined,
    };

    onUpdateExpenses([newExpense, ...expenses]);

    // Reset Form
    setNewTitle('');
    setNewAmount('');
    setNewNotes('');
    setShowAddForm(false);
  };

  const handleDeleteExpense = (id: string) => {
    onUpdateExpenses(expenses.filter(exp => exp.id !== id));
  };

  const handleSaveBudgets = (e: React.FormEvent) => {
    e.preventDefault();
    const updatedBudgets = budgets.map(b => ({
      category: b.category,
      limit: Math.max(0, parseFloat(tempBudgets[b.category]) || 0)
    }));
    onUpdateBudgets(updatedBudgets);
    setShowBudgetEditor(false);
  };

  // Filter & Sort Calculations
  const filteredAndSortedExpenses = expenses
    .filter(exp => {
      const matchesSearch = exp.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            (exp.notes && exp.notes.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchesCategory = categoryFilter === 'all' || exp.category === categoryFilter;
      const matchesPayment = paymentFilter === 'all' || exp.paymentMethod === paymentFilter;
      return matchesSearch && matchesCategory && matchesPayment;
    })
    .sort((a, b) => {
      if (sortBy === 'date_desc') return b.date.localeCompare(a.date);
      if (sortBy === 'date_asc') return a.date.localeCompare(b.date);
      if (sortBy === 'amount_desc') return b.amount - a.amount;
      if (sortBy === 'amount_asc') return a.amount - b.amount;
      return 0;
    });

  // Calculate high level stats
  const totalSpent = expenses.reduce((sum, exp) => sum + exp.amount, 0);
  const averageSpent = expenses.length > 0 ? totalSpent / expenses.length : 0;
  
  // Find highest spending category
  const categoryTotals = expenses.reduce((acc, exp) => {
    acc[exp.category] = (acc[exp.category] || 0) + exp.amount;
    return acc;
  }, {} as Record<string, number>);

  let highestCategory = 'N/A';
  let highestAmount = 0;
  Object.entries(categoryTotals).forEach(([cat, val]) => {
    if (val > highestAmount) {
      highestAmount = val;
      highestCategory = cat;
    }
  });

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

  const categoryColorClasses: Record<Expense['category'], string> = {
    food: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    rent: 'bg-blue-100 text-blue-800 border-blue-200',
    utilities: 'bg-amber-100 text-amber-800 border-amber-200',
    entertainment: 'bg-indigo-100 text-indigo-800 border-indigo-200',
    transport: 'bg-purple-100 text-purple-800 border-purple-200',
    shopping: 'bg-pink-100 text-pink-800 border-pink-200',
    health: 'bg-rose-100 text-rose-800 border-rose-200',
    other: 'bg-slate-100 text-slate-800 border-slate-200',
  };

  return (
    <div className="space-y-6" id="expense-tracker-container">
      {/* Mini Dashboard Summary inside Expense View */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4" id="expense-metrics-cards">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/50 shadow-sm hover:shadow-md transition-all duration-300 flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-200/50 flex items-center justify-center text-slate-800 shadow-xs">
            <DollarSign size={16} />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider">Total Outflow</span>
            <span className="text-lg font-extrabold text-slate-900 font-mono">${totalSpent.toFixed(2)}</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/50 shadow-sm hover:shadow-md transition-all duration-300 flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-200/50 flex items-center justify-center text-slate-800 shadow-xs">
            <TrendingUp size={16} />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider">Highest Sector</span>
            <span className="text-xs font-extrabold text-slate-800 uppercase tracking-tight block truncate max-w-[130px]">
              {categoryLabelMap[highestCategory] || highestCategory}
            </span>
            <span className="text-[10px] text-slate-400 font-mono font-bold">${highestAmount.toFixed(2)}</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/50 shadow-sm hover:shadow-md transition-all duration-300 flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-950 flex items-center justify-center text-white shadow-xs">
            <CreditCard size={16} />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider">Average / Spend</span>
            <span className="text-lg font-extrabold text-slate-900 font-mono">${averageSpent.toFixed(2)}</span>
          </div>
        </div>
      </div>

      {/* Control Actions & Filter panel */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/50 shadow-sm space-y-3" id="expense-filters">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Searching */}
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <Search size={14} />
            </div>
            <input 
              type="text"
              placeholder="Search transactions..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-4 focus:ring-slate-500/5 focus:border-slate-350 transition-all duration-200"
              id="input-expense-search"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Category Filter */}
            <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 px-3 py-2 rounded-xl text-xs text-slate-500 font-bold hover:bg-slate-100 transition duration-150">
              <ListFilter size={12} className="text-slate-600" />
              <select 
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="bg-transparent border-none focus:ring-0 p-0 text-xs font-bold text-slate-700 cursor-pointer outline-none"
                id="select-filter-category"
              >
                <option value="all">All Categories</option>
                {Object.keys(categoryLabelMap).map(key => (
                  <option key={key} value={key}>{categoryLabelMap[key]}</option>
                ))}
              </select>
            </div>

            {/* Sort Filter */}
            <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 px-3 py-2 rounded-xl text-xs text-slate-500 font-bold hover:bg-slate-100 transition duration-150">
              <Sliders size={12} className="text-slate-600" />
              <select 
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="bg-transparent border-none focus:ring-0 p-0 text-xs font-bold text-slate-700 cursor-pointer outline-none"
                id="select-sort"
              >
                <option value="date_desc">Newest First</option>
                <option value="date_asc">Oldest First</option>
                <option value="amount_desc">Highest Price</option>
                <option value="amount_asc">Lowest Price</option>
              </select>
            </div>

            <button
              onClick={() => setShowBudgetEditor(true)}
              className="flex items-center gap-1.5 px-3 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl transition shadow-xs"
              id="btn-edit-budgets"
            >
              <Settings size={13} className="text-slate-500" />
              <span>Limits</span>
            </button>

            <button
              onClick={() => setShowAddForm(true)}
              className="flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-black text-white text-xs font-bold rounded-xl border border-slate-950 shadow-xs hover:shadow-md transition duration-200 active:scale-[0.98]"
              id="btn-open-expense-add"
            >
              <Plus size={14} strokeWidth={2.5} />
              <span>Log Spending</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Expense Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="expense-workspace">
        {/* Expenses Table/List */}
        <div className="lg:col-span-2 space-y-3" id="expenses-list-column">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-800">Transaction History</h3>
            <span className="text-xs text-slate-400">Showing {filteredAndSortedExpenses.length} records</span>
          </div>

          <AnimatePresence mode="popLayout">
            {filteredAndSortedExpenses.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="flex flex-col items-center justify-center py-16 px-4 bg-white rounded-2xl border border-dashed border-slate-200 text-center space-y-3"
                id="expenses-empty-state"
              >
                <div className="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center text-slate-400">
                  <DollarSign size={22} />
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-700">No transactions recorded</p>
                  <p className="text-xs text-slate-400 max-w-xs mt-1">
                    Try adjusting your filters, or click the log spending button to register a new transaction.
                  </p>
                </div>
              </motion.div>
            ) : (
              <div className="space-y-2.5" id="expense-item-list">
                {filteredAndSortedExpenses.map(exp => (
                  <motion.div
                    key={exp.id}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="group bg-white p-4.5 rounded-2xl border border-slate-200/60 hover:border-slate-350 shadow-sm hover:shadow-md hover:shadow-slate-100/40 transition-all duration-300 flex items-center justify-between"
                    id={`expense-card-${exp.id}`}
                  >
                    <div className="flex items-start gap-3">
                      {/* Payment Method Avatar */}
                      <div className="mt-0.5 w-8 h-8 rounded-lg bg-slate-50 border border-slate-200/50 flex items-center justify-center text-slate-500 text-[10px] font-bold uppercase shadow-xs">
                        {exp.paymentMethod.substring(0, 2)}
                      </div>

                      <div className="space-y-0.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-extrabold text-slate-900 tracking-tight">{exp.title}</span>
                          <span className="px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider bg-slate-100 text-slate-600 border border-slate-200/30">
                            {categoryLabelMap[exp.category] || exp.category}
                          </span>
                        </div>
                        
                        <div className="flex items-center gap-3 text-[10px] text-slate-400 font-bold">
                          <span className="flex items-center gap-1">
                            <Calendar size={11} className="text-slate-400" />
                            <span>{exp.date}</span>
                          </span>
                          <span className="uppercase">({exp.paymentMethod})</span>
                        </div>

                        {exp.notes && (
                          <p className="text-[11px] text-slate-500 leading-relaxed bg-slate-50 border border-slate-200/50 px-2 py-1 rounded-lg mt-1 inline-block">
                            {exp.notes}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="text-xs font-extrabold text-slate-900 font-mono">
                        -${exp.amount.toFixed(2)}
                      </span>
                      <button
                        onClick={() => handleDeleteExpense(exp.id)}
                        className="opacity-100 md:opacity-0 group-hover:opacity-100 p-1.5 hover:bg-slate-50 hover:text-slate-900 rounded-lg text-slate-400 transition"
                        title="Delete record"
                        id={`btn-expense-delete-${exp.id}`}
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </AnimatePresence>
        </div>

        {/* Sidebar: Quick budget target status list */}
        <div className="space-y-4" id="budget-targets-column">
          <div className="bg-white p-6 rounded-2xl border border-slate-200/50 shadow-sm space-y-4 hover:shadow-md transition duration-300">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">Monthly Targets Status</h3>
              <button 
                onClick={() => {
                  setTempBudgets(budgets.reduce((acc, b) => ({ ...acc, [b.category]: b.limit.toString() }), {}));
                  setShowBudgetEditor(true);
                }}
                className="text-[11px] text-slate-900 font-bold hover:underline underline-offset-2"
              >
                Edit Limits
              </button>
            </div>

            <div className="space-y-4">
              {budgets.map(budget => {
                const spent = categoryTotals[budget.category] || 0;
                const percentage = budget.limit > 0 ? (spent / budget.limit) * 100 : 0;
                const isOver = spent > budget.limit;

                return (
                  <div key={budget.category} className="space-y-1.5">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-bold text-slate-650">{categoryLabelMap[budget.category]}</span>
                      <span className={`font-bold font-mono ${isOver ? 'text-slate-950' : 'text-slate-500'}`}>
                        ${spent.toFixed(0)} <span className="text-[10px] text-slate-400 font-normal">/ ${budget.limit.toFixed(0)}</span>
                      </span>
                    </div>

                    <div className="w-full bg-slate-100 h-1 rounded-full overflow-hidden">
                      <div 
                        className={`h-full transition-all duration-350 ${isOver ? 'bg-slate-950' : percentage > 85 ? 'bg-slate-700' : 'bg-slate-400'}`}
                        style={{ width: `${Math.min(100, percentage)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Add Expense Modal */}
      <AnimatePresence>
        {showAddForm && (
          <div className="fixed inset-0 z-50 overflow-y-auto" id="add-expense-modal">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAddForm(false)}
              className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs"
            />

            <div className="flex min-h-full items-center justify-center p-4">
              <motion.div 
                initial={{ opacity: 0, scale: 0.96, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: 12 }}
                className="relative w-full max-w-md bg-white rounded-2xl shadow-xl border border-slate-200/60 overflow-hidden"
              >
                <div className="px-6 py-4.5 bg-slate-50/80 border-b border-slate-200/50 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-slate-900">
                    <DollarSign size={18} className="text-slate-800" />
                    <h3 className="font-extrabold text-sm tracking-tight">Record New Spend</h3>
                  </div>
                  <button 
                    onClick={() => setShowAddForm(false)}
                    className="p-1 hover:bg-slate-200/60 text-slate-400 hover:text-slate-600 rounded-lg transition"
                  >
                    <X size={18} />
                  </button>
                </div>

                <form onSubmit={handleAddExpense} className="p-6 space-y-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Description / Merchant</label>
                    <input 
                      type="text" 
                      required
                      placeholder="e.g., Target Groceries, Gas station, Internet bill"
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-4 focus:ring-slate-500/5 focus:border-slate-400 transition-all duration-200"
                      id="input-expense-title"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Amount ($)</label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-450">
                          <DollarSign size={13} />
                        </div>
                        <input 
                          type="number" 
                          step="0.01"
                          min="0.01"
                          required
                          placeholder="0.00"
                          value={newAmount}
                          onChange={(e) => setNewAmount(e.target.value)}
                          className="w-full pl-8 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:bg-white focus:ring-4 focus:ring-slate-500/5 focus:border-slate-400 transition-all duration-200"
                          id="input-expense-amount"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Date</label>
                      <input 
                        type="date" 
                        required
                        value={newDate}
                        onChange={(e) => setNewDate(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:bg-white focus:ring-4 focus:ring-slate-500/5 focus:border-slate-400 transition-all duration-200"
                        id="input-expense-date"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Category</label>
                      <select 
                        value={newCategory}
                        onChange={(e) => setNewCategory(e.target.value as Expense['category'])}
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:bg-white focus:ring-4 focus:ring-slate-500/5 focus:border-slate-400 transition-all duration-200 bg-white"
                        id="input-expense-category"
                      >
                        <option value="food">Food & Groceries</option>
                        <option value="rent">Rent & Housing</option>
                        <option value="utilities">Utilities & Bills</option>
                        <option value="entertainment">Entertainment</option>
                        <option value="transport">Transportation</option>
                        <option value="shopping">Shopping</option>
                        <option value="health">Medical & Health</option>
                        <option value="other">Other/Misc</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Payment Method</label>
                      <select 
                        value={newPaymentMethod}
                        onChange={(e) => setNewPaymentMethod(e.target.value as Expense['paymentMethod'])}
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:bg-white focus:ring-4 focus:ring-slate-500/5 focus:border-slate-400 transition-all duration-200 bg-white"
                        id="input-expense-payment"
                      >
                        <option value="card">Card / Credit</option>
                        <option value="cash">Cash</option>
                        <option value="transfer">Bank Transfer</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Notes / Reminders (Optional)</label>
                    <textarea 
                      placeholder="Add descriptions or items included in this bill..."
                      value={newNotes}
                      onChange={(e) => setNewNotes(e.target.value)}
                      rows={2}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-4 focus:ring-slate-500/5 focus:border-slate-400 transition-all duration-200 resize-none"
                    />
                  </div>

                  <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-150">
                    <button 
                      type="button"
                      onClick={() => setShowAddForm(false)}
                      className="px-4 py-2 bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-bold rounded-xl transition duration-200"
                    >
                      Cancel
                    </button>
                    <button 
                      type="submit"
                      className="px-5 py-2 bg-slate-900 hover:bg-black text-white text-xs font-bold rounded-xl shadow-xs hover:shadow-md transition duration-200 active:scale-[0.98]"
                    >
                      Save Transaction
                    </button>
                  </div>
                </form>
              </motion.div>
            </div>
          </div>
        )}
      </AnimatePresence>

      {/* Edit Budget Limits Modal */}
      <AnimatePresence>
        {showBudgetEditor && (
          <div className="fixed inset-0 z-50 overflow-y-auto" id="edit-budgets-modal">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowBudgetEditor(false)}
              className="fixed inset-0 bg-slate-955/40 backdrop-blur-xs"
            />

            <div className="flex min-h-full items-center justify-center p-4">
              <motion.div 
                initial={{ opacity: 0, scale: 0.96, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: 12 }}
                className="relative w-full max-w-md bg-white rounded-2xl shadow-xl border border-slate-200/60 overflow-hidden"
              >
                <div className="px-6 py-4.5 bg-slate-50/80 border-b border-slate-200/50 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-slate-900">
                    <Settings size={18} className="text-slate-800" />
                    <h3 className="font-extrabold text-sm tracking-tight">Adjust Monthly Targets</h3>
                  </div>
                  <button 
                    onClick={() => setShowBudgetEditor(false)}
                    className="p-1 hover:bg-slate-200/60 text-slate-400 hover:text-slate-600 rounded-lg transition"
                  >
                    <X size={18} />
                  </button>
                </div>

                <form onSubmit={handleSaveBudgets} className="p-6 space-y-4">
                  <p className="text-[11px] text-slate-400 leading-relaxed font-bold uppercase tracking-wider">
                    Set your maximum planned outflow limit for each category. These thresholds power warnings and dashboards.
                  </p>

                  <div className="max-h-[300px] overflow-y-auto pr-1 space-y-3">
                    {budgets.map(budget => (
                      <div key={budget.category} className="flex items-center justify-between gap-4">
                        <label className="text-xs font-bold text-slate-600 capitalize">
                          {categoryLabelMap[budget.category]}
                        </label>
                        <div className="relative w-1/2">
                          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                            <DollarSign size={12} />
                          </div>
                          <input 
                            type="number"
                            min="0"
                            required
                            value={tempBudgets[budget.category] || ''}
                            onChange={(e) => setTempBudgets({ ...tempBudgets, [budget.category]: e.target.value })}
                            className="w-full pl-6 pr-3 py-2 bg-slate-50 border border-slate-200 focus:outline-none focus:bg-white focus:ring-4 focus:ring-slate-500/5 focus:border-slate-400 text-xs text-right font-semibold rounded-lg transition-all duration-200"
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-150">
                    <button 
                      type="button"
                      onClick={() => setShowBudgetEditor(false)}
                      className="px-4 py-2 bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-bold rounded-xl transition duration-200"
                    >
                      Cancel
                    </button>
                    <button 
                      type="submit"
                      className="px-5 py-2 bg-slate-900 hover:bg-black text-white text-xs font-bold rounded-xl shadow-xs hover:shadow-md transition duration-200 active:scale-[0.98]"
                    >
                      Apply Limits
                    </button>
                  </div>
                </form>
              </motion.div>
            </div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
