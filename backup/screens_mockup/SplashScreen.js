import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native';

export default function SplashScreen({ onNext }) {
  return (

    <View style={styles.container}>

      <Image
        source={require('../img/idea_15992242.png')}
        style={styles.logoImage}
      />

      <Text style={styles.appName}>Quizora</Text>

      <Text style={styles.slogan}>เรียนรู้สนุกขึ้นในทุกควิซ</Text>

      <View style={styles.dotRow}>
        <View style={styles.dotActive} />
        <View style={styles.dot} />
        <View style={styles.dot} />
      </View>

      <TouchableOpacity style={styles.button} onPress={onNext}>
        <Text style={styles.buttonText}>เริ่มต้นใช้งาน</Text>
      </TouchableOpacity>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,                     
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',     
    alignItems: 'center',         
    paddingHorizontal: 30,
  },
  logoImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    resizeMode: 'contain',
  },
  appName: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#000000',
    marginTop: 20,
  },
  slogan: {
    fontSize: 15,
    color: '#555555',
    marginTop: 8,
  },
  dotRow: {
    flexDirection: 'row',        
    marginTop: 24,
    marginBottom: 40,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#CCCCCC',
    marginHorizontal: 3,
  },
  dotActive: {
    width: 20,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#5B4BD6',
    marginHorizontal: 3,
  },
  button: {
    width: '100%',
    backgroundColor: '#5B4BD6',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
