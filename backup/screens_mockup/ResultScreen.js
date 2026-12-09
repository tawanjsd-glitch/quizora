import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

export default function ResultScreen({ onRestart }) {
  return (
    <View style={styles.container}>

      <Text style={styles.title}>สรุปผลของคุณ</Text>
      <Text style={styles.score}>3/10</Text>

      <Text style={styles.subjectName}>คณิตศาสตร์</Text>
      <View style={styles.barBg}>
        <View style={[styles.barFill, { width: '70%' }]} />
      </View>

      <Text style={styles.subjectName}>ภาษาไทย</Text>
      <View style={styles.barBg}>
        <View style={[styles.barFill, { width: '35%' }]} />
      </View>

      <Text style={styles.rankText}>อันดับที่ 4 จาก 4 คน</Text>

      <TouchableOpacity style={styles.shareButton}>
        <Text style={styles.shareButtonText}>แชร์ผลลัพธ์</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.restartButton} onPress={onRestart}>
        <Text style={styles.restartButtonText}>เล่นอีกครั้ง</Text>
      </TouchableOpacity>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingTop: 30,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000000',
    textAlign: 'center',
  },
  score: {
    fontSize: 34,
    fontWeight: 'bold',
    color: '#000000',
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 26,
  },
  subjectName: {
    fontSize: 13,
    color: '#333333',
    marginBottom: 6,
  },
  barBg: {
    height: 10,
    backgroundColor: '#E0E0E0',
    borderRadius: 5,
    marginBottom: 16,
  },
  barFill: {
    height: '100%',
    backgroundColor: '#5B4BD6',
    borderRadius: 5,
  },
  rankText: {
    fontSize: 13,
    color: '#666666',
    textAlign: 'center',
    marginTop: 10,
    marginBottom: 24,
  },
  shareButton: {
    backgroundColor: '#E8E8E8',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
  },
  shareButtonText: {
    fontSize: 15,
    color: '#444444',
  },
  restartButton: {
    backgroundColor: '#DDD9F7',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 10,
  },
  restartButtonText: {
    fontSize: 15,
    color: '#5B4BD6',
    fontWeight: 'bold',
  },
});