import {create} from 'zustand';
import * as database from '../database/database';
import {OnboardingStage} from '../database/database';
import {Budget, Calculation, Category, Expense, Profile} from '../types';
import {configureLocale} from '../utils/finance';
interface State {ready: boolean; error: string | null; expenses: Expense[]; categories: Category[]; budgets: Budget[]; profile: Profile | null; history: Calculation[]; onboardingStage: OnboardingStage; guideOpen: boolean; initialize: () => Promise<void>; refresh: () => Promise<void>; setOnboardingStage: (stage: OnboardingStage) => Promise<void>; openGuide: () => void; closeGuide: () => void}
export const useBudgetStore = create<State>((set,get) => ({
  ready: false, error: null, expenses: [], categories: [], budgets: [], profile: null, history: [], onboardingStage: 'complete', guideOpen: false,
  initialize: async () => { try { await database.initializeDatabase(); await get().refresh(); set({ready:true,error:null}); } catch (e) { set({error: String(e)}); } },
  refresh: async () => { const [expenses,categories,budgets,profile,history,onboardingStage] = await Promise.all([database.getExpenses(),database.getCategories(),database.getBudgets(),database.getProfile(),database.getHistory(),database.getOnboardingStage()]); configureLocale(profile.currency,profile.dateFormat); set({expenses,categories,budgets,profile,history,onboardingStage}); },
  setOnboardingStage: async stage => { await database.setOnboardingStage(stage); set({onboardingStage:stage}); },
  openGuide: () => set({guideOpen:true}),
  closeGuide: () => set({guideOpen:false}),
}));
