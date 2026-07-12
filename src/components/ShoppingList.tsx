import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  Check, 
  Trash2, 
  ShoppingCart, 
  DollarSign, 
  Package, 
  PlusCircle, 
  ArrowRightLeft,
  X,
  Sparkles,
  ShoppingBag
} from 'lucide-react';
import { ShoppingItem, Expense } from '../types';

interface ShoppingListProps {
  items: ShoppingItem[];
  onUpdateItems: (items: ShoppingItem[]) => void;
  onConvertItemsToExpenses: (itemsToConvert: ShoppingItem[]) => void;
}

export default function ShoppingList({ items, onUpdateItems, onConvertItemsToExpenses }: ShoppingListProps) {
  const [filter, setFilter] = useState<'all' | 'to_buy' | 'purchased'>('all');
  const [showAddForm, setShowAddForm] = useState(false);

  // Form State
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState<ShoppingItem['category']>('groceries');
  const [newCost, setNewCost] = useState('0.00');
  const [newQuantity, setNewQuantity] = useState('1');
  const [newNotes, setNewNotes] = useState('');

  // Filtering list
  const filteredItems = items.filter(item => {
    if (filter === 'to_buy') return !item.purchased;
    if (filter === 'purchased') return item.purchased;
    return true;
  });

  const handleTogglePurchased = (id: string) => {
    const updated = items.map(item => item.id === id ? { ...item, purchased: !item.purchased } : item);
    onUpdateItems(updated);
  };

  const handleDeleteItem = (id: string) => {
    const updated = items.filter(item => item.id !== id);
    onUpdateItems(updated);
  };

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    const newItem: ShoppingItem = {
      id: 'shop_' + Date.now(),
      name: newName,
      category: newCategory,
      estimatedCost: Math.max(0, parseFloat(newCost) || 0),
      quantity: Math.max(1, parseInt(newQuantity) || 1),
      purchased: false,
      notes: newNotes.trim() || undefined,
    };

    onUpdateItems([...items, newItem]);

    // Reset Form
    setNewName('');
    setNewCost('0.00');
    setNewQuantity('1');
    setNewNotes('');
    setShowAddForm(false);
  };

  // Convert Purchased Items to Expenses handler
  const purchasedNotConverted = items.filter(item => item.purchased);
  const handleConvertFlow = () => {
    if (purchasedNotConverted.length === 0) return;
    onConvertItemsToExpenses(purchasedNotConverted);
  };

  // Category Badge Colors
  const categoryStyles: Record<ShoppingItem['category'], { bg: string; text: string; border: string }> = {
    groceries: { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-150' },
    personal: { bg: 'bg-indigo-50', text: 'text-indigo-700', border: 'border-indigo-150' },
    electronics: { bg: 'bg-sky-50', text: 'text-sky-700', border: 'border-sky-150' },
    clothing: { bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-150' },
    home: { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-150' },
    other: { bg: 'bg-slate-50', text: 'text-slate-700', border: 'border-slate-150' },
  };

  // Metrics Calculations
  const totalCost = items.reduce((sum, item) => sum + (item.estimatedCost * item.quantity), 0);
  const pendingCost = items.filter(item => !item.purchased).reduce((sum, item) => sum + (item.estimatedCost * item.quantity), 0);
  const purchasedCost = items.filter(item => item.purchased).reduce((sum, item) => sum + (item.estimatedCost * item.quantity), 0);

  return (
    <div className="space-y-6" id="shopping-list-container">
      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4" id="shopping-metrics-row">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/50 shadow-sm hover:shadow-md transition-all duration-300 flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-200/50 flex items-center justify-center text-slate-700 shadow-xs">
            <ShoppingCart size={16} />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider">Total List Value</span>
            <span className="text-lg font-extrabold text-slate-900 font-mono">${totalCost.toFixed(2)}</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/50 shadow-sm hover:shadow-md transition-all duration-300 flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-200/50 flex items-center justify-center text-slate-650 shadow-xs">
            <Package size={16} />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider">Pending Cost</span>
            <span className="text-lg font-extrabold text-slate-800 font-mono">${pendingCost.toFixed(2)}</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/50 shadow-sm hover:shadow-md transition-all duration-300 flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-950 flex items-center justify-center text-white shadow-xs">
            <Check size={16} strokeWidth={3} />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider">Purchased Value</span>
            <span className="text-lg font-extrabold text-slate-900 font-mono">${purchasedCost.toFixed(2)}</span>
          </div>
        </div>
      </div>

      {/* Control panel & Filter */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200/50 shadow-sm" id="shopping-controls">
        <div className="flex flex-wrap items-center gap-1.5 bg-slate-100/80 p-1 rounded-xl border border-slate-200/40">
          <button
            onClick={() => setFilter('all')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all duration-200 ${
              filter === 'all' 
                ? 'bg-white text-slate-950 shadow-xs border border-slate-200/10' 
                : 'text-slate-500 hover:text-slate-950 hover:bg-white/40'
            }`}
            id="btn-shopping-all"
          >
            All Items ({items.length})
          </button>
          <button
            onClick={() => setFilter('to_buy')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all duration-200 ${
              filter === 'to_buy' 
                ? 'bg-white text-slate-950 shadow-xs border border-slate-200/10' 
                : 'text-slate-500 hover:text-slate-950 hover:bg-white/40'
            }`}
            id="btn-shopping-to-buy"
          >
            To Buy ({items.filter(i => !i.purchased).length})
          </button>
          <button
            onClick={() => setFilter('purchased')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all duration-200 ${
              filter === 'purchased' 
                ? 'bg-white text-slate-950 shadow-xs border border-slate-200/10' 
                : 'text-slate-500 hover:text-slate-950 hover:bg-white/40'
            }`}
            id="btn-shopping-purchased"
          >
            Purchased ({items.filter(i => i.purchased).length})
          </button>
        </div>

        {/* Action Button Row */}
        <div className="flex flex-wrap items-center gap-2">
          {purchasedNotConverted.length > 0 && (
            <button
              onClick={handleConvertFlow}
              className="flex items-center gap-1.5 px-3.5 py-2.5 bg-slate-50 border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-bold rounded-xl transition shadow-xs"
              title="Add all purchased items to your Expense ledger automatically"
              id="btn-convert-to-expenses"
            >
              <ArrowRightLeft size={13} />
              <span>File {purchasedNotConverted.length} Bought as Expenses</span>
            </button>
          )}

          <button
            onClick={() => setShowAddForm(true)}
            className="flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-black text-white text-xs font-bold rounded-xl border border-slate-950 shadow-xs hover:shadow-md transition duration-200 active:scale-[0.98]"
            id="btn-open-shopping-add"
          >
            <Plus size={14} strokeWidth={2.5} />
            <span>Add Shopping Item</span>
          </button>
        </div>
      </div>

      {/* Shopping Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="shopping-workspace">
        {/* Items Listing */}
        <div className="lg:col-span-2 space-y-3" id="shopping-list-column">
          <AnimatePresence mode="popLayout">
            {filteredItems.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="flex flex-col items-center justify-center py-16 px-4 bg-white rounded-2xl border border-dashed border-slate-200 text-center space-y-3"
                id="shopping-empty-state"
              >
                <div className="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center text-slate-400">
                  <ShoppingCart size={22} />
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-700">No items on this list</p>
                  <p className="text-xs text-slate-400 max-w-xs mt-1">
                    Your shopping list is currently clear. Add some food, personal hygiene products, or household items to buy!
                  </p>
                </div>
                <button
                  onClick={() => setShowAddForm(true)}
                  className="px-3.5 py-1.5 text-xs font-medium text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition"
                  id="btn-shopping-empty-add"
                >
                  Add Your First Item
                </button>
              </motion.div>
            ) : (
              <div className="space-y-2" id="shopping-item-list">
                {filteredItems.map(item => {
                  const style = categoryStyles[item.category] || categoryStyles.other;
                  return (
                    <motion.div
                      key={item.id}
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className={`group flex items-center justify-between p-4 rounded-2xl border transition-all duration-300 ${
                        item.purchased 
                          ? 'bg-slate-50/40 border-slate-200/35 text-slate-400' 
                          : 'bg-white border-slate-200/60 hover:border-slate-350 shadow-sm hover:shadow-md hover:shadow-slate-100/40'
                      }`}
                      id={`shopping-item-${item.id}`}
                    >
                      <div className="flex items-start gap-3">
                        <button
                          onClick={() => handleTogglePurchased(item.id)}
                          className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center transition-all duration-200 focus:outline-none ${
                            item.purchased 
                              ? 'bg-slate-900 border-slate-900 text-white' 
                              : 'bg-white border-slate-200 hover:border-slate-400 text-transparent'
                          }`}
                          id={`btn-purchased-toggle-${item.id}`}
                        >
                          <Check size={11} strokeWidth={3} />
                        </button>

                        <div className="space-y-0.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className={`text-sm font-semibold transition ${item.purchased ? 'line-through text-slate-400' : 'text-slate-800'}`}>
                              {item.name}
                            </span>
                            {item.quantity > 1 && (
                              <span className="text-[11px] font-bold px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-500">
                                x{item.quantity}
                              </span>
                            )}
                            <span className={`px-1.5 py-0.5 rounded-full text-[9px] font-semibold uppercase tracking-wider border ${style.bg} ${style.text} ${style.border}`}>
                              {item.category}
                            </span>
                          </div>

                          {item.notes && (
                            <p className="text-xs text-slate-400 leading-normal">
                              {item.notes}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <span className={`text-sm font-bold block ${item.purchased ? 'text-slate-400' : 'text-slate-800'}`}>
                            ${(item.estimatedCost * item.quantity).toFixed(2)}
                          </span>
                          {item.quantity > 1 && (
                            <span className="text-[10px] text-slate-400 block font-medium">
                              ${item.estimatedCost.toFixed(2)} each
                            </span>
                          )}
                        </div>

                        <button
                          onClick={() => handleDeleteItem(item.id)}
                          className="opacity-100 md:opacity-0 group-hover:opacity-100 p-1.5 hover:bg-rose-50 hover:text-rose-600 rounded-lg text-slate-400 transition"
                          title="Remove item"
                          id={`btn-shopping-delete-${item.id}`}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </AnimatePresence>
        </div>

        {/* Information box / Tips */}
        <div className="space-y-4" id="shopping-tips-column">
          <div className="bg-white p-6 rounded-2xl border border-slate-200/50 shadow-sm space-y-4 hover:shadow-md transition duration-300">
            <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <Sparkles size={15} className="text-slate-800" />
              <span>Smart Cost Tracking</span>
            </h3>
            <p className="text-xs text-slate-550 leading-relaxed">
              Plan your purchases to avoid impulse buying. Setting estimations helps you anticipate the final shopping cart bill before checkout.
            </p>
            <div className="pt-3 border-t border-slate-200/50 space-y-2.5">
              <div className="flex justify-between text-xs text-slate-500 font-medium">
                <span>Grocery Items:</span>
                <span className="font-extrabold text-slate-850">{items.filter(i => i.category === 'groceries').length}</span>
              </div>
              <div className="flex justify-between text-xs text-slate-500 font-medium">
                <span>Personal Items:</span>
                <span className="font-extrabold text-slate-850">{items.filter(i => i.category === 'personal').length}</span>
              </div>
              <div className="flex justify-between text-xs text-slate-500 font-medium">
                <span>Completed Buys:</span>
                <span className="font-extrabold text-slate-900">
                  {items.filter(i => i.purchased).length} / {items.length}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Add Shopping Item Modal */}
      <AnimatePresence>
        {showAddForm && (
          <div className="fixed inset-0 z-50 overflow-y-auto" id="add-shopping-modal">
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
                    <ShoppingBag size={18} className="text-slate-800" />
                    <h3 className="font-extrabold text-sm tracking-tight">Add Shopping Item</h3>
                  </div>
                  <button 
                    onClick={() => setShowAddForm(false)}
                    className="p-1 hover:bg-slate-200/60 text-slate-400 hover:text-slate-600 rounded-lg transition"
                  >
                    <X size={18} />
                  </button>
                </div>

                <form onSubmit={handleAddItem} className="p-6 space-y-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Item Name</label>
                    <input 
                      type="text" 
                      required
                      placeholder="e.g., Organic Bananas, Toothbrush, T-shirt"
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-4 focus:ring-slate-500/5 focus:border-slate-400 transition-all duration-200"
                      id="input-shopping-name"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Category</label>
                      <select 
                        value={newCategory}
                        onChange={(e) => setNewCategory(e.target.value as ShoppingItem['category'])}
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:bg-white focus:ring-4 focus:ring-slate-500/5 focus:border-slate-400 transition-all duration-200 bg-white"
                        id="input-shopping-category"
                      >
                        <option value="groceries">Groceries</option>
                        <option value="personal">Personal Items</option>
                        <option value="electronics">Electronics</option>
                        <option value="clothing">Clothing</option>
                        <option value="home">Home & Kitchen</option>
                        <option value="other">Other</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Quantity</label>
                      <input 
                        type="number" 
                        required
                        min="1"
                        value={newQuantity}
                        onChange={(e) => setNewQuantity(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:bg-white focus:ring-4 focus:ring-slate-500/5 focus:border-slate-400 transition-all duration-200"
                        id="input-shopping-quantity"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Estimated Price per Unit ($)</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-450">
                        <DollarSign size={13} />
                      </div>
                      <input 
                        type="number" 
                        step="0.01"
                        min="0"
                        placeholder="0.00"
                        value={newCost}
                        onChange={(e) => setNewCost(e.target.value)}
                        className="w-full pl-8 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:bg-white focus:ring-4 focus:ring-slate-500/5 focus:border-slate-400 transition-all duration-200"
                        id="input-shopping-cost"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Notes / Specific Brand (Optional)</label>
                    <textarea 
                      placeholder="e.g., Buy the pack of 4, Prefer chocolate flavor..."
                      value={newNotes}
                      onChange={(e) => setNewNotes(e.target.value)}
                      rows={2}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-4 focus:ring-slate-500/5 focus:border-slate-400 transition-all duration-200 resize-none"
                      id="input-shopping-notes"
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
                      Add to List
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
