import React, { useState, useRef } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Vibration,
  StatusBar,
  Dimensions,
  Platform,
} from "react-native";
import { Delete } from "lucide-react-native";

const { width } = Dimensions.get("window");
const BUTTON_GAP = 12;

export const Calculator = () => {
  const [input, setInput] = useState("");
  const [result, setResult] = useState("");
  const scrollViewRef = useRef<ScrollView>(null);

  const handlePress = (value: string) => {
    // Safety check for Vibration permission error
    if (Platform.OS !== 'web') {
      try { Vibration.vibrate(10); } catch (e) { /* Permission missing */ }
    }

    if (value === "C") {
      setInput("");
      setResult("");
      return;
    }

    if (value === "DEL") {
      const newText = input.slice(0, -1);
      setInput(newText);
      calculatePreview(newText);
      return;
    }

    if (value === "=") {
      if (!input || result === "Error") return;
      calculateFinal();
      return;
    }

    const lastChar = input.slice(-1);
    const operators = ["+", "-", "*", "/", "%", "."];
    
    if (operators.includes(value)) {
        if (input === "" && value !== "-") return;
        if (operators.includes(lastChar)) {
            setInput(input.slice(0, -1) + value);
            return;
        }
    }

    const newInput = input + value;
    setInput(newInput);
    calculatePreview(newInput);

    setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 50);
  };

  const calculatePreview = (expression: string) => {
    if (!expression) { setResult(""); return; }
    const lastChar = expression.slice(-1);
    if (["+", "-", "*", "/", "%"].includes(lastChar)) return;

    try {
      const formattedExpr = expression.replace(/%/g, "/100");
      const res = eval(formattedExpr); 
      if (!isFinite(res)) { setResult("Error"); return; }
      setResult(Number.isInteger(res) ? res.toString() : parseFloat(res.toFixed(4)).toString());
    } catch (e) {}
  };

  const calculateFinal = () => {
    try {
      const formattedExpr = input.replace(/%/g, "/100");
      const res = eval(formattedExpr);
      if (!isFinite(res)) { setInput("Error"); setResult(""); return; }
      setInput(Number.isInteger(res) ? res.toString() : parseFloat(res.toFixed(8)).toString());
      setResult(""); 
    } catch (e) { setInput("Error"); setResult(""); }
  };

  const Btn = ({ label, type = "number", icon, isWide = false }: any) => {
    const getStyles = () => {
        switch (type) {
            case "operator": return { bg: styles.btnOperator, txt: styles.txtOperator };
            case "action": return { bg: styles.btnAction, txt: styles.txtAction };
            case "accent": return { bg: styles.btnAccent, txt: styles.txtAccent };
            default: return { bg: styles.btnNumber, txt: styles.txtNumber };
        }
    };
    const { bg, txt } = getStyles();

    return (
      <TouchableOpacity
        style={[styles.button, bg, isWide ? { flex: 2.1 } : { flex: 1 }]}
        onPress={() => handlePress(label || "DEL")}
        activeOpacity={0.7}
      >
        {icon ? icon : <Text style={[styles.btnText, txt]}>{label}</Text>}
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8FAFC" />
      
      <View style={styles.displayContainer}>
        <View style={styles.displayContent}>
            <ScrollView
                ref={scrollViewRef}
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
                <Text style={styles.inputText}>{input || "0"}</Text>
            </ScrollView>
            <Text style={styles.resultText}>{result ? `= ${result}` : ""}</Text>
        </View>
      </View>

      <View style={styles.keypadContainer}>
        {/* FIXED: No spaces between components inside View */}
        <View style={styles.row}>
          <Btn label="C" type="action" />
          <Btn label="%" type="action" />
          <Btn icon={<Delete size={24} color="#EF4444" />} type="action" />
          <Btn label="/" type="operator" />
        </View>
        <View style={styles.row}>
          <Btn label="7" />
          <Btn label="8" />
          <Btn label="9" />
          <Btn label="*" type="operator" />
        </View>
        <View style={styles.row}>
          <Btn label="4" />
          <Btn label="5" />
          <Btn label="6" />
          <Btn label="-" type="operator" />
        </View>
        <View style={styles.row}>
          <Btn label="1" />
          <Btn label="2" />
          <Btn label="3" />
          <Btn label="+" type="operator" />
        </View>
        <View style={styles.row}>
          <Btn label="0" />
          <Btn label="." />
          <Btn label="=" type="accent" isWide />
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8FAFC" },
  displayContainer: { flex: 1, justifyContent: "flex-end", paddingHorizontal: 24 },
  displayContent: { alignItems: 'flex-end' },
  scrollContent: { alignItems: 'center', paddingVertical: 10 },
  inputText: { fontSize: 50, fontWeight: "300", color: "#0F172A" },
  resultText: { fontSize: 28, color: "#94A3B8", fontWeight: "500", height: 40, marginBottom: 20 },
  keypadContainer: { paddingHorizontal: 15, paddingBottom: Platform.OS === 'ios' ? 90 : 106, gap: BUTTON_GAP },
  row: { flexDirection: "row", gap: BUTTON_GAP, height: 75 },
  button: { borderRadius: 18, justifyContent: "center", alignItems: "center", backgroundColor: "#FFF", elevation: 2, shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 2 },
  btnText: { fontSize: 22, fontWeight: "600" },
  btnNumber: { backgroundColor: "#FFFFFF" },
  txtNumber: { color: "#334155" },
  btnOperator: { backgroundColor: "#EFF6FF" },
  txtOperator: { color: "#2563EB", fontSize: 26 },
  btnAction: { backgroundColor: "#F1F5F9" },
  txtAction: { color: "#64748B" },
  btnAccent: { backgroundColor: "#2563EB" },
  txtAccent: { color: "#FFFFFF", fontSize: 28 },
});