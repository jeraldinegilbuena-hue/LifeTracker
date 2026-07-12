import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Calendar, 
  ShoppingCart, 
  DollarSign, 
  TrendingUp, 
  LayoutDashboard, 
  Plus, 
  CheckCircle, 
  Clock, 
  ShoppingBag,
  Bell,
  ArrowRight,
  TrendingDown,
  ChevronRight,
  Check
} from 'lucide-react';
import { ScheduleEvent, ShoppingItem, Expense, MonthlyBudget } from './types';
import { loadFromStorage, saveToStorage } from './utils/storage';
import ScheduleTracker from './components/ScheduleTracker';
import ShoppingList from './components/ShoppingList';
import ExpenseTracker from './components/ExpenseTracker';
import BudgetDashboard from './components/BudgetDashboard';

export default function App() {
  const [activeTab, setActiveTab] = useState<'overview' | 'schedule' | 'shopping' | 'expenses' | 'analytics'>('overview');
  
  // App-wide Centralized States
  const [events, setEvents] = useState<ScheduleEvent[]>([]);
  const [shoppingItems, setShoppingItems] = useState<ShoppingItem[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [budgets, setBudgets] = useState<MonthlyBudget[]>([]);

  // Load state from localStorage on Mount
  useEffect(() => {
    setEvents(loadFromStorage.schedule());
    setShoppingItems(loadFromStorage.shopping());
    setExpenses(loadFromStorage.expenses());
    setBudgets(loadFromStorage.budgets());
  }, []);

  // Update handlers that save immediately to storage
  const handleUpdateEvents = (newEvents: ScheduleEvent[]) => {
    setEvents(newEvents);
    saveToStorage.schedule(newEvents);
  };

  const handleUpdateShopping = (newItems: ShoppingItem[]) => {
    setShoppingItems(newItems);
    saveToStorage.shopping(newItems);
  };

  const handleUpdateExpenses = (newExpenses: Expense[]) => {
    setExpenses(newExpenses);
    saveToStorage.expenses(newExpenses);
  };

  const handleUpdateBudgets = (newBudgets: MonthlyBudget[]) => {
    setBudgets(newBudgets);
    saveToStorage.budgets(newBudgets);
  };

  // Convert Purchased items to Expenses Flow
  const handleConvertItemsToExpenses = (itemsToConvert: ShoppingItem[]) => {
    // Map shopping category to expense category
    const categoryMapping: Record<ShoppingItem['category'], Expense['category']> = {
      groceries: 'food',
      personal: 'shopping',
      electronics: 'shopping',
      clothing: 'shopping',
      home: 'shopping',
      other: 'other',
    };

    const newExpensesFromShopping: Expense[] = itemsToConvert.map((item, index) => ({
      id: 'exp_sh_' + Date.now() + '_' + index,
      title: `${item.name} (Shopping List)`,
      amount: item.estimatedCost * item.quantity,
      category: categoryMapping[item.category] || 'shopping',
      date: new Date().toISOString().split('T')[0],
      paymentMethod: 'card',
      notes: `Auto-filed from purchased shopping list item. Quantity: ${item.quantity}`,
    }));

    // Append to expenses
    const updatedExpenses = [...newExpensesFromShopping, ...expenses];
    handleUpdateExpenses(updatedExpenses);

    // Remove these items from shopping list to keep it tidy
    const convertedIds = new Set(itemsToConvert.map(item => item.id));
    const remainingShoppingItems = shoppingItems.filter(item => !convertedIds.has(item.id));
    handleUpdateShopping(remainingShoppingItems);

    alert(`Successfully converted ${itemsToConvert.length} items worth $${newExpensesFromShopping.reduce((sum, e) => sum + e.amount, 0).toFixed(2)} to your Expense ledger!`);
  };

  // Quick action from Overview: Add quick expense
  const [quickTitle, setQuickTitle] = useState('');
  const [quickAmount, setQuickAmount] = useState('');
  const [quickCategory, setQuickCategory] = useState<Expense['category']>('food');

  const handleQuickExpenseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTitle.trim() || !quickAmount.trim() || parseFloat(quickAmount) <= 0) return;

    const newExpense: Expense = {
      id: 'exp_q_' + Date.now(),
      title: quickTitle,
      amount: parseFloat(quickAmount),
      category: quickCategory,
      date: new Date().toISOString().split('T')[0],
      paymentMethod: 'card',
    };

    handleUpdateExpenses([newExpense, ...expenses]);
    setQuickTitle('');
    setQuickAmount('');
  };

  // Date styling helper for greeting
  const todayStr = new Date().toISOString().split('T')[0];
  const todayDateObj = new Date();
  const dayName = todayDateObj.toLocaleDateString('en-US', { weekday: 'long' });
  const monthName = todayDateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  // Today's list counts for Quick Stats
  const todayEvents = events.filter(e => e.date === todayStr);
  const completedTodayEventsCount = todayEvents.filter(e => e.completed).length;
  const pendingShoppingCount = shoppingItems.filter(i => !i.purchased).length;
  const totalBudgetLimit = budgets.reduce((sum, b) => sum + b.limit, 0);
  const totalSpent = expenses.reduce((sum, exp) => sum + exp.amount, 0);

  return (
    <div className="min-h-screen bg-slate-50/60 text-slate-800 font-sans flex flex-col antialiased">
      {/* Dynamic Navigation Topbar */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-200/50 px-6 py-4 flex items-center justify-between shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center text-white font-extrabold text-lg shadow-sm border border-slate-800">
            L
          </div>
          <div>
            <h1 className="text-sm font-extrabold text-slate-950 tracking-tight leading-tight">Life Tracker</h1>
            <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest">Schedule & Wealth</span>
          </div>
        </div>

        {/* Desktop Nav tabs */}
        <nav className="hidden md:flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200/50">
          <button
            onClick={() => setActiveTab('overview')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all duration-200 ${
              activeTab === 'overview' 
                ? 'bg-white text-slate-950 shadow-xs border border-slate-250' 
                : 'text-slate-500 hover:text-slate-950 hover:bg-white/40'
            }`}
          >
            <LayoutDashboard size={13} />
            <span>Overview</span>
          </button>
          <button
            onClick={() => setActiveTab('schedule')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all duration-200 ${
              activeTab === 'schedule' 
                ? 'bg-white text-slate-950 shadow-xs border border-slate-250' 
                : 'text-slate-500 hover:text-slate-950 hover:bg-white/40'
            }`}
          >
            <Calendar size={13} />
            <span>Schedule</span>
          </button>
          <button
            onClick={() => setActiveTab('shopping')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all duration-200 ${
              activeTab === 'shopping' 
                ? 'bg-white text-slate-950 shadow-xs border border-slate-250' 
                : 'text-slate-500 hover:text-slate-950 hover:bg-white/40'
            }`}
          >
            <ShoppingCart size={13} />
            <span>Shopping List</span>
          </button>
          <button
            onClick={() => setActiveTab('expenses')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all duration-200 ${
              activeTab === 'expenses' 
                ? 'bg-white text-slate-950 shadow-xs border border-slate-250' 
                : 'text-slate-500 hover:text-slate-950 hover:bg-white/40'
            }`}
          >
            <DollarSign size={13} />
            <span>Expenses</span>
          </button>
          <button
            onClick={() => setActiveTab('analytics')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all duration-200 ${
              activeTab === 'analytics' 
                ? 'bg-white text-slate-950 shadow-xs border border-slate-250' 
                : 'text-slate-500 hover:text-slate-950 hover:bg-white/40'
            }`}
          >
            <TrendingUp size={13} />
            <span>Budget Analytics</span>
          </button>
        </nav>

        {/* User avatar/Status */}
        <div className="flex items-center gap-3">
          <div className="hidden sm:block text-right">
            <span className="text-xs font-bold text-slate-800 block">Jeraldine</span>
            <span className="text-[10px] text-slate-400 block font-semibold uppercase tracking-wider">Personal Account</span>
          </div>
          <div className="w-8 h-8 rounded-full bg-slate-950 flex items-center justify-center text-white text-xs font-bold border border-slate-800 shadow-sm">
            JG
          </div>
        </div>
      </header>

      {/* Main content body container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-6 md:p-8 space-y-8">
        <AnimatePresence mode="wait">
          {activeTab === 'overview' && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-8 animate-in"
              id="overview-tab"
            >
              {/* Daily Greeting Banner */}
              <div className="bg-white p-6 rounded-2xl border border-slate-200/50 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:shadow-md hover:border-slate-200 transition-all duration-300">
                <div className="space-y-1">
                  <h2 className="text-xl font-bold text-slate-950 tracking-tight">Good day, Jeraldine!</h2>
                  <p className="text-xs text-slate-400 font-semibold flex items-center gap-1.5">
                    <Calendar size={13} />
                    <span>{dayName}, {monthName}</span>
                  </p>
                </div>

                {/* Day Summary Progress Mini Pills */}
                <div className="flex flex-wrap items-center gap-2">
                  <div className="bg-slate-50 text-slate-700 px-3.5 py-1.5 rounded-xl border border-slate-200/60 text-[11px] font-semibold flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span>Tasks Today: {completedTodayEventsCount} / {todayEvents.length}</span>
                  </div>
                  <div className="bg-slate-50 text-slate-700 px-3.5 py-1.5 rounded-xl border border-slate-200/60 text-[11px] font-semibold flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-indigo-500" />
                    <span>Cart items: {pendingShoppingCount} remaining</span>
                  </div>
                  <div className="bg-slate-50 text-slate-700 px-3.5 py-1.5 rounded-xl border border-slate-200/60 text-[11px] font-semibold flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-rose-500" />
                    <span>Spent: ${totalSpent.toFixed(0)} of ${totalBudgetLimit.toFixed(0)}</span>
                  </div>
                </div>
              </div>

              {/* Grid split columns */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                
                {/* Left side: Today's activities */}
                <div className="lg:col-span-2 space-y-6">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold text-slate-450 tracking-widest uppercase flex items-center gap-2">
                      <Clock size={14} />
                      <span>Today's Checklist</span>
                    </h3>
                    <button 
                      onClick={() => setActiveTab('schedule')}
                      className="text-xs text-slate-500 hover:text-slate-950 font-bold flex items-center gap-0.5 transition"
                    >
                      <span>Full Calendar</span>
                      <ArrowRight size={12} />
                    </button>
                  </div>

                  {todayEvents.length === 0 ? (
                    <div className="bg-white p-12 rounded-2xl border border-slate-200/50 shadow-sm text-center space-y-4 hover:shadow-md transition duration-300">
                      <p className="text-sm font-medium text-slate-500">Your schedule is free for today!</p>
                      <button 
                        onClick={() => setActiveTab('schedule')}
                        className="px-4 py-2.5 bg-slate-900 hover:bg-black text-white text-xs font-bold rounded-xl transition duration-200 active:scale-[0.98] shadow-sm hover:shadow"
                      >
                        Plan Today
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {todayEvents.map(event => (
                        <div 
                          key={event.id}
                          className={`flex items-center justify-between p-4 rounded-2xl border transition-all duration-300 ${
                            event.completed 
                              ? 'bg-slate-50/40 border-slate-200/40 text-slate-400' 
                              : 'bg-white border-slate-200/50 hover:border-slate-350 shadow-sm hover:shadow-md hover:shadow-slate-100/40'
                          }`}
                        >
                          <div className="flex items-center gap-3.5">
                            <button
                              onClick={() => {
                                const updated = events.map(e => e.id === event.id ? { ...e, completed: !e.completed } : e);
                                handleUpdateEvents(updated);
                              }}
                              className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all duration-200 focus:outline-none ${
                                event.completed 
                                  ? 'bg-slate-900 border-slate-900 text-white' 
                                  : 'bg-white border-slate-200 hover:border-slate-400 text-transparent'
                              }`}
                            >
                              <Check size={11} strokeWidth={3} />
                            </button>
                            <div>
                              <span className={`text-sm font-bold block ${event.completed ? 'line-through text-slate-400' : 'text-slate-800'}`}>
                                {event.title}
                              </span>
                              <span className="text-[10px] text-slate-400 block font-semibold uppercase tracking-wider">
                                {event.startTime} - {event.endTime}
                              </span>
                            </div>
                          </div>
                          
                          <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-lg border bg-slate-50 text-slate-500 border-slate-200/50">
                            {event.category}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Shopping List Quick Preview Checklist */}
                  <div className="pt-2">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-xs font-bold text-slate-450 tracking-widest uppercase flex items-center gap-2">
                        <ShoppingBag size={14} />
                        <span>Shopping Checklist</span>
                      </h3>
                      <button 
                        onClick={() => setActiveTab('shopping')}
                        className="text-xs text-slate-500 hover:text-slate-950 font-bold flex items-center gap-0.5 transition"
                      >
                        <span>Go to Shopping</span>
                        <ArrowRight size={12} />
                      </button>
                    </div>

                    {shoppingItems.filter(i => !i.purchased).length === 0 ? (
                      <div className="bg-white p-10 rounded-2xl border border-slate-200/50 shadow-sm text-center text-xs text-slate-450 font-medium">
                        Your shopping list has no pending items.
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {shoppingItems.filter(i => !i.purchased).slice(0, 4).map(item => (
                          <div 
                            key={item.id} 
                            className="bg-white p-4 rounded-2xl border border-slate-200/50 shadow-sm hover:shadow hover:border-slate-300 flex items-center justify-between transition-all"
                          >
                            <div className="flex items-center gap-3">
                              <button
                                onClick={() => {
                                  const updated = shoppingItems.map(i => i.id === item.id ? { ...i, purchased: true } : i);
                                  handleUpdateShopping(updated);
                                }}
                                className="w-5 h-5 rounded-md border border-slate-200 hover:border-slate-400 flex items-center justify-center text-transparent transition-all"
                              >
                                <Check size={11} strokeWidth={3} />
                              </button>
                              <span className="text-xs font-bold text-slate-700 truncate max-w-[120px]">
                                {item.name}
                              </span>
                            </div>
                            <span className="text-xs font-bold text-slate-500">
                              ${(item.estimatedCost * item.quantity).toFixed(2)}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Right side: Quick spending logger & budget summaries */}
                <div className="space-y-6">
                  {/* Quick Outflow form */}
                  <div className="bg-white p-6 rounded-2xl border border-slate-200/50 shadow-sm space-y-4 hover:shadow-md transition duration-300">
                    <h3 className="text-sm font-bold text-slate-900 tracking-tight">Quick Outflow Log</h3>
                    
                    <form onSubmit={handleQuickExpenseSubmit} className="space-y-4">
                      <div>
                        <input 
                          type="text" 
                          required
                          placeholder="What did you buy?"
                          value={quickTitle}
                          onChange={(e) => setQuickTitle(e.target.value)}
                          className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-4 focus:ring-slate-500/5 focus:border-slate-400 transition-all duration-200"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="relative">
                          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-xs text-slate-400 font-bold">$</span>
                          <input 
                            type="number" 
                            step="0.01"
                            min="0.01"
                            required
                            placeholder="0.00"
                            value={quickAmount}
                            onChange={(e) => setQuickAmount(e.target.value)}
                            className="w-full pl-6 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-4 focus:ring-slate-500/5 focus:border-slate-400 transition-all duration-200"
                          />
                        </div>

                        <select
                          value={quickCategory}
                          onChange={(e) => setQuickCategory(e.target.value as any)}
                          className="w-full px-2.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:bg-white focus:ring-4 focus:ring-slate-500/5 focus:border-slate-400 transition-all duration-200 bg-white"
                        >
                          <option value="food">Groceries</option>
                          <option value="entertainment">Entertainment</option>
                          <option value="shopping">Shopping</option>
                          <option value="transport">Transit</option>
                          <option value="utilities">Bills</option>
                          <option value="other">Other</option>
                        </select>
                      </div>

                      <button 
                        type="submit"
                        className="w-full py-2.5 bg-slate-900 hover:bg-black text-white text-xs font-bold rounded-xl shadow-sm hover:shadow-md hover:shadow-slate-200/60 transition duration-200 active:scale-[0.98]"
                      >
                        File Quick Spending
                      </button>
                    </form>
                  </div>

                  {/* Budget usage quick bar chart/radial indicator representation */}
                  <div className="bg-white p-6 rounded-2xl border border-slate-200/50 shadow-sm space-y-5 hover:shadow-md transition duration-300">
                    <h3 className="text-sm font-bold text-slate-900 tracking-tight">Budget Progress</h3>
                    
                    <div className="space-y-4">
                      {budgets.slice(0, 4).map(b => {
                        // calculate spent per category
                        const spent = expenses
                          .filter(exp => exp.category === b.category)
                          .reduce((sum, exp) => sum + exp.amount, 0);
                        const pct = b.limit > 0 ? (spent / b.limit) * 100 : 0;
                        const labelMap: Record<string, string> = {
                          food: 'Food & Dining',
                          rent: 'Rent & Living',
                          utilities: 'Bills & Utilities',
                          entertainment: 'Entertainment',
                        };

                        return (
                          <div key={b.category} className="space-y-1.5">
                            <div className="flex justify-between items-center text-xs font-medium text-slate-500">
                              <span>{labelMap[b.category] || b.category}</span>
                              <span className="font-bold text-slate-800">${spent.toFixed(0)} <span className="text-[10px] text-slate-400 font-semibold">/ ${b.limit}</span></span>
                            </div>
                            <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                              <div 
                                className={`h-full rounded-full transition-all duration-500 ${pct > 90 ? 'bg-rose-500' : pct > 75 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                                style={{ width: `${Math.min(100, pct)}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <button 
                      onClick={() => setActiveTab('analytics')}
                      className="w-full py-2.5 bg-slate-50 hover:bg-slate-100/80 border border-slate-200/80 text-slate-700 text-xs font-bold rounded-xl transition duration-200 flex items-center justify-center gap-1 active:scale-[0.99]"
                    >
                      <span>Explore Graphical Insights</span>
                      <ChevronRight size={13} />
                    </button>
                  </div>
                </div>

              </div>
            </motion.div>
          )}

          {activeTab === 'schedule' && (
            <motion.div
              key="schedule"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="animate-in"
            >
              <ScheduleTracker 
                events={events} 
                onUpdateEvents={handleUpdateEvents} 
              />
            </motion.div>
          )}

          {activeTab === 'shopping' && (
            <motion.div
              key="shopping"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="animate-in"
            >
              <ShoppingList 
                items={shoppingItems} 
                onUpdateItems={handleUpdateShopping}
                onConvertItemsToExpenses={handleConvertItemsToExpenses}
              />
            </motion.div>
          )}

          {activeTab === 'expenses' && (
            <motion.div
              key="expenses"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="animate-in"
            >
              <ExpenseTracker 
                expenses={expenses}
                onUpdateExpenses={handleUpdateExpenses}
                budgets={budgets}
                onUpdateBudgets={handleUpdateBudgets}
              />
            </motion.div>
          )}

          {activeTab === 'analytics' && (
            <motion.div
              key="analytics"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="animate-in"
            >
              <BudgetDashboard 
                expenses={expenses} 
                budgets={budgets} 
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer bar */}
      <footer className="bg-white border-t border-slate-200/60 py-6 px-6 text-center text-[10px] text-slate-400 font-semibold tracking-wider uppercase">
        <span>&copy; {new Date().getFullYear()} Life Tracker &bull; All data preserved in secure browser sandbox</span>
      </footer>

      {/* Mobile navigation tab buttons */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200/80 p-2 flex items-center justify-around z-40 shadow-lg">
        <button 
          onClick={() => setActiveTab('overview')} 
          className={`flex flex-col items-center gap-0.5 text-[10px] font-bold transition-colors duration-200 ${activeTab === 'overview' ? 'text-slate-900' : 'text-slate-400 hover:text-slate-600'}`}
        >
          <LayoutDashboard size={16} />
          <span>Overview</span>
        </button>
        <button 
          onClick={() => setActiveTab('schedule')} 
          className={`flex flex-col items-center gap-0.5 text-[10px] font-bold transition-colors duration-200 ${activeTab === 'schedule' ? 'text-slate-900' : 'text-slate-400 hover:text-slate-600'}`}
        >
          <Calendar size={16} />
          <span>Schedule</span>
        </button>
        <button 
          onClick={() => setActiveTab('shopping')} 
          className={`flex flex-col items-center gap-0.5 text-[10px] font-bold transition-colors duration-200 ${activeTab === 'shopping' ? 'text-slate-900' : 'text-slate-400'}`}
        >
          <ShoppingCart size={16} />
          <span>Shopping</span>
        </button>
        <button 
          onClick={() => setActiveTab('expenses')} 
          className={`flex flex-col items-center gap-0.5 text-[10px] font-bold transition-colors duration-200 ${activeTab === 'expenses' ? 'text-slate-900' : 'text-slate-400'}`}
        >
          <DollarSign size={16} />
          <span>Expenses</span>
        </button>
        <button 
          onClick={() => setActiveTab('analytics')} 
          className={`flex flex-col items-center gap-0.5 text-[10px] font-bold transition-colors duration-200 ${activeTab === 'analytics' ? 'text-slate-900' : 'text-slate-400'}`}
        >
          <TrendingUp size={16} />
          <span>Analytics</span>
        </button>
      </div>
      {/* Spacer to prevent mobile floating navigation overlay on top of page content footer */}
      <div className="md:hidden h-14" />
    </div>
  );
}
