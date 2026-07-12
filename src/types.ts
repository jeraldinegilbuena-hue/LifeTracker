export interface ScheduleEvent {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:MM
  endTime: string; // HH:MM
  category: 'work' | 'personal' | 'health' | 'education' | 'other';
  priority: 'low' | 'medium' | 'high';
  completed: boolean;
  notes?: string;
}

export interface ShoppingItem {
  id: string;
  name: string;
  category: 'groceries' | 'personal' | 'electronics' | 'clothing' | 'home' | 'other';
  estimatedCost: number;
  quantity: number;
  purchased: boolean;
  notes?: string;
}

export interface Expense {
  id: string;
  title: string;
  amount: number;
  category: 'food' | 'rent' | 'utilities' | 'entertainment' | 'transport' | 'shopping' | 'health' | 'other';
  date: string; // YYYY-MM-DD
  paymentMethod: 'cash' | 'card' | 'transfer' | 'other';
  notes?: string;
}

export interface MonthlyBudget {
  category: string;
  limit: number;
}
