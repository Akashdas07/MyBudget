import React, { useState } from 'react';
import { Modal, View, Text, StyleSheet, TouchableOpacity, Image, Dimensions } from 'react-native';
import { ChevronRight, Sparkles, ShieldCheck, Zap } from 'lucide-react-native';

const { width } = Dimensions.get('window');

export const AppGuide = ({ visible, onFinish }: { visible: boolean; onFinish: () => void }) => {
  const [step, setStep] = useState(0);

  const guides = [
    {
      title: "Track Expenses",
      desc: "Add your daily spends in seconds and keep your wallet happy.",
      icon: <Zap size={48} color="#0072CE" />,
    },
    {
      title: "Smart Analytics",
      desc: "View beautiful charts to understand where your money goes.",
      icon: <Sparkles size={48} color="#0072CE" />,
    },
    {
      title: "Safe & Private",
      desc: "Your data stays on your device. Local, fast, and secure.",
      icon: <ShieldCheck size={48} color="#0072CE" />,
    }
  ];

  const handleNext = () => {
    if (step < guides.length - 1) {
      setStep(step + 1);
    } else {
      onFinish();
    }
  };

  return (
    <Modal visible={visible} animationType="fade" transparent>
      <View style={styles.overlay}>
        <View style={styles.card}>
          {/* Progress Dots */}
          <View style={styles.dotRow}>
            {guides.map((_, i) => (
              <View key={i} style={[styles.dot, step === i && styles.activeDot]} />
            ))}
          </View>

          <View style={styles.content}>
            <View style={styles.iconCircle}>{guides[step].icon}</View>
            <Text style={styles.title}>{guides[step].title}</Text>
            <Text style={styles.desc}>{guides[step].desc}</Text>
          </View>

          <TouchableOpacity style={styles.btn} onPress={handleNext}>
            <Text style={styles.btnText}>
              {step === guides.length - 1 ? "Get Started" : "Next"}
            </Text>
            <ChevronRight color="#FFF" size={20} />
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', alignItems: 'center' },
  card: { width: width * 0.85, backgroundColor: '#FFF', borderRadius: 30, padding: 30, alignItems: 'center' },
  dotRow: { flexDirection: 'row', gap: 8, marginBottom: 30 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#E0E0E0' },
  activeDot: { width: 24, backgroundColor: '#0072CE' },
  content: { alignItems: 'center', marginBottom: 40 },
  iconCircle: { width: 100, height: 100, borderRadius: 50, backgroundColor: '#F0F7FF', justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
  title: { fontSize: 22, fontWeight: '800', color: '#1E293B', marginBottom: 10 },
  desc: { fontSize: 14, color: '#64748B', textAlign: 'center', lineHeight: 20 },
  btn: { backgroundColor: '#0072CE', flexDirection: 'row', paddingHorizontal: 30, paddingVertical: 15, borderRadius: 20, alignItems: 'center', gap: 10 },
  btnText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 },
});