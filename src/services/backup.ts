import {Share} from 'react-native';
import {Budget, Calculation, Category, Expense, Profile} from '../types';
import {getBudgets, getCategories, getExpenses, getHistory, getProfile, transaction} from '../database/database';

export type Backup = {format:'mybudget-backup';version:1;exportedAt:string;categories:Category[];expenses:Expense[];budgets:Budget[];profile:Profile;history:Calculation[]};
export async function createBackup():Promise<Backup>{const [categories,expenses,budgets,profile,history]=await Promise.all([getCategories(),getExpenses(),getBudgets(),getProfile(),getHistory()]);return {format:'mybudget-backup',version:1,exportedAt:new Date().toISOString(),categories,expenses,budgets,profile,history};}
export async function shareBackup(){await Share.share({title:'My Budget backup',message:JSON.stringify(await createBackup())});}
export async function shareCsv(from?:string,to?:string){let expenses=await getExpenses();if(from&&to)expenses=expenses.filter(e=>e.expenseDate>=from&&e.expenseDate<=to);const escape=(v:unknown)=>`"${String(v??'').replace(/"/g,'""')}"`;const lines=[['Date','Name','Category','Amount (INR)','Payment','Notes'].map(escape).join(','),...expenses.map(e=>[e.expenseDate,e.name,e.categoryName,(e.amountInMinorUnits/100).toFixed(2),e.paymentMethod,e.notes].map(escape).join(','))];await Share.share({title:'My Budget expenses CSV',message:lines.join('\n')});}
export function validateBackup(raw:string):Backup {const b=JSON.parse(raw) as Backup;if(b?.format!=='mybudget-backup'||b.version!==1||!Array.isArray(b.categories)||!Array.isArray(b.expenses)||!Array.isArray(b.budgets)||!b.profile||!Array.isArray(b.history))throw new Error('This is not a valid My Budget backup.');
  const ids=new Set<number>();for(const c of b.categories){if(!Number.isInteger(c.id)||!c.name||!c.icon||!c.color||ids.has(c.id))throw new Error('Invalid categories in backup.');ids.add(c.id);}
  for(const e of b.expenses){if(!Number.isInteger(e.id)||!e.name||!Number.isSafeInteger(e.amountInMinorUnits)||e.amountInMinorUnits<=0||!ids.has(e.categoryId)||!/^\d{4}-\d{2}-\d{2}$/.test(e.expenseDate)||!['Cash','UPI','Card','Other'].includes(e.paymentMethod))throw new Error('Invalid expenses in backup.');}
  for(const budget of b.budgets){if(!Number.isSafeInteger(budget.amountInMinorUnits)||budget.amountInMinorUnits<=0||!['daily','weekly','monthly','category'].includes(budget.budgetType)||budget.categoryId&&!ids.has(budget.categoryId))throw new Error('Invalid budgets in backup.');}
  return b;}
export async function restoreBackup(backup:Backup){await transaction(tx=>{
  tx.executeSql('DELETE FROM expenses');tx.executeSql('DELETE FROM budgets');tx.executeSql('DELETE FROM calculator_history');tx.executeSql('DELETE FROM categories');
  backup.categories.forEach(c=>tx.executeSql('INSERT INTO categories(id,name,icon,color,isDefault,isArchived,createdAt,updatedAt) VALUES(?,?,?,?,?,?,?,?)',[c.id,c.name,c.icon,c.color,c.isDefault,c.isArchived,c.createdAt,c.updatedAt]));
  backup.expenses.forEach(e=>tx.executeSql('INSERT INTO expenses(id,name,amountInMinorUnits,categoryId,expenseDate,paymentMethod,notes,createdAt,updatedAt) VALUES(?,?,?,?,?,?,?,?,?)',[e.id,e.name,e.amountInMinorUnits,e.categoryId,e.expenseDate,e.paymentMethod,e.notes,e.createdAt,e.updatedAt]));
  backup.budgets.forEach(b=>tx.executeSql('INSERT INTO budgets(id,budgetType,categoryId,amountInMinorUnits,effectiveDate,createdAt,updatedAt) VALUES(?,?,?,?,?,?,?)',[b.id,b.budgetType,b.categoryId,b.amountInMinorUnits,b.effectiveDate,b.createdAt,b.updatedAt]));
  backup.history.forEach(h=>tx.executeSql('INSERT INTO calculator_history(id,expression,result,createdAt) VALUES(?,?,?,?)',[h.id,h.expression,h.result,h.createdAt]));
  const p=backup.profile;tx.executeSql('UPDATE profile SET name=?,profileImagePath=?,currency=?,dateFormat=?,theme=?,createdAt=?,updatedAt=? WHERE id=1',[p.name,p.profileImagePath,p.currency,p.dateFormat,p.theme,p.createdAt,p.updatedAt]);
});}
