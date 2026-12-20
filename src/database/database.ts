import SQLite from 'react-native-sqlite-storage';
import {Budget, Calculation, Category, Expense, ExpenseInput, Profile} from '../types';
import {localDate} from '../utils/finance';

SQLite.enablePromise(true);
type DB = SQLite.SQLiteDatabase;
let connection: Promise<DB> | undefined;
export type OnboardingStage = 'welcome' | 'guide' | 'complete';
const defaults: [string,string,string][] = [
  ['Food','🍽','#F19A57'],['Groceries','🛒','#69A87B'],['Vegetables','🥬','#70B66A'],
  ['Transportation','🚕','#6199C5'],['Shopping','🛍','#B47CC8'],['House Rent','🏠','#7B8BC8'],
  ['Electricity','⚡','#E7B94C'],['Gas','🔥','#E28B5F'],['Internet','🌐','#69AFC1'],
  ['Mobile Recharge','📱','#74A3D4'],['Medical','💊','#D97982'],['Education','📚','#8C91D1'],
  ['Entertainment','🎬','#B483B9'],['Travel','✈️','#5BB9AE'],['Family','👪','#D29792'],
  ['EMI','💳','#8B9AAA'],['Other','◈','#9EA9A5'],
];
const db = () => connection ?? (connection = SQLite.openDatabase({name: 'mybudget.db', location: 'default'}));
export async function query<T>(sql: string, params: (string | number | null)[] = []): Promise<T[]> {
  const result = await (await db()).executeSql(sql, params);
  const rows: T[] = []; for (let i = 0; i < result[0].rows.length; i++) rows.push(result[0].rows.item(i)); return rows;
}
export async function run(sql: string, params: (string | number | null)[] = []) { return (await (await db()).executeSql(sql, params))[0]; }
export async function transaction(work: (tx: SQLite.Transaction) => void): Promise<void> { await (await db()).transaction(work); }
export async function initializeDatabase() {
  await run('PRAGMA foreign_keys = ON');
  await run('CREATE TABLE IF NOT EXISTS migrations (version INTEGER PRIMARY KEY)');
  const versions = await query<{version:number}>('SELECT version FROM migrations');
  const freshInstall = !versions.some(v => v.version === 1);
  if (freshInstall) {
    await transaction(tx => {
      tx.executeSql('CREATE TABLE categories (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL COLLATE NOCASE UNIQUE, icon TEXT NOT NULL, color TEXT NOT NULL, isDefault INTEGER NOT NULL DEFAULT 0, isArchived INTEGER NOT NULL DEFAULT 0, createdAt TEXT NOT NULL, updatedAt TEXT NOT NULL)');
      tx.executeSql("CREATE TABLE expenses (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, amountInMinorUnits INTEGER NOT NULL CHECK(amountInMinorUnits > 0), categoryId INTEGER NOT NULL REFERENCES categories(id) ON DELETE RESTRICT, expenseDate TEXT NOT NULL, paymentMethod TEXT NOT NULL CHECK(paymentMethod IN ('Cash','UPI','Card','Other')), notes TEXT NOT NULL DEFAULT '', createdAt TEXT NOT NULL, updatedAt TEXT NOT NULL)");
      tx.executeSql("CREATE TABLE budgets (id INTEGER PRIMARY KEY AUTOINCREMENT, budgetType TEXT NOT NULL CHECK(budgetType IN ('daily','weekly','monthly','category')), categoryId INTEGER REFERENCES categories(id) ON DELETE RESTRICT, amountInMinorUnits INTEGER NOT NULL CHECK(amountInMinorUnits > 0), effectiveDate TEXT NOT NULL, createdAt TEXT NOT NULL, updatedAt TEXT NOT NULL)");
      tx.executeSql("CREATE TABLE profile (id INTEGER PRIMARY KEY CHECK(id = 1), name TEXT NOT NULL, profileImagePath TEXT, currency TEXT NOT NULL DEFAULT 'INR', dateFormat TEXT NOT NULL DEFAULT 'DD/MM/YYYY', theme TEXT NOT NULL DEFAULT 'system', createdAt TEXT NOT NULL, updatedAt TEXT NOT NULL)");
      tx.executeSql('CREATE TABLE calculator_history (id INTEGER PRIMARY KEY AUTOINCREMENT, expression TEXT NOT NULL, result REAL NOT NULL, createdAt TEXT NOT NULL)');
      tx.executeSql('CREATE INDEX expenses_date_idx ON expenses(expenseDate DESC, id DESC)');
      tx.executeSql('CREATE INDEX expenses_category_date_idx ON expenses(categoryId, expenseDate)');
      tx.executeSql('CREATE UNIQUE INDEX budgets_unique_idx ON budgets(budgetType, IFNULL(categoryId, 0))');
      const now = new Date().toISOString();
      defaults.forEach(([name,icon,color]) => tx.executeSql('INSERT INTO categories(name,icon,color,isDefault,createdAt,updatedAt) VALUES(?,?,?,1,?,?)',[name,icon,color,now,now]));
      tx.executeSql('INSERT INTO profile(id,name,currency,dateFormat,theme,createdAt,updatedAt) VALUES(1,?,?,?,?,?,?)',['','INR','DD/MM/YYYY','system',now,now]);
      tx.executeSql('INSERT INTO migrations(version) VALUES(1)');
    });
  }
  if (!versions.some(v => v.version === 2)) {
    const needsSetup = freshInstall || !(await getProfile()).name.trim();
    await transaction(tx => {
      tx.executeSql('CREATE TABLE app_settings (key TEXT PRIMARY KEY, value TEXT NOT NULL)');
      tx.executeSql('INSERT INTO app_settings(key,value) VALUES(?,?)',['onboarding_stage',needsSetup ? 'welcome' : 'complete']);
      tx.executeSql('INSERT INTO migrations(version) VALUES(2)');
    });
  }
}
const expenseSelect = 'SELECT e.*, c.name AS categoryName, c.icon AS categoryIcon, c.color AS categoryColor FROM expenses e JOIN categories c ON c.id=e.categoryId';
export const getExpenses = () => query<Expense>(`${expenseSelect} ORDER BY e.expenseDate DESC, e.createdAt DESC, e.id DESC`);
export const getCategories = () => query<Category>('SELECT * FROM categories ORDER BY isArchived, id');
export const getBudgets = () => query<Budget>('SELECT * FROM budgets');
export const getProfile = async () => (await query<Profile>('SELECT * FROM profile WHERE id=1'))[0];
export const getHistory = () => query<Calculation>('SELECT * FROM calculator_history ORDER BY id DESC');
export async function getOnboardingStage(): Promise<OnboardingStage> {
  const rows = await query<{value: OnboardingStage}>("SELECT value FROM app_settings WHERE key='onboarding_stage'");
  return rows[0]?.value || 'welcome';
}
export const setOnboardingStage = (stage: OnboardingStage) => run("UPDATE app_settings SET value=? WHERE key='onboarding_stage'",[stage]);
export async function saveExpense(value: ExpenseInput, id?: number) {
  const now = new Date().toISOString();
  if (id) await run('UPDATE expenses SET name=?,amountInMinorUnits=?,categoryId=?,expenseDate=?,paymentMethod=?,notes=?,updatedAt=? WHERE id=?',[value.name,value.amountInMinorUnits,value.categoryId,value.expenseDate,value.paymentMethod,value.notes,now,id]);
  else await run('INSERT INTO expenses(name,amountInMinorUnits,categoryId,expenseDate,paymentMethod,notes,createdAt,updatedAt) VALUES(?,?,?,?,?,?,?,?)',[value.name,value.amountInMinorUnits,value.categoryId,value.expenseDate,value.paymentMethod,value.notes,now,now]);
}
export const deleteExpense = (id: number) => run('DELETE FROM expenses WHERE id=?',[id]);
export async function saveCategory(name: string, icon: string, color: string, id?: number) { const now = new Date().toISOString(); if (id) await run('UPDATE categories SET name=?,icon=?,color=?,updatedAt=? WHERE id=?',[name,icon,color,now,id]); else await run('INSERT INTO categories(name,icon,color,createdAt,updatedAt) VALUES(?,?,?,?,?)',[name,icon,color,now,now]); }
export async function removeCategory(id: number, moveTo?: number) { await transaction(tx => { if (moveTo) tx.executeSql('UPDATE expenses SET categoryId=? WHERE categoryId=?',[moveTo,id]); tx.executeSql(moveTo ? 'DELETE FROM categories WHERE id=?' : 'UPDATE categories SET isArchived=1 WHERE id=?',[id]); }); }
export const deleteCategory = (id: number) => run('DELETE FROM categories WHERE id=?', [id]);
export const restoreCategory = (id: number) => run('UPDATE categories SET isArchived=0 WHERE id=?', [id]);
export async function saveBudget(type: Budget['budgetType'], amount: number, categoryId?: number) { const now = new Date().toISOString(); await transaction(tx => { tx.executeSql('DELETE FROM budgets WHERE budgetType=? AND IFNULL(categoryId,0)=?', [type,categoryId || 0]); tx.executeSql('INSERT INTO budgets(budgetType,categoryId,amountInMinorUnits,effectiveDate,createdAt,updatedAt) VALUES(?,?,?,?,?,?)',[type,categoryId || null,amount,localDate(),now,now]); }); }
export const deleteBudget = (id: number) => run('DELETE FROM budgets WHERE id=?',[id]);
export async function saveProfile(value: Partial<Pick<Profile,'name'|'profileImagePath'|'currency'|'dateFormat'|'theme'>>) { const fields = Object.keys(value); if (!fields.length) return; await run(`UPDATE profile SET ${fields.map(f => `${f}=?`).join(',')},updatedAt=? WHERE id=1`,[...(Object.values(value) as (string|null)[]),new Date().toISOString()]); }
export const saveCalculation = (expression: string, result: number) => run('INSERT INTO calculator_history(expression,result,createdAt) VALUES(?,?,?)',[expression,result,new Date().toISOString()]);
export async function resetData() { await transaction(tx => { tx.executeSql('DELETE FROM expenses'); tx.executeSql('DELETE FROM budgets'); tx.executeSql('DELETE FROM calculator_history'); tx.executeSql('DELETE FROM categories WHERE isDefault=0'); tx.executeSql('UPDATE categories SET isArchived=0'); tx.executeSql("UPDATE profile SET name='',profileImagePath=NULL,currency='INR',dateFormat='DD/MM/YYYY',theme='system'"); tx.executeSql("UPDATE app_settings SET value='welcome' WHERE key='onboarding_stage'"); }); }
