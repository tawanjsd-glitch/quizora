import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native';

export default function QuizDetailScreen({ onNext, onBack }) {
  return (
    <View style={styles.container}>

      <View style={styles.topBar}>
        <TouchableOpacity onPress={onBack}>
          <Text style={styles.topIcon}>←</Text>
        </TouchableOpacity>

      </View>

      <View style={styles.coverBox}>
        <Image
          source={require('../img/symbols_17170214.png')}
          style={styles.coverIcon}
        />
      </View>

      <Text style={styles.quizTitle}>คณิตศาสตร์ ม.6 บทที่ 3</Text>
      <Text style={styles.quizMeta}>10 คำถาม • ปานกลาง • ★ 4.5 (128 รีวิว)</Text>
      <Text style={styles.quizDesc}>
        ทบทวนโจทย์อนุพันธ์และปริพันธ์เบื้องต้น เหมาะสำหรับติวก่อนสอบ
      </Text>

      <TouchableOpacity style={styles.playButton} onPress={onNext}>
        <Text style={styles.playButtonText}>เล่นเดี่ยว</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.inviteButton}>
        <Text style={styles.inviteButtonText}>ชวนเพื่อนเล่น</Text>
      </TouchableOpacity>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,

  },
  coverBox: {
    height: 140,
    backgroundColor: '#5B4BD6',
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  coverIcon: {
    width: 80,
    height: 80,
    resizeMode: 'contain',
  },
  quizTitle: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#000000',
    marginTop: 16,
  },
  quizMeta: {
    fontSize: 13,
    color: '#666666',
    marginTop: 6,
  },
  quizDesc: {
    fontSize: 14,
    color: '#444444',
    lineHeight: 21,
    marginTop: 12,
    marginBottom: 24,
  },
  playButton: {
    backgroundColor: '#DDD9F7',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
  },
  playButtonText: {
    fontSize: 15,
    color: '#5B4BD6',
    fontWeight: 'bold',
  },
  inviteButton: {
    backgroundColor: '#E8E8E8',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 10,
  },
  inviteButtonText: {
    fontSize: 15,
    color: '#444444',
  },
});