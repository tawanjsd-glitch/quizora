import React, { useState } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, Alert, SafeAreaView } from 'react-native';

const App = () => {
  const [phone, setPhone] = useState('');
  const [selected, setSelected] = useState(null); 
  const [result, setResult] = useState(null); 

  const total = selected === 300 ? selected * 0.9 : selected || 0;

  const confirm = () => {
    if (!phone) {
      Alert.alert('แจ้งเตือน', 'กรุณากรอกเบอร์โทรศัพท์ก่อนทำรายการ');
      return;
    }
    if (!selected) {
      Alert.alert('แจ้งเตือน', 'กรุณาเลือกแพ็กเกจก่อนทำรายการ');
      return;
    }
    Alert.alert('เติมเงินสำเร็จ!', `เบอร์ ${phone}\nยอดชำระสุทธิ ${total} บาท`);
    setResult(`เบอร์ ${phone}\nยอดชำระสุทธิ ${total} บาท`);
  };

  return (
    <SafeAreaView style={styles.container}>

      <Text style={styles.label}>เบอร์โทรศัพท์ / Game ID</Text>
      <TextInput
        style={styles.input}
        placeholder="081-234-5678"
        placeholderTextColor="#888"
        keyboardType="phone-pad"
        value={phone}
        onChangeText={setPhone}
      />

      <Text style={styles.label}>เลือกแพ็กเกจเติมเงิน</Text>
      <View style={styles.row}>
        <TouchableOpacity
          style={[styles.btn, selected === 50 && styles.btnSelected]}
          onPress={() => setSelected(50)}
        >
          <Text style={styles.btnText}>50 บาท</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.btn, selected === 100 && styles.btnSelected]}
          onPress={() => setSelected(100)}
        >
          <Text style={styles.btnText}>100 บาท</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.btn, selected === 300 && styles.btnSelected]}
          onPress={() => setSelected(300)}
        >
          <Text style={styles.btnText}>300 บาท</Text>
          <Text style={styles.btnSub}>(ลด 10%)</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.summary}>
        <Text style={styles.summaryText}>ยอดชำระสุทธิ: {total} บาท</Text>
        {selected === 300 && <Text style={styles.saveText}>(ประหยัด 30 บาท)</Text>}
      </View>

      <TouchableOpacity style={styles.confirmBtn} onPress={confirm}>
        <Text style={styles.confirmText}>ยืนยันการเติมเงิน</Text>
      </TouchableOpacity>

      {result && (
        <View style={styles.resultBox}>
          <Text style={styles.resultTitle}>เติมเงินสำเร็จ!</Text>
          <Text style={styles.resultText}>{result}</Text>
          <TouchableOpacity
            style={styles.okBtn}
            onPress={() => {
              setResult(null);
              setPhone('');
              setSelected(null);
            }}
          >
            <Text style={styles.okText}>ตกลง</Text>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
};

export default App;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#17171c',
    padding: 20,
    justifyContent: 'center',
  },
  label: {
    color: '#aaa',
    fontSize: 14,
    marginBottom: 6,
    marginTop: 14,
  },
  input: {
    backgroundColor: '#2e2f38',
    borderRadius: 10,
    padding: 14,
    fontSize: 16,
    color: '#fff',
  },
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  btn: {
    flex: 1,
    backgroundColor: '#2e2f38',
    borderRadius: 10,
    paddingVertical: 16,
    alignItems: 'center',
  },
  btnSelected: {
    backgroundColor: '#ff9f0a',
  },
  btnText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
  btnSub: {
    color: '#fff',
    fontSize: 11,
    marginTop: 2,
  },
  summary: {
    backgroundColor: '#2e2f38',
    borderRadius: 10,
    padding: 14,
    alignItems: 'center',
    marginTop: 18,
  },
  summaryText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  saveText: {
    color: '#ff9f0a',
    fontSize: 12,
    marginTop: 4,
  },
  confirmBtn: {
    backgroundColor: '#ff9f0a',
    borderRadius: 10,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 18,
  },
  confirmText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  resultBox: {
    backgroundColor: '#2e2f38',
    borderRadius: 10,
    padding: 16,
    alignItems: 'center',
    marginTop: 18,
  },
  resultTitle: {
    color: '#ff9f0a',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 6,
  },
  resultText: {
    color: '#fff',
    fontSize: 14,
    textAlign: 'center',
  },
  okBtn: {
    marginTop: 12,
    backgroundColor: '#ff9f0a',
    borderRadius: 8,
    paddingHorizontal: 30,
    paddingVertical: 8,
  },
  okText: {
    color: '#fff',
    fontWeight: '600',
  },
});