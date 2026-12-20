import {useColorScheme} from 'react-native';
import {useBudgetStore} from '../store/budgetStore';
export const colors = {
  light: {background:'#F6F8F5',card:'#FFFFFF',text:'#18322E',muted:'#7B918B',primary:'#167D6B',soft:'#E8F5EF',border:'#E9EFEC',expense:'#D45458',orange:'#E59639'},
  dark: {background:'#0E1A1B',card:'#172829',text:'#F1F7F3',muted:'#A4BAB4',primary:'#64C6A9',soft:'#24433C',border:'#2C4540',expense:'#FF8182',orange:'#F5AD58'},
};
export function usePalette() {const setting = useBudgetStore(s => s.profile?.theme); const system = useColorScheme(); return setting === 'dark' || (setting === 'system' && system === 'dark') ? colors.dark : colors.light;}
