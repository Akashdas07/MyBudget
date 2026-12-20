import React, {useRef, useState} from 'react';
import {Alert, Text} from 'react-native';
import {useAppNav} from '../navigation/Navigation';
import {useBudgetStore} from '../store/budgetStore';
import {usePalette} from '../theme/theme';
import {Button, Chips, DateField, Field, Page} from '../components/UI';
import {localDate, parseMoney} from '../utils/finance';
import {deleteExpense, getCategories, saveCategory, saveExpense} from '../database/database';
import {PaymentMethod} from '../types';
import {CategoryDropdown} from '../components/CategoryDropdown';
import {CategoryEditorSheet} from '../components/CategoryEditorSheet';

export function ExpenseFormScreen({id,amount}: {id?:number;amount?:number}) {
  const nav=useAppNav();const p=usePalette();const {expenses,categories,refresh}=useBudgetStore();const existing=expenses.find(e=>e.id===id);
  const [name,setName]=useState(existing?.name || '');const [price,setPrice]=useState(existing?String(existing.amountInMinorUnits/100):amount?String(amount):'');
  const [date,setDate]=useState(existing?.expenseDate || localDate());const [categoryId,setCategoryId]=useState(existing?.categoryId || categories.find(c=>!c.isArchived)?.id || 0);
  const [payment,setPayment]=useState<PaymentMethod>(existing?.paymentMethod || 'Cash');const [notes,setNotes]=useState(existing?.notes || '');
  const [newCategory,setNewCategory]=useState(false);const saving=useRef(false);const [busy,setBusy]=useState(false);
  async function createCategory(categoryName:string,categoryIcon:string,categoryColor:string){await saveCategory(categoryName,categoryIcon,categoryColor);await refresh();const all=await getCategories();const created=all.find(c=>c.name.toLowerCase()===categoryName.toLowerCase());if(created)setCategoryId(created.id);}
  async function save(){if(saving.current)return;const minor=parseMoney(price);if(!name.trim())return Alert.alert('Expense name is required');if(!minor)return Alert.alert('Enter a valid amount greater than zero');if(!categoryId)return Alert.alert('Choose a category');saving.current=true;setBusy(true);try{await saveExpense({name:name.trim(),amountInMinorUnits:minor,categoryId,expenseDate:date,paymentMethod:payment,notes:notes.trim()},id);await refresh();Alert.alert(id?'Expense updated':'Expense saved');nav.back();}catch(e){Alert.alert('Could not save expense',String(e));}finally{saving.current=false;setBusy(false);}}
  return <><Page><Field label="Expense name *" value={name} onChangeText={setName} placeholder="e.g. Lunch"/><Field label="Paid price *" value={price} onChangeText={setPrice} keyboardType="decimal-pad" placeholder="₹ 0.00"/><DateField label="Expense date" value={date} onChange={setDate}/><CategoryDropdown categories={categories} value={categoryId} onChange={setCategoryId} onCreate={()=>setNewCategory(true)}/>
    <Text style={{color:p.muted,fontWeight:'800',marginTop:20,marginBottom:8}}>Payment method</Text><Chips options={(['Cash','UPI','Card','Other'] as PaymentMethod[]).map(v=>({label:v,value:v}))} value={payment} onChange={setPayment}/><Field label="Notes" value={notes} onChangeText={setNotes} multiline placeholder="Optional note"/><Button title={busy?'Saving…':id?'Update Expense':'Save Expense'} onPress={save} disabled={busy}/><Button title="Cancel" secondary onPress={nav.back}/>{id && <Button title="Delete Expense" secondary onPress={()=>Alert.alert('Delete expense?',name,[{text:'Cancel'},{text:'Delete',style:'destructive',onPress:async()=>{await deleteExpense(id);await refresh();nav.back();}}])}/>}</Page>
    <CategoryEditorSheet visible={newCategory} onClose={()=>setNewCategory(false)} onSave={createCategory}/>
  </>;
}
export {AllExpensesScreen} from './AllExpenses';
