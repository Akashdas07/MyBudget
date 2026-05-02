import React, { useState } from "react";
import {
  Keyboard,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  LayoutAnimation,
  UIManager,
} from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import {
  Calendar as CalendarIcon,
  Pill,
  Plus,
  Shirt,
  ShoppingCart,
  Smartphone,
  Wallet,
  ChevronDown,
  X,
} from "lucide-react-native";
import { useBudgetStore } from "../store/useBudgetStore";

// Enable LayoutAnimation for Android
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const CATEGORIES = [
  { name: "Groceries", icon: ShoppingCart, color: "#22C55E" },
  { name: "Medicine", icon: Pill, color: "#EF4444" },
  { name: "Clothing", icon: Shirt, color: "#3B82F6" },
  { name: "Appliances", icon: Smartphone, color: "#F59E0B" },
  { name: "Daily", icon: Wallet, color: "#A855F7" },
];

export const ExpenseForm = () => {
  const [isExpanded, setIsExpanded] = useState(true);
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Groceries");
  const [note, setNote] = useState("");
  const [date, setDate] = useState(new Date());
  
  // Controls showing the picker
  const [showDatePicker, setShowDatePicker] = useState(false);

  const addExpense = useBudgetStore((state) => state.addExpense);

  const toggleExpand = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setIsExpanded(!isExpanded);
  };

  const handleAdd = async () => {
    if (!amount || isNaN(parseFloat(amount))) return;
    await addExpense(parseFloat(amount), category, note, date);
    
    setAmount("");
    setNote("");
    setCategory("Groceries");
    setDate(new Date());
    toggleExpand();
    Keyboard.dismiss();
  };

  // --- DATE CHANGE HANDLER ---
  const onDateChange = (event: any, selectedDate?: Date) => {
    // IMPORTANT: On Android, we must manually close the picker after selection
    if (Platform.OS === 'android') {
      setShowDatePicker(false);
    }

    if (selectedDate) {
      setDate(selectedDate);
    }
  };

  return (
    <View style={[styles.card, isExpanded && styles.cardExpanded]}>
      {/* --- HEADER --- */}
      <TouchableOpacity 
        style={styles.headerTrigger} 
        onPress={toggleExpand} 
        activeOpacity={0.8}
      >
        <View style={styles.headerLeft}>
          <View style={[styles.iconCircle, isExpanded && styles.iconCircleActive]}>
            {isExpanded ? <X size={20} color="#FFF" /> : <Plus size={20} color="#FFF" />}
          </View>
          <Text style={styles.headerTitle}>
            {isExpanded ? "Close Entry" : "Add New Expense"}
          </Text>
        </View>
        {!isExpanded && (
          <View style={styles.expandHint}>
            <Text style={styles.hintText}>Tap to open</Text>
            <ChevronDown size={18} color="#94A3B8" />
          </View>
        )}
      </TouchableOpacity>

      {/* --- FORM CONTENT --- */}
      {isExpanded && (
        <View style={styles.formContent}>
          
          {/* Amount Field */}
          <View style={styles.amountSection}>
            <Text style={styles.fieldLabel}>Amount</Text>
            <View style={styles.amountRow}>
              <Text style={styles.currencySymbol}>₹</Text>
              <TextInput
                style={styles.amountInput}
                placeholder="0.00"
                placeholderTextColor="#CBD5E1"
                keyboardType="decimal-pad"
                value={amount}
                onChangeText={setAmount}
              />
            </View>
          </View>

          {/* Category Chips */}
          <Text style={styles.fieldLabel}>Select Category</Text>
          <View style={styles.categoryGrid}>
            {CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              const isSelected = category === cat.name;
              return (
                <TouchableOpacity
                  key={cat.name}
                  onPress={() => setCategory(cat.name)}
                  style={[
                    styles.catChip,
                    isSelected && { backgroundColor: cat.color, borderColor: cat.color }
                  ]}
                >
                  <Icon size={16} color={isSelected ? "#FFF" : cat.color} />
                  <Text style={[styles.catText, isSelected && styles.catTextActive]}>
                    {cat.name}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Date and Note Row */}
          <View style={styles.metaRow}>
            <View style={styles.metaField}>
              <Text style={styles.fieldLabel}>When?</Text>
              <TouchableOpacity 
                style={styles.datePickerBtn} 
                onPress={() => setShowDatePicker(true)}
              >
                <CalendarIcon size={16} color="#0072CE" />
                <Text style={styles.dateBtnText}>
                  {date.toLocaleDateString("en-IN", { day: '2-digit', month: 'short' })}
                </Text>
              </TouchableOpacity>
            </View>

            <View style={[styles.metaField, { flex: 2 }]}>
              <Text style={styles.fieldLabel}>Note</Text>
              <TextInput
                style={styles.noteInput}
                placeholder="What for?"
                placeholderTextColor="#94A3B8"
                value={note}
                onChangeText={setNote}
              />
            </View>
          </View>

          <TouchableOpacity style={styles.saveBtn} onPress={handleAdd}>
            <Plus color="#fff" size={20} strokeWidth={3} />
            <Text style={styles.saveBtnText}>Save Transaction</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* --- PLATFORM SPECIFIC PICKERS --- */}

      {/* ANDROID: Native Dialog (No custom Modal wrapper) */}
      {Platform.OS === 'android' && showDatePicker && (
        <DateTimePicker
          value={date}
          mode="date"
          display="default"
          onChange={onDateChange}
        />
      )}

      {/* iOS: Custom Modal with Embedded Picker */}
      {Platform.OS === 'ios' && showDatePicker && (
        <Modal transparent visible={showDatePicker} animationType="fade">
          <View style={styles.modalOverlay}>
            <View style={styles.calendarCard}>
              <Text style={styles.modalTitle}>Choose Date</Text>
              <View style={styles.pickerContainer}>
                <DateTimePicker
                  value={date}
                  mode="date"
                  display="inline"
                  accentColor="#0072CE"
                  onChange={onDateChange}
                />
              </View>
              <TouchableOpacity style={styles.confirmBtn} onPress={() => setShowDatePicker(false)}>
                <Text style={styles.confirmBtnText}>Done</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#F1F5F9",
    shadowColor: "#0072CE",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 4,
  },
  cardExpanded: {
    borderColor: "#E2E8F0",
  },
  headerTrigger: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  iconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#0072CE",
    justifyContent: "center",
    alignItems: "center",
  },
  iconCircleActive: {
    backgroundColor: "#64748B",
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1E293B",
  },
  expandHint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  hintText: {
    fontSize: 12,
    color: "#94A3B8",
    fontWeight: "500",
  },
  formContent: {
    marginTop: 20,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: "#94A3B8",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 8,
  },
  amountSection: {
    marginBottom: 24,
  },
  amountRow: {
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: 2,
    borderBottomColor: "#E2E8F0",
    paddingBottom: 8,
  },
  currencySymbol: {
    fontSize: 32,
    fontWeight: "700",
    color: "#0072CE",
    marginRight: 8,
  },
  amountInput: {
    fontSize: 40,
    fontWeight: "800",
    color: "#1E293B",
    flex: 1,
  },
  categoryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 24,
  },
  catChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#F1F5F9",
  },
  catText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#475569",
  },
  catTextActive: {
    color: "#FFF",
  },
  metaRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 24,
  },
  metaField: {
    flex: 1,
  },
  datePickerBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F1F5F9",
    padding: 14,
    borderRadius: 16,
    gap: 8,
  },
  dateBtnText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1E293B",
  },
  noteInput: {
    backgroundColor: "#F1F5F9",
    borderRadius: 16,
    padding: 14,
    fontSize: 14,
    color: "#1E293B",
    fontWeight: "500",
  },
  saveBtn: {
    backgroundColor: "#0072CE",
    borderRadius: 18,
    padding: 18,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 10,
    shadowColor: "#0072CE",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 6,
  },
  saveBtnText: {
    color: "#FFF",
    fontWeight: "800",
    fontSize: 16,
  },
  // Modal (Calendar) Styling - Only applies to iOS now
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.6)",
    justifyContent: "center",
    padding: 24,
  },
  calendarCard: {
    backgroundColor: "#FFF",
    borderRadius: 28,
    padding: 24,
    shadowOpacity: 0.1,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "800",
    textAlign: "center",
    color: "#1E293B",
    marginBottom: 16,
  },
  pickerContainer: {
    minHeight: 300,
  },
  confirmBtn: {
    backgroundColor: "#0072CE",
    padding: 16,
    borderRadius: 16,
    alignItems: "center",
    marginTop: 16,
  },
  confirmBtnText: { color: "#FFF", fontWeight: "700", fontSize: 15 },
});