import React, { useState, useMemo, useEffect } from "react";
import {
  Text,
  View,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Dimensions,
  Modal,
  FlatList,
  ActivityIndicator,
} from "react-native";
import { LineChart } from "react-native-gifted-charts";
import { useBudgetStore } from "../store/useBudgetStore";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Calendar as CalendarIcon, ChevronDown, Table, AlertCircle } from "lucide-react-native";

const CATEGORIES = ["All", "Groceries", "Medicine", "Clothing", "Appliances", "Daily"];
const SCREEN_WIDTH = Dimensions.get("window").width;

export const Analytics = () => {
  const { expenses, fetchExpenses } = useBudgetStore();
  
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [showDropdown, setShowDropdown] = useState(false);
  const [fromDate, setFromDate] = useState(new Date(new Date().setDate(new Date().getDate() - 15)));
  const [toDate, setToDate] = useState(new Date());
  const [showFrom, setShowFrom] = useState(false);
  const [showTo, setShowTo] = useState(false);

  // --- 1. FETCH FROM SQLITE ON MOUNT ---
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        // Safety check to prevent the TypeError in your screenshot
        if (typeof fetchExpenses === 'function') {
          await fetchExpenses();
        } else {
          console.warn("fetchExpenses is not defined in useBudgetStore");
        }
      } catch (error) {
        console.error("Failed to fetch from SQLite", error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [fetchExpenses]);

  // --- 2. DYNAMIC FILTER & RESET LOGIC ---
  const chartData = useMemo(() => {
    if (!expenses || expenses.length === 0) return [];

    const filtered = expenses.filter((ex) => {
      const d = new Date(ex.date);
      const start = new Date(fromDate).setHours(0, 0, 0, 0);
      const end = new Date(toDate).setHours(23, 59, 59, 999);
      
      const inDateRange = d.getTime() >= start && d.getTime() <= end;
      const matchesCategory = selectedCategory === "All" || ex.category === selectedCategory;
      
      return inDateRange && matchesCategory;
    });

    // If no matches found, return empty array to reset UI
    if (filtered.length === 0) return [];

    const dailyMap = new Map();
    filtered.forEach((ex) => {
      const dateString = new Date(ex.date).toISOString().split('T')[0];
      dailyMap.set(dateString, (dailyMap.get(dateString) || 0) + ex.amount);
    });

    return Array.from(dailyMap.entries())
      .map(([date, amount]) => ({
        value: amount,
        label: new Date(date).toLocaleDateString("en-IN", { day: '2-digit', month: 'short' }),
        fullDate: date,
      }))
      .sort((a, b) => new Date(a.fullDate).getTime() - new Date(b.fullDate).getTime());
  }, [expenses, fromDate, toDate, selectedCategory]);

  const totalSpending = useMemo(() => 
    chartData.reduce((sum, item) => sum + item.value, 0), 
  [chartData]);

  const dynamicChartWidth = Math.max(SCREEN_WIDTH - 60, chartData.length * 60);

  if (loading) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#0072CE" />
        <Text style={styles.loadingText}>Loading Financial Insights...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Daily Spending Analysis</Text>

      {/* --- DATE FILTER ROW --- */}
      <View style={styles.filterRow}>
        <TouchableOpacity style={styles.dateBtn} onPress={() => setShowFrom(true)}>
          <CalendarIcon size={14} color="#0072CE" />
          <Text style={styles.dateBtnText}>From: {fromDate.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.dateBtn} onPress={() => setShowTo(true)}>
          <CalendarIcon size={14} color="#0072CE" />
          <Text style={styles.dateBtnText}>To: {toDate.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })}
          </Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.subLabel}>Selected Category</Text>
      <TouchableOpacity style={styles.dropdownTrigger} onPress={() => setShowDropdown(true)}>
        <Text style={styles.dropdownValue}>{selectedCategory}</Text>
        <ChevronDown size={20} color="#666" />
      </TouchableOpacity>

      {/* --- GRAPH AREA --- */}
      <View style={styles.chartArea}>
        {chartData.length > 1 ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <LineChart
              data={chartData}
              height={180}
              width={dynamicChartWidth}
              thickness={3}
              color="#0072CE"
              dataPointsColor="#0072CE"
              spacing={60}
              initialSpacing={30}
              curved
              isAnimated
              startFillColor="#0072CE"
              startOpacity={0.1}
              endOpacity={0.01}
              xAxisLabelTextStyle={styles.axisText}
              yAxisTextStyle={styles.axisText}
            />
          </ScrollView>
        ) : (
          <View style={styles.emptyState}>
            <AlertCircle size={32} color="#9CA3AF" />
            <Text style={styles.emptyText}>
              {chartData.length === 1 ? "Need 2+ days for trend data" : "No records for this selection"}
            </Text>
          </View>
        )}
      </View>

      {/* --- SUMMARY SECTION --- */}
      <View style={styles.detailsContainer}>
        <View style={[styles.totalCard, totalSpending === 0 && styles.totalCardEmpty]}>
          <View>
            <Text style={styles.totalLabel}>Total for {selectedCategory}</Text>
            <Text style={styles.totalValue}>₹{totalSpending.toLocaleString('en-IN')}</Text>
          </View>
          <Table size={24} color="#FFF" opacity={0.7} />
        </View>

        <View style={styles.detailsHeader}>
          <Text style={styles.detailsTitle}>{selectedCategory} Breakdown</Text>
          <Text style={styles.itemCount}>{chartData.length} Days</Text>
        </View>

        <View style={styles.listContainer}>
          {chartData.length > 0 ? (
            [...chartData].reverse().map((item, index) => (
              <View key={index} style={styles.detailRow}>
                <View style={styles.dateIndicator}>
                  <View style={styles.dot} />
                  <Text style={styles.detailDate}>{item.label}</Text>
                </View>
                <Text style={styles.detailAmount}>₹{item.value.toLocaleString('en-IN')}</Text>
              </View>
            ))
          ) : (
            <View style={styles.noDataBox}>
              <Text style={styles.noDataText}>No records found.</Text>
            </View>
          )}
        </View>
      </View>

      {/* Modals & Pickers */}
      <Modal transparent visible={showDropdown} animationType="fade">
        <TouchableOpacity style={styles.modalOverlay} onPress={() => setShowDropdown(false)}>
          <View style={styles.dropdownMenu}>
            <FlatList
              data={CATEGORIES}
              keyExtractor={(i) => i}
              renderItem={({ item }) => (
                <TouchableOpacity 
                  style={styles.menuItem} 
                  onPress={() => { setSelectedCategory(item); setShowDropdown(false); }}
                >
                  <Text style={[styles.menuText, selectedCategory === item && styles.activeMenuText]}>{item}</Text>
                </TouchableOpacity>
              )}
            />
          </View>
        </TouchableOpacity>
      </Modal>

      {showFrom && <DateTimePicker value={fromDate} mode="date" onChange={(e, d) => { setShowFrom(false); if (d) setFromDate(d); }} />}
      {showTo && <DateTimePicker value={toDate} mode="date" onChange={(e, d) => { setShowTo(false); if (d) setToDate(d); }} />}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { backgroundColor: "#fff", borderRadius: 20, padding: 15, marginVertical: 10, elevation: 4 },
  center: { height: 400, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 10, color: '#6B7280', fontSize: 14 },
  title: { fontSize: 18, fontWeight: 'bold', marginBottom: 15, color: '#1A1A1A' },
  filterRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 15, gap: 10 },
  dateBtn: { flex: 1, flexDirection: "row", alignItems: "center", backgroundColor: "#F5F7FA", padding: 10, borderRadius: 10, gap: 6, borderWidth: 1, borderColor: "#E5E7EB" },
  dateBtnText: { fontSize: 11, color: "#374151", fontWeight: '600' },
  subLabel: { fontSize: 12, color: '#6B7280', marginBottom: 8, marginLeft: 2, fontWeight: '600' },
  dropdownTrigger: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#F9FAFB', padding: 14, borderRadius: 12, borderWidth: 1, borderColor: '#E5E7EB', marginBottom: 20 },
  dropdownValue: { fontSize: 15, fontWeight: '600', color: '#111827' },
  chartArea: { height: 220, justifyContent: 'center' },
  axisText: { color: '#9CA3AF', fontSize: 10 },
  emptyState: { height: 180, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F9FAFB', borderRadius: 15, gap: 10 },
  emptyText: { color: '#9CA3AF', fontSize: 13, textAlign: 'center' },
  detailsContainer: { marginTop: 20, borderTopWidth: 1, borderTopColor: '#F3F4F6', paddingTop: 20 },
  totalCard: { backgroundColor: '#0072CE', borderRadius: 16, padding: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  totalCardEmpty: { backgroundColor: '#94A3B8' },
  totalLabel: { color: '#BFDBFE', fontSize: 12, fontWeight: '700' },
  totalValue: { color: '#FFF', fontSize: 26, fontWeight: '800' },
  detailsHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  detailsTitle: { fontSize: 16, fontWeight: '700', color: '#1F2937' },
  itemCount: { fontSize: 13, color: '#6B7280' },
  detailRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#F9FAFB' },
  dateIndicator: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#0072CE' },
  detailDate: { fontSize: 15, color: '#4B5563' },
  detailAmount: { fontSize: 15, fontWeight: '700' },
  noDataBox: { padding: 40, alignItems: 'center' },
  noDataText: { color: '#9CA3AF', fontSize: 14 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', alignItems: 'center' },
  dropdownMenu: { backgroundColor: '#FFF', width: '80%', borderRadius: 16, padding: 8, maxHeight: 350 },
  menuItem: { padding: 16, borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  menuText: { fontSize: 15, color: '#4B5563' },
  activeMenuText: { color: '#0072CE', fontWeight: '800' },
});