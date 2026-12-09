import React, { useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  Pressable,
  StyleSheet,
  StatusBar,
} from 'react-native';

export default function App() {``
  const [qty, setQty] = useState(1);

  const addQty = () => {
    setQty(qty + 1);
    console.log('จำนวน:', qty + 1);
  };

  const subQty = () => {
    if (qty > 1) {
      setQty(qty - 1);
      console.log('จำนวน:', qty - 1);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor="#4F46E5" />

      <View style={styles.header}>
        <Text style={styles.headerLabel}>ข้อ 7 • useState</Text>
        <Text style={styles.name}>ศราวุธ สืบวงศ์ภานุเดช</Text>
        <View style={styles.idBadge}>
          <Text style={styles.idText}>รหัสนักศึกษา 2410511106034</Text>
        </View>
      </View>

      <View style={styles.body}>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>จำนวนสินค้า</Text>

          <Text style={styles.qty}>{qty}</Text>

          <View style={styles.row}>
            <Pressable
              onPress={subQty}
              disabled={qty <= 1}
              style={({ pressed }) => [
                styles.btn,
                styles.btnMinus,
                qty <= 1 && styles.btnDisabled,
                pressed && styles.btnPressed,
              ]}
            >
              <Text style={styles.btnText}>−</Text>
            </Pressable>

            <Pressable
              onPress={addQty}
              style={({ pressed }) => [
                styles.btn,
                styles.btnPlus,
                pressed && styles.btnPressed,
              ]}
            >
              <Text style={styles.btnText}>+</Text>
            </Pressable>
          </View>
        </View>

        <Text style={styles.footer}>
          ค่าที่เก็บด้วย useState จะทำให้หน้าจอ Re-render ทุกครั้งที่เปลี่ยน
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#EEF2FF' },

  header: {
    backgroundColor: '#4F46E5',
    paddingHorizontal: 28,
    paddingTop: 28,
    paddingBottom: 32,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
  headerLabel: {
    color: '#C7D2FE',
    fontSize: 13,
    letterSpacing: 1,
    marginBottom: 6,
  },
  name: { color: '#FFFFFF', fontSize: 26, fontWeight: '700' },
  idBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 20,
    marginTop: 12,
  },
  idText: { color: '#FFFFFF', fontSize: 15, fontWeight: '600' },

  body: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 28,
  },
  card: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    paddingVertical: 32,
    alignItems: 'center',
    shadowColor: '#4F46E5',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.18,
    shadowRadius: 20,
    elevation: 8,
  },
  cardTitle: { fontSize: 16, color: '#6B7280', marginBottom: 4 },
  qty: {
    fontSize: 96,
    fontWeight: '800',
    color: '#312E81',
    marginVertical: 8,
  },

  row: { flexDirection: 'row', gap: 20, marginTop: 12 },
  btn: {
    width: 72,
    height: 72,
    borderRadius: 36,
    justifyContent: 'center',
    alignItems: 'center',
  },
  btnPlus: { backgroundColor: '#4F46E5' },
  btnMinus: { backgroundColor: '#F43F5E' },
  btnDisabled: { opacity: 0.35 },
  btnPressed: { transform: [{ scale: 0.93 }], opacity: 0.85 },
  btnText: { color: '#FFFFFF', fontSize: 38, fontWeight: '600', marginTop: -3 },

  footer: {
    marginTop: 24,
    fontSize: 13,
    color: '#6B7280',
    textAlign: 'center',
  },
});