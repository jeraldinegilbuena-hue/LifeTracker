import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  Check, 
  Trash2, 
  Calendar, 
  Clock, 
  AlertCircle, 
  ChevronLeft, 
  ChevronRight, 
  Tag, 
  FileText,
  CheckCircle,
  X,
  Filter
} from 'lucide-react';
import { ScheduleEvent } from '../types';

interface ScheduleTrackerProps {
  events: ScheduleEvent[];
  onUpdateEvents: (events: ScheduleEvent[]) => void;
}

export default function ScheduleTracker({ events, onUpdateEvents }: ScheduleTrackerProps) {
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [filterType, setFilterType] = useState<'day' | 'upcoming' | 'all'>('day');
  const [showAddForm, setShowAddForm] = useState(false);
  
  // Form State
  const [newTitle, setNewTitle] = useState('');
  const [newDate, setNewDate] = useState(new Date().toISOString().split('T')[0]);
  const [newStartTime, setNewStartTime] = useState('09:00');
  const [newEndTime, setNewEndTime] = useState('10:00');
  const [newCategory, setNewCategory] = useState<ScheduleEvent['category']>('personal');
  const [newPriority, setNewPriority] = useState<ScheduleEvent['priority']>('medium');
  const [newNotes, setNewNotes] = useState('');

  // Helpers for selected day navigation
  const adjustDate = (days: number) => {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() + days);
    setSelectedDate(d.toISOString().split('T')[0]);
    setFilterType('day');
  };

  const setToday = () => {
    setSelectedDate(new Date().toISOString().split('T')[0]);
    setFilterType('day');
  };

  // Filter events
  const filteredEvents = events.filter(e => {
    if (filterType === 'day') {
      return e.date === selectedDate;
    }
    if (filterType === 'upcoming') {
      const todayStr = new Date().toISOString().split('T')[0];
      return e.date >= todayStr;
    }
    return true; // 'all'
  }).sort((a, b) => {
    // Sort by date, then start time
    if (a.date !== b.date) return a.date.localeCompare(b.date);
    return a.startTime.localeCompare(b.startTime);
  });

  const handleToggleComplete = (id: string) => {
    const updated = events.map(e => e.id === id ? { ...e, completed: !e.completed } : e);
    onUpdateEvents(updated);
  };

  const handleDeleteEvent = (id: string) => {
    const updated = events.filter(e => e.id !== id);
    onUpdateEvents(updated);
  };

  const handleAddEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const newEvent: ScheduleEvent = {
      id: 'evt_' + Date.now(),
      title: newTitle,
      date: newDate,
      startTime: newStartTime,
      endTime: newEndTime,
      category: newCategory,
      priority: newPriority,
      completed: false,
      notes: newNotes.trim() || undefined,
    };

    onUpdateEvents([...events, newEvent]);
    
    // Reset Form
    setNewTitle('');
    setNewNotes('');
    setShowAddForm(false);
  };

  const formatDateLabel = (dateStr: string) => {
    const date = new Date(dateStr);
    const today = new Date().toISOString().split('T')[0];
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = tomorrow.toISOString().split('T')[0];

    if (dateStr === today) return 'Today';
    if (dateStr === tomorrowStr) return 'Tomorrow';

    return date.toLocaleDateString('en-US', { 
      weekday: 'short', 
      month: 'short', 
      day: 'numeric',
      year: 'numeric'
    });
  };

  // Category styling helpers
  const categoryColors: Record<ScheduleEvent['category'], { bg: string; text: string; border: string }> = {
    work: { bg: 'bg-indigo-50', text: 'text-indigo-700', border: 'border-indigo-150' },
    personal: { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-150' },
    health: { bg: 'bg-rose-50', text: 'text-rose-700', border: 'border-rose-150' },
    education: { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-150' },
    other: { bg: 'bg-slate-50', text: 'text-slate-700', border: 'border-slate-150' },
  };

  // Priority badge styling helper
  const priorityColors: Record<ScheduleEvent['priority'], string> = {
    high: 'text-rose-600 bg-rose-50 border-rose-200',
    medium: 'text-amber-600 bg-amber-50 border-amber-200',
    low: 'text-blue-600 bg-blue-50 border-blue-200',
  };

  return (
    <div className="space-y-6" id="schedule-tracker-container">
      {/* Top Controls Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200/50 shadow-sm" id="schedule-controls">
        <div className="flex flex-wrap items-center gap-1.5 bg-slate-100/80 p-1 rounded-xl border border-slate-200/40">
          {/* View Toggle */}
          <button
            onClick={() => setFilterType('day')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all duration-200 ${
              filterType === 'day' 
                ? 'bg-white text-slate-950 shadow-xs border border-slate-200/10' 
                : 'text-slate-500 hover:text-slate-950 hover:bg-white/40'
            }`}
            id="btn-filter-day"
          >
            Day View
          </button>
          <button
            onClick={() => setFilterType('upcoming')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all duration-200 ${
              filterType === 'upcoming' 
                ? 'bg-white text-slate-950 shadow-xs border border-slate-200/10' 
                : 'text-slate-500 hover:text-slate-950 hover:bg-white/40'
            }`}
            id="btn-filter-upcoming"
          >
            Upcoming View
          </button>
          <button
            onClick={() => setFilterType('all')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all duration-200 ${
              filterType === 'all' 
                ? 'bg-white text-slate-950 shadow-xs border border-slate-200/10' 
                : 'text-slate-500 hover:text-slate-950 hover:bg-white/40'
            }`}
            id="btn-filter-all"
          >
            All Scheduled
          </button>
        </div>

        {/* Day Selector Navigation (only visible in day view) */}
        {filterType === 'day' && (
          <div className="flex items-center justify-between bg-slate-50/80 rounded-xl p-1.5 border border-slate-200/50 min-w-[280px]" id="day-nav-controls">
            <button 
              onClick={() => adjustDate(-1)}
              className="p-1.5 hover:bg-white hover:shadow-xs rounded-lg text-slate-600 hover:text-slate-900 border border-transparent hover:border-slate-200/40 transition-all duration-150"
              title="Previous Day"
              id="btn-prev-day"
            >
              <ChevronLeft size={15} />
            </button>
            <div className="flex flex-col items-center">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-1">
                {formatDateLabel(selectedDate)}
              </span>
              <input 
                type="date" 
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="text-xs font-extrabold text-slate-800 bg-transparent border-none p-0 focus:ring-0 text-center cursor-pointer tracking-tight"
                id="input-selected-date"
              />
            </div>
            <button 
              onClick={() => adjustDate(1)}
              className="p-1.5 hover:bg-white hover:shadow-xs rounded-lg text-slate-600 hover:text-slate-900 border border-transparent hover:border-slate-200/40 transition-all duration-150"
              title="Next Day"
              id="btn-next-day"
            >
              <ChevronRight size={15} />
            </button>
          </div>
        )}

        <button
          onClick={() => setShowAddForm(true)}
          className="flex items-center justify-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-black text-white text-xs font-bold rounded-xl shadow-xs hover:shadow-md hover:shadow-slate-200/50 transition-all duration-200 active:scale-[0.98] border border-slate-950"
          id="btn-open-add-event"
        >
          <Plus size={14} strokeWidth={2.5} />
          <span>Add Task/Event</span>
        </button>
      </div>

      {/* Main List and Form Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="schedule-workspace">
        {/* Events Schedule Column */}
        <div className="lg:col-span-2 space-y-4" id="events-list-column">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-800 flex items-center gap-2" id="header-schedule">
              <Calendar size={18} className="text-slate-500" />
              <span>
                {filterType === 'day' 
                  ? `${formatDateLabel(selectedDate)}'s Schedule` 
                  : filterType === 'upcoming' 
                    ? 'Upcoming Schedule' 
                    : 'All Scheduled Activities'}
              </span>
              <span className="text-xs font-normal text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">
                {filteredEvents.length} {filteredEvents.length === 1 ? 'item' : 'items'}
              </span>
            </h2>
            {filterType === 'day' && (
              <button 
                onClick={setToday}
                className="text-xs text-slate-600 font-bold hover:text-slate-950 hover:underline transition-all"
                id="btn-jump-today"
              >
                Go to Today
              </button>
            )}
          </div>

          <AnimatePresence mode="popLayout">
            {filteredEvents.length === 0 ? (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="flex flex-col items-center justify-center py-16 px-4 bg-white rounded-2xl border border-dashed border-slate-200 text-center space-y-3"
                id="empty-schedule-state"
              >
                <div className="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center text-slate-400">
                  <Calendar size={22} />
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-700">No events found</p>
                  <p className="text-xs text-slate-400 max-w-xs mt-1">
                    {filterType === 'day' 
                      ? "Your day is perfectly clear. Take a rest or log a new task to get ahead of your schedule!"
                      : "There are no activities matching this range. Click the button to add a schedule."}
                  </p>
                </div>
                <button
                  onClick={() => setShowAddForm(true)}
                  className="px-3.5 py-1.5 text-xs font-medium text-emerald-600 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition"
                  id="btn-empty-add"
                >
                  Create an Event
                </button>
              </motion.div>
            ) : (
              <div className="space-y-3" id="schedule-list">
                {filteredEvents.map((event) => {
                  const catStyle = categoryColors[event.category] || categoryColors.other;
                  return (
                    <motion.div
                      key={event.id}
                      layout
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className={`group relative flex flex-col md:flex-row md:items-center justify-between gap-4 p-4.5 rounded-2xl border transition-all duration-300 ${
                        event.completed 
                          ? 'bg-slate-50/40 border-slate-200/35 text-slate-400' 
                          : 'bg-white border-slate-200/60 hover:border-slate-350 shadow-sm hover:shadow-md hover:shadow-slate-100/50'
                      }`}
                      id={`event-card-${event.id}`}
                    >
                      <div className="flex items-start gap-3.5">
                        {/* Completion Checkbox Button */}
                        <button
                          onClick={() => handleToggleComplete(event.id)}
                          className={`mt-1 w-5 h-5 rounded-md border flex items-center justify-center transition-all duration-200 focus:outline-none ${
                            event.completed 
                              ? 'bg-slate-900 border-slate-900 text-white' 
                              : 'bg-white border-slate-200 hover:border-slate-400 text-transparent'
                          }`}
                          id={`btn-complete-event-${event.id}`}
                        >
                          <Check size={11} strokeWidth={3} />
                        </button>

                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            {/* Event Title */}
                            <h3 className={`text-sm font-semibold transition ${
                              event.completed ? 'line-through text-slate-400' : 'text-slate-800'
                            }`} id={`event-title-${event.id}`}>
                              {event.title}
                            </h3>

                            {/* Category Badge */}
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border uppercase tracking-wider ${catStyle.bg} ${catStyle.text} ${catStyle.border}`}>
                              {event.category}
                            </span>

                            {/* Priority Badge */}
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border uppercase tracking-wider ${priorityColors[event.priority]}`}>
                              {event.priority}
                            </span>
                          </div>

                          {/* Time & Date Display */}
                          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 font-medium">
                            <span className="flex items-center gap-1">
                              <Clock size={12} />
                              <span>{event.startTime} - {event.endTime}</span>
                            </span>
                            {filterType !== 'day' && (
                              <span className="flex items-center gap-1 border-l border-slate-200 pl-3">
                                <Calendar size={12} />
                                <span>{event.date}</span>
                              </span>
                            )}
                          </div>

                          {/* Notes */}
                          {event.notes && (
                            <p className={`text-xs mt-1 leading-relaxed ${event.completed ? 'text-slate-300' : 'text-slate-500 bg-slate-50/50 p-2 rounded-lg border border-slate-100'}`}>
                              {event.notes}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Right Actions */}
                      <div className="flex items-center gap-2 self-end md:self-center">
                        <button
                          onClick={() => handleDeleteEvent(event.id)}
                          className="opacity-100 md:opacity-0 group-hover:opacity-100 p-2 hover:bg-rose-50 hover:text-rose-600 rounded-lg text-slate-400 transition-all"
                          title="Delete Event"
                          id={`btn-delete-event-${event.id}`}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </AnimatePresence>
        </div>

        {/* Side Panel: Quick Stats & Mini Form Placeholder */}
        <div className="space-y-6" id="schedule-stats-sidebar">
          {/* Daily Productivity summary */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200/50 shadow-sm hover:shadow-md hover:border-slate-200 transition-all duration-350 space-y-5">
            <h3 className="text-sm font-extrabold text-slate-900 tracking-tight">Productivity Summary</h3>
            
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-slate-50/55 p-4 rounded-xl border border-slate-200/50 text-center">
                <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider">Completed</span>
                <span className="text-2xl font-extrabold text-slate-950 mt-1 block">
                  {events.filter(e => e.date === selectedDate && e.completed).length}
                </span>
              </div>
              <div className="bg-slate-50/55 p-4 rounded-xl border border-slate-200/50 text-center">
                <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider">Pending</span>
                <span className="text-2xl font-extrabold text-slate-850 mt-1 block">
                  {events.filter(e => e.date === selectedDate && !e.completed).length}
                </span>
              </div>
            </div>

            {/* Complete percentage */}
            {events.filter(e => e.date === selectedDate).length > 0 && (
              <div className="space-y-2 pt-1">
                <div className="flex justify-between text-xs font-bold text-slate-500">
                  <span>Day Completion Rate</span>
                  <span className="text-slate-900 font-extrabold">
                    {Math.round(
                      (events.filter(e => e.date === selectedDate && e.completed).length / 
                      events.filter(e => e.date === selectedDate).length) * 100
                    )}%
                  </span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div 
                    className="bg-slate-900 h-full transition-all duration-500 rounded-full" 
                    style={{ 
                      width: `${
                        (events.filter(e => e.date === selectedDate && e.completed).length / 
                        events.filter(e => e.date === selectedDate).length) * 100
                      }%` 
                    }}
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Slide-over Add/Edit Modal */}
      <AnimatePresence>
        {showAddForm && (
          <div className="fixed inset-0 z-50 overflow-y-auto" id="add-event-modal">
            {/* Backdrop */}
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
                className="relative w-full max-w-lg bg-white rounded-2xl shadow-xl border border-slate-200/60 overflow-hidden"
              >
                <div className="px-6 py-4.5 bg-slate-50/80 border-b border-slate-200/50 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-slate-900">
                    <Calendar size={18} className="text-slate-800" />
                    <h3 className="font-extrabold text-sm tracking-tight">Schedule a New Task / Event</h3>
                  </div>
                  <button 
                    onClick={() => setShowAddForm(false)}
                    className="p-1 hover:bg-slate-200/60 text-slate-400 hover:text-slate-600 rounded-lg transition"
                    id="btn-close-modal"
                  >
                    <X size={18} />
                  </button>
                </div>

                <form onSubmit={handleAddEvent} className="p-6 space-y-4">
                  {/* Event Title */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Task or Event Title</label>
                    <input 
                      type="text" 
                      required
                      placeholder="e.g., Doctors Appointment, Buy groceries, Team sync"
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-4 focus:ring-slate-500/5 focus:border-slate-400 transition-all duration-200"
                      id="input-new-event-title"
                    />
                  </div>

                  {/* Date selection */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-1 md:col-span-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Date</label>
                      <input 
                        type="date" 
                        required
                        value={newDate}
                        onChange={(e) => setNewDate(e.target.value)}
                        className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:bg-white focus:ring-4 focus:ring-slate-500/5 focus:border-slate-400 transition-all duration-200"
                        id="input-new-event-date"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Start Time</label>
                      <input 
                        type="time" 
                        required
                        value={newStartTime}
                        onChange={(e) => setNewStartTime(e.target.value)}
                        className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:bg-white focus:ring-4 focus:ring-slate-500/5 focus:border-slate-400 transition-all duration-200"
                        id="input-new-event-start"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">End Time</label>
                      <input 
                        type="time" 
                        required
                        value={newEndTime}
                        onChange={(e) => setNewEndTime(e.target.value)}
                        className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:bg-white focus:ring-4 focus:ring-slate-500/5 focus:border-slate-400 transition-all duration-200"
                        id="input-new-event-end"
                      />
                    </div>
                  </div>

                  {/* Category & Priority selector */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Category</label>
                      <select 
                        value={newCategory}
                        onChange={(e) => setNewCategory(e.target.value as ScheduleEvent['category'])}
                        className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:bg-white focus:ring-4 focus:ring-slate-500/5 focus:border-slate-400 transition-all duration-200 bg-white"
                        id="input-new-event-category"
                      >
                        <option value="personal">Personal</option>
                        <option value="work">Work</option>
                        <option value="health">Health & Gym</option>
                        <option value="education">Education</option>
                        <option value="other">Other</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Priority</label>
                      <select 
                        value={newPriority}
                        onChange={(e) => setNewPriority(e.target.value as ScheduleEvent['priority'])}
                        className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:bg-white focus:ring-4 focus:ring-slate-500/5 focus:border-slate-400 transition-all duration-200 bg-white"
                        id="input-new-event-priority"
                      >
                        <option value="low">Low Priority</option>
                        <option value="medium">Medium Priority</option>
                        <option value="high">High Priority</option>
                      </select>
                    </div>
                  </div>

                  {/* Notes / description */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Notes / Reminders (Optional)</label>
                    <textarea 
                      placeholder="Add descriptions or helpful reminders for this task..."
                      value={newNotes}
                      onChange={(e) => setNewNotes(e.target.value)}
                      rows={3}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-4 focus:ring-slate-500/5 focus:border-slate-400 transition-all duration-200 resize-none"
                      id="input-new-event-notes"
                    />
                  </div>

                  {/* Buttons */}
                  <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-150">
                    <button 
                      type="button"
                      onClick={() => setShowAddForm(false)}
                      className="px-4 py-2 bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-bold rounded-xl transition duration-200"
                      id="btn-cancel-modal"
                    >
                      Cancel
                    </button>
                    <button 
                      type="submit"
                      className="px-5 py-2 bg-slate-900 hover:bg-black text-white text-xs font-bold rounded-xl shadow-xs hover:shadow-md transition duration-200 active:scale-[0.98]"
                      id="btn-submit-modal"
                    >
                      Save Schedule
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
