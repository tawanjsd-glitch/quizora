import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

export default function PlayQuizScreen({ onNext }) {

  const [selected, setSelected] = useState(null);

  const choices = ['2', '5', '7', '30'];

  return (
    <View style={styles.container}>

      <View style={styles.topBar}>
        <Text style={styles.topText}>ข้อ 3/10</Text>
        <Text style={styles.timeText}>00:15</Text>
      </View>

      <View style={styles.progressBg}>
        <View style={styles.progressFill} />
      </View>

      <Text style={styles.question}>2 + 3 ได้เท่าไหร่</Text>

      {choices.map((item, index) => (
        <TouchableOpacity
          key={index}

          style={[
            styles.choiceButton,
            selected === index && styles.choiceButtonSelected,
          ]}
          onPress={() => setSelected(index)}  
        >
          <Text style={styles.choiceText}>{item}</Text>
        </TouchableOpacity>
      ))}

      <View style={styles.spacer} />

      <View style={styles.rankBox}>
        <Text style={styles.rankText}>
          1. พลอย 240   2. เจมส์ 210   3. มิ้น 180
        </Text>
      </View>

      <TouchableOpacity style={styles.nextButton} onPress={onNext}>
        <Text style={styles.nextButtonText}>ส่งคำตอบ</Text>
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
    marginBottom: 10,
  },
  topText: {
    fontSize: 14,
    color: '#666666',
  },
  timeText: {
    fontSize: 14,
    color: '#D9534F',
    fontWeight: 'bold',
  },
  progressBg: {
    height: 8,
    backgroundColor: '#E0E0E0',
    borderRadius: 4,
    marginBottom: 24,
  },
  progressFill: {
    width: '30%',                  
    height: '100%',
    backgroundColor: '#5B4BD6',
    borderRadius: 4,
  },
  question: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000000',
    textAlign: 'center',
    marginBottom: 24,
  },
  choiceButton: {
    backgroundColor: '#D9D9D9',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 10,
    borderWidth: 2,
    borderColor: '#D9D9D9',
  },
  choiceButtonSelected: {
    backgroundColor: '#DDD9F7',    
    borderColor: '#5B4BD6',
  },
  choiceText: {
    fontSize: 16,
    color: '#333333',
  },
  spacer: {
    flex: 1,
  },
  rankBox: {
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
    paddingTop: 10,
  },
  rankText: {
    fontSize: 12,
    color: '#666666',
  },
  nextButton: {
    backgroundColor: '#5B4BD6',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    marginVertical: 14,
  },
  nextButtonText: {
    fontSize: 15,
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
});