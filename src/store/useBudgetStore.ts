import { create } from "zustand";
import { fetchExpensesDB, saveExpenseDB, deleteExpenseDB } from "../db/database";

interface Expense {
  id: number;
  amount: number;
  category: string;
  date: string;
  note: string;
}

interface BudgetState {
  expenses: Expense[];
  loadExpenses: () => Promise<void>;
  addExpense: (amount: number, category: string, note: string, date: Date) => Promise<void>;
  deleteExpense: (id: number) => Promise<void>;
}

export const useBudgetStore = create<BudgetState>((set) => ({
  expenses: [],

  fetchExpenses: async () => {
    try {
      // Replace with your actual SQLite 'SELECT *' logic
      const data = await db.executeSql("SELECT * FROM expenses"); 
      set({ expenses: data });
    } catch (error) {
      console.error(error);
    }
  },
  
  loadExpenses: async () => {
    const data = await fetchExpensesDB();
    set({ expenses: data });
  },
  addExpense: async (amount, category, note, date) => {
    await saveExpenseDB(amount, category, note, date.toISOString());
    const data = await fetchExpensesDB();
    set({ expenses: data });
  },
  deleteExpense: async (id) => {
    await deleteExpenseDB(id);
    const data = await fetchExpensesDB();
    set({ expenses: data });
  },
}));