import { ScheduleEvent, ShoppingItem, Expense, MonthlyBudget } from '../types';

const STORAGE_KEYS = {
  SCHEDULE: 'sb_schedule',
  SHOPPING: 'sb_shopping',
  EXPENSES: 'sb_expenses',
  BUDGETS: 'sb_budgets',
};

// Helper to get relative date strings for mock data
const getRelativeDate = (offsetDays: number): string => {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  return date.toISOString().split('T')[0];
};

const DEFAULT_EVENTS: ScheduleEvent[] = [
  {
    id: 'e1',
    title: 'Morning Yoga Session',
    date: getRelativeDate(0),
    startTime: '07:00',
    endTime: '08:00',
    category: 'health',
    priority: 'medium',
    completed: true,
    notes: 'Focus on breathing and stretching.',
  },
  {
    id: 'e2',
    title: 'Weekly Budget Planning',
    date: getRelativeDate(0),
    startTime: '10:00',
    endTime: '11:00',
    category: 'work',
    priority: 'high',
    completed: false,
    notes: 'Review monthly targets and upcoming subscription renewals.',
  },
  {
    id: 'e3',
    title: 'Buy Groceries',
    date: getRelativeDate(0),
    startTime: '16:30',
    endTime: '17:30',
    category: 'personal',
    priority: 'medium',
    completed: false,
    notes: 'Pick up items on the shopping list.',
  },
  {
    id: 'e4',
    title: 'Dentist Checkup',
    date: getRelativeDate(1),
    startTime: '14:00',
    endTime: '15:00',
    category: 'health',
    priority: 'high',
    completed: false,
  },
  {
    id: 'e5',
    title: 'Intro to React Native Course',
    date: getRelativeDate(-1),
    startTime: '19:00',
    endTime: '20:30',
    category: 'education',
    priority: 'low',
    completed: true,
  },
];

const DEFAULT_SHOPPING: ShoppingItem[] = [
  {
    id: 's1',
    name: 'Organic Avocados',
    category: 'groceries',
    estimatedCost: 6.5,
    quantity: 3,
    purchased: false,
    notes: 'Check for slightly soft ones.',
  },
  {
    id: 's2',
    name: 'Whole Milk',
    category: 'groceries',
    estimatedCost: 4.2,
    quantity: 1,
    purchased: true,
  },
  {
    id: 's3',
    name: 'Wireless Mouse',
    category: 'electronics',
    estimatedCost: 35.0,
    quantity: 1,
    purchased: false,
    notes: 'For the laptop setup.',
  },
  {
    id: 's4',
    name: 'Cotton Socks Pack',
    category: 'clothing',
    estimatedCost: 12.0,
    quantity: 1,
    purchased: false,
  },
  {
    id: 's5',
    name: 'Dishwashing Soap',
    category: 'home',
    estimatedCost: 5.8,
    quantity: 2,
    purchased: true,
  },
];

const DEFAULT_EXPENSES: Expense[] = [
  {
    id: 'ex1',
    title: 'Monthly Rent',
    amount: 1200,
    category: 'rent',
    date: getRelativeDate(-5),
    paymentMethod: 'transfer',
  },
  {
    id: 'ex2',
    title: 'Supermarket Groceries',
    amount: 54.8,
    category: 'food',
    date: getRelativeDate(-4),
    paymentMethod: 'card',
  },
  {
    id: 'ex3',
    title: 'Electricity & Gas Bill',
    amount: 85.0,
    category: 'utilities',
    date: getRelativeDate(-3),
    paymentMethod: 'card',
  },
  {
    id: 'ex4',
    title: 'Gasoline refill',
    amount: 45.0,
    category: 'transport',
    date: getRelativeDate(-2),
    paymentMethod: 'card',
  },
  {
    id: 'ex5',
    title: 'Local Diner Lunch',
    amount: 18.5,
    category: 'food',
    date: getRelativeDate(-1),
    paymentMethod: 'cash',
  },
  {
    id: 'ex6',
    title: 'Streaming Subscriptions',
    amount: 14.99,
    category: 'entertainment',
    date: getRelativeDate(0),
    paymentMethod: 'card',
    notes: 'Monthly renewal.',
  },
];

const DEFAULT_BUDGETS: MonthlyBudget[] = [
  { category: 'food', limit: 400 },
  { category: 'rent', limit: 1200 },
  { category: 'utilities', limit: 150 },
  { category: 'entertainment', limit: 150 },
  { category: 'transport', limit: 120 },
  { category: 'shopping', limit: 250 },
  { category: 'health', limit: 100 },
  { category: 'other', limit: 100 },
];

export const loadFromStorage = {
  schedule: (): ScheduleEvent[] => {
    const data = localStorage.getItem(STORAGE_KEYS.SCHEDULE);
    if (!data) {
      localStorage.setItem(STORAGE_KEYS.SCHEDULE, JSON.stringify(DEFAULT_EVENTS));
      return DEFAULT_EVENTS;
    }
    return JSON.parse(data);
  },
  shopping: (): ShoppingItem[] => {
    const data = localStorage.getItem(STORAGE_KEYS.SHOPPING);
    if (!data) {
      localStorage.setItem(STORAGE_KEYS.SHOPPING, JSON.stringify(DEFAULT_SHOPPING));
      return DEFAULT_SHOPPING;
    }
    return JSON.parse(data);
  },
  expenses: (): Expense[] => {
    const data = localStorage.getItem(STORAGE_KEYS.EXPENSES);
    if (!data) {
      localStorage.setItem(STORAGE_KEYS.EXPENSES, JSON.stringify(DEFAULT_EXPENSES));
      return DEFAULT_EXPENSES;
    }
    return JSON.parse(data);
  },
  budgets: (): MonthlyBudget[] => {
    const data = localStorage.getItem(STORAGE_KEYS.BUDGETS);
    if (!data) {
      localStorage.setItem(STORAGE_KEYS.BUDGETS, JSON.stringify(DEFAULT_BUDGETS));
      return DEFAULT_BUDGETS;
    }
    return JSON.parse(data);
  },
};

export const saveToStorage = {
  schedule: (data: ScheduleEvent[]) => {
    localStorage.setItem(STORAGE_KEYS.SCHEDULE, JSON.stringify(data));
  },
  shopping: (data: ShoppingItem[]) => {
    localStorage.setItem(STORAGE_KEYS.SHOPPING, JSON.stringify(data));
  },
  expenses: (data: Expense[]) => {
    localStorage.setItem(STORAGE_KEYS.EXPENSES, JSON.stringify(data));
  },
  budgets: (data: MonthlyBudget[]) => {
    localStorage.setItem(STORAGE_KEYS.BUDGETS, JSON.stringify(data));
  },
};
