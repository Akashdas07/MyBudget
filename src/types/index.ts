export type PaymentMethod = 'Cash' | 'UPI' | 'Card' | 'Other';
export type BudgetType = 'daily' | 'weekly' | 'monthly' | 'category';
export type ThemeMode = 'light' | 'dark' | 'system';
export interface Category {id: number; name: string; icon: string; color: string; isDefault: number; isArchived: number; createdAt: string; updatedAt: string}
export interface Expense {id: number; name: string; amountInMinorUnits: number; categoryId: number; expenseDate: string; paymentMethod: PaymentMethod; notes: string; createdAt: string; updatedAt: string; categoryName: string; categoryIcon: string; categoryColor: string}
export interface Budget {id: number; budgetType: BudgetType; categoryId: number | null; amountInMinorUnits: number; effectiveDate: string; createdAt: string; updatedAt: string}
export interface Profile {id: number; name: string; profileImagePath: string | null; currency: string; dateFormat: string; theme: ThemeMode; createdAt: string; updatedAt: string}
export interface Calculation {id: number; expression: string; result: number; createdAt: string}
export type ExpenseInput = Pick<Expense, 'name' | 'amountInMinorUnits' | 'categoryId' | 'expenseDate' | 'paymentMethod' | 'notes'>;
