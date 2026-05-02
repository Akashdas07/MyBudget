import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Alert,
  Modal,
  Platform,
  Dimensions,
  ScrollView
} from "react-native";
import DateTimePicker, { DateTimePickerEvent } from "@react-native-community/datetimepicker";
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronRight,
  Pill,
  Shirt,
  ShoppingCart,
  Smartphone,
  Trash2,
  Wallet,
  XCircle,
  CalendarDays,
} from "lucide-react-native";
import { useBudgetStore } from "../store/useBudgetStore";

const { width } = Dimensions.get("window");

// --- CONFIGURATION ---
const ICON_MAP: any = {
  Groceries: { icon: ShoppingCart, color: "#4CAF50" },
  Medicine: { icon: Pill, color: "#F44336" },
  Clothing: { icon: Shirt, color: "#2196F3" },
  Appliances: { icon: Smartphone, color: "#FF9800" },
  Daily: { icon: Wallet, color: "#9C27B0" },
};

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

export const ExpenseList = () => {
  const expenses = useBudgetStore((state) => state.expenses);
  const deleteExpense = useBudgetStore((state) => state.deleteExpense);

  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);
  const [selectedMonth, setSelectedMonth] = useState<number | null>(new Date().getMonth());
  const [showMonthModal, setShowMonthModal] = useState(false);

  // --- FILTER STATES ---
  const [fromDate, setFromDate] = useState<Date | null>(null);
  const [toDate, setToDate] = useState<Date | null>(null);
  const [pickerMode, setPickerMode] = useState<"from" | "to" | null>(null);

  // --- DATE PICKER LOGIC ---
  const handleDateChange = (event: DateTimePickerEvent, selectedDate?: Date) => {
    // Android dismisses automatically when 'Cancel' is pressed
    if (event.type === "dismissed") {
      setPickerMode(null);
      return;
    }

    if (selectedDate) {
      if (pickerMode === "from") {
        setFromDate(selectedDate);
        // If start date is now after end date, reset end date
        if (toDate && selectedDate > toDate) setToDate(null);
      } else {
        if (fromDate && selectedDate < fromDate) {
          Alert.alert("Invalid Selection", "End date cannot be earlier than start date.");
        } else {
          setToDate(selectedDate);
        }
      }
      setSelectedMonth(null); // Clear month filter if custom range is set
    }
    setPickerMode(null);
  };

  // --- FILTERING & GROUPING ENGINE ---
  const filteredAndGrouped = Object.values(
    expenses
      .filter((item) => {
        const itemDate = new Date(item.date);
        
        // Priority 1: Custom Date Range
        if (fromDate || toDate) {
          const start = fromDate ? new Date(fromDate).setHours(0, 0, 0, 0) : -Infinity;
          const end = toDate ? new Date(toDate).setHours(23, 59, 59, 999) : Infinity;
          return itemDate.getTime() >= start && itemDate.getTime() <= end;
        }
        
        // Priority 2: Month Filter
        return selectedMonth !== null ? itemDate.getMonth() === selectedMonth : true;
      })
      .reduce((acc: any, current) => {
        if (!acc[current.category]) {
          acc[current.category] = { category: current.category, list: [], total: 0 };
        }
        acc[current.category].list.push(current);
        acc[current.category].total += current.amount;
        return acc;
      }, {})
  ).sort((a: any, b: any) => b.total - a.total);

  const confirmDelete = (id: number) => {
    Alert.alert("Delete", "Remove this expense?", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: () => deleteExpense(id) },
    ]);
  };

  return (
    <View style={styles.container}>
      <Text style={{fontSize: 16, fontWeight: '600'}}>Expenses List -</Text>
      {/* 1. TOP HEADER: MONTH SELECTOR */}
      <TouchableOpacity
        style={styles.monthTrigger}
        onPress={() => setShowMonthModal(true)}
      >
        <CalendarDays size={20} color="#0072CE" style={{ marginRight: 8 }} />
        <Text style={styles.monthText}>
          {selectedMonth !== null ? `${MONTHS[selectedMonth]} 2026` : "Custom Range"}
        </Text>
        <ChevronDown size={18} color="#64748B" />
      </TouchableOpacity>

      {/* 2. RANGE SELECTOR BAR */}
      <View style={styles.rangeContainer}>
        <TouchableOpacity
          style={[styles.rangeBtn, fromDate && styles.activeRange]}
          onPress={() => setPickerMode("from")}
        >
          <Text style={styles.rangeLabel}>START DATE</Text>
          <Text style={styles.rangeValue}>{fromDate ? fromDate.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }) : "Set Date"}</Text>
        </TouchableOpacity>

        <ArrowRight size={16} color="#CBD5E1" />

        <TouchableOpacity
          style={[styles.rangeBtn, toDate && styles.activeRange]}
          onPress={() => setPickerMode("to")}
        >
          <Text style={styles.rangeLabel}>END DATE</Text>
          <Text style={styles.rangeValue}>{toDate ? toDate.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }) : "Set Date"}</Text>
        </TouchableOpacity>

        {(fromDate || toDate) && (
          <TouchableOpacity 
            style={styles.clearBtn} 
            onPress={() => { setFromDate(null); setToDate(null); setSelectedMonth(new Date().getMonth()); }}
          >
            <XCircle size={22} color="#EF4444" />
          </TouchableOpacity>
        )}
      </View>

      {/* 3. NATIVE DATE PICKER (Rendered outside of any Modal) */}
      {!!pickerMode && (
        <DateTimePicker
          value={pickerMode === "from" ? (fromDate || new Date()) : (toDate || new Date())}
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={handleDateChange}
        />
      )}

      {/* 4. EXPENSE GROUPS */}
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        {filteredAndGrouped.length > 0 ? (
          filteredAndGrouped.map((group: any) => {
            const isExpanded = expandedCategory === group.category;
            const config = ICON_MAP[group.category] || ICON_MAP["Daily"];
            const Icon = config.icon;

            return (
              <View key={group.category} style={styles.card}>
                <TouchableOpacity
                  style={styles.cardHeader}
                  onPress={() => setExpandedCategory(isExpanded ? null : group.category)}
                  activeOpacity={0.7}
                >
                  <View style={styles.headerLeft}>
                    <View style={[styles.iconBox, { backgroundColor: config.color + "15" }]}>
                      <Icon size={20} color={config.color} />
                    </View>
                    <View>
                      <Text style={styles.catName}>{group.category}</Text>
                      <Text style={styles.catCount}>{group.list.length} transactions</Text>
                    </View>
                  </View>
                  <View style={styles.headerRight}>
                    <Text style={styles.catTotal}>₹{group.total.toLocaleString()}</Text>
                    {isExpanded ? <ChevronDown size={20} color="#94A3B8" /> : <ChevronRight size={20} color="#94A3B8" />}
                  </View>
                </TouchableOpacity>

                {isExpanded && (
                  <View style={styles.cardBody}>
                    {group.list.map((item: any) => (
                      <View key={item.id} style={styles.expenseRow}>
                        <View style={styles.expenseInfo}>
                          <Text style={styles.expenseNote}>{item.note || "General Expense"}</Text>
                          <Text style={styles.expenseDate}>{new Date(item.date).toLocaleDateString()}</Text>
                        </View>
                        <View style={styles.expenseRight}>
                          <Text style={styles.expenseAmount}>- ₹{item.amount.toLocaleString()}</Text>
                          <TouchableOpacity onPress={() => confirmDelete(item.id)} style={styles.deleteIcon}>
                            <Trash2 size={16} color="#F87171" />
                          </TouchableOpacity>
                        </View>
                      </View>
                    ))}
                  </View>
                )}
              </View>
            );
          })
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>No expenses found for this period.</Text>
          </View>
        )}
      </ScrollView>

      {/* 5. MONTH SELECTION SHEET */}
      <Modal visible={showMonthModal} transparent animationType="slide">
        <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setShowMonthModal(false)}>
          <View style={styles.bottomSheet}>
            <View style={styles.sheetHandle} />
            <Text style={styles.sheetTitle}>Select Month</Text>
            <FlatList
              data={MONTHS}
              numColumns={3}
              keyExtractor={(item) => item}
              renderItem={({ item, index }) => (
                <TouchableOpacity
                  style={[styles.monthGridItem, selectedMonth === index && styles.activeMonthItem]}
                  onPress={() => { setSelectedMonth(index); setFromDate(null); setToDate(null); setShowMonthModal(false); }}
                >
                  <Text style={[styles.monthGridText, selectedMonth === index && styles.activeMonthGridText]}>
                    {item.substring(0, 3)}
                  </Text>
                </TouchableOpacity>
              )}
            />
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8FAFC" },
  
  // Header & Range
  monthTrigger: { flexDirection: 'row', alignItems: 'center', alignSelf: 'center', marginTop: 15, marginBottom: 15, backgroundColor: '#FFF', paddingHorizontal: 30, paddingVertical: 10, borderRadius: 20, elevation: 2, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 5 },
  monthText: { fontSize: 16, fontWeight: '700', color: '#1E293B' },
  rangeContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', padding: 12, borderRadius: 16, gap: 10,  marginHorizontal: 5, marginBottom: 20, elevation: 1 },
  rangeBtn: { flex: 1, alignItems: 'center', paddingVertical: 6, borderRadius: 10 },
  activeRange: { backgroundColor: '#EFF6FF' },
  rangeLabel: { fontSize: 9, fontWeight: '800', color: '#94A3B8', letterSpacing: 0.5 },
  rangeValue: { fontSize: 13, fontWeight: '700', color: '#2563EB' },
  clearBtn: { padding: 5 },

  // Cards
  card: { backgroundColor: '#FFF', marginHorizontal: 5, marginBottom: 12, borderRadius: 16, overflow: 'hidden', elevation: 2, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16 },
  headerLeft: { flexDirection: 'row', alignItems: 'center' },
  iconBox: { width: 44, height: 44, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  catName: { fontSize: 16, fontWeight: '700', color: '#1E293B' },
  catCount: { fontSize: 12, color: '#94A3B8' },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  catTotal: { fontSize: 16, fontWeight: '800', color: '#0F172A' },
  
  // Card Body
  cardBody: { backgroundColor: '#F8FAFC', paddingHorizontal: 16, borderTopWidth: 1, borderTopColor: '#F1F5F9' },
  expenseRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  expenseInfo: { flex: 1 },
  expenseNote: { fontSize: 14, fontWeight: '600', color: '#334155' },
  expenseDate: { fontSize: 11, color: '#94A3B8', marginTop: 2 },
  expenseRight: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  expenseAmount: { fontSize: 14, fontWeight: '700', color: '#EF4444' },
  deleteIcon: { padding: 6, backgroundColor: '#FEF2F2', borderRadius: 8 },

  // Modals & Sheets
  modalOverlay: { flex: 1, backgroundColor: 'rgba(15, 23, 42, 0.5)', justifyContent: 'flex-end' },
  bottomSheet: { backgroundColor: '#FFF', borderTopLeftRadius: 32, borderTopRightRadius: 32, padding: 24, maxHeight: '50%' },
  sheetHandle: { width: 40, height: 4, backgroundColor: '#E2E8F0', borderRadius: 2, alignSelf: 'center', marginBottom: 20 },
  sheetTitle: { fontSize: 18, fontWeight: '800', color: '#1E293B', marginBottom: 20, textAlign: 'center' },
  monthGridItem: { flex: 1, margin: 5, paddingVertical: 15, alignItems: 'center', borderRadius: 12, backgroundColor: '#F8FAFC' },
  activeMonthItem: { backgroundColor: '#2563EB' },
  monthGridText: { fontSize: 14, fontWeight: '600', color: '#64748B' },
  activeMonthGridText: { color: '#FFF' },

  emptyState: { padding: 50, alignItems: 'center' },
  emptyText: { color: '#94A3B8', fontSize: 14, fontWeight: '500' }
});