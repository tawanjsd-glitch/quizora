import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Image } from 'react-native';

export default function HomeScreen({ onNext }) {

  const [searchText, setSearchText] = useState('');

  return (
    <View style={styles.container}>

      <View style={styles.header}>
        <Text style={styles.appName}>Quizora</Text>

      </View>

      <Text style={styles.greeting}>สวัสดี วุ้นเส้น พร้อมทบทวนหรือยัง</Text>

      <View style={styles.searchBox}>
        <Image
          source={require('../img/search_9897885.png')}
          style={styles.searchIcon}
        />
        <TextInput
          style={styles.searchInput}
          placeholder="ค้นหาควิซหรือหมวดหมู่"
          placeholderTextColor="#999999"
          value={searchText}                  
          onChangeText={setSearchText}        
        />
      </View>

      <TouchableOpacity style={styles.featuredCard} onPress={onNext}>
        <Text style={styles.featuredLabel}>ควิซแนะนำวันนี้</Text>
        <Text style={styles.featuredTitle}>ทบทวนคณิตศาสตร์ ม.6</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.primaryButton} onPress={onNext}>
        <Text style={styles.primaryButtonText}>สร้างควิซใหม่</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.secondaryButton}>
        <Text style={styles.secondaryButtonText}>เข้าร่วมด้วยรหัส</Text>
      </TouchableOpacity>

      <View style={styles.spacer} />

      <View style={styles.bottomBar}>
        <TouchableOpacity>
          <Image
            source={require('../img/house_17361445.png')}
            style={styles.bottomIcon}
          />
        </TouchableOpacity>

        <TouchableOpacity onPress={onNext}>
          <Image
            source={require('../img/add_6048377.png')}
            style={styles.bottomIcon}
          />
        </TouchableOpacity>

        <TouchableOpacity>
          <Image
            source={require('../img/user_6052022.png')}
            style={styles.bottomIcon}
          />
        </TouchableOpacity>
      </View>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingTop: 20,
  },
  header: {
    flexDirection: 'row',              
    justifyContent: 'space-between',  
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  appName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000000',
  },
  greeting: {
    fontSize: 14,
    color: '#555555',
    paddingHorizontal: 20,
    marginTop: 6,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F2F2F2',
    borderRadius: 10,
    marginHorizontal: 20,
    marginTop: 14,
    paddingHorizontal: 12,
  },
  searchIcon: {
    width: 18,
    height: 18,
    marginRight: 8,
    resizeMode: 'contain',
  },
  searchInput: {
    flex: 1,                        
    height: 44,
    fontSize: 14,
    color: '#000000',
  },
  featuredCard: {
    backgroundColor: '#5B4BD6',
    borderRadius: 12,
    marginHorizontal: 20,
    marginTop: 16,
    padding: 16,
  },
  featuredLabel: {
    fontSize: 12,
    color: '#DDD9F7',
  },
  featuredTitle: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: 'bold',
    marginTop: 4,
  },
  primaryButton: {
    backgroundColor: '#DDD9F7',
    borderRadius: 10,
    marginHorizontal: 20,
    marginTop: 16,
    paddingVertical: 14,
    alignItems: 'center',
  },
  primaryButtonText: {
    fontSize: 15,
    color: '#5B4BD6',
    fontWeight: 'bold',
  },
  secondaryButton: {
    backgroundColor: '#E8E8E8',
    borderRadius: 10,
    marginHorizontal: 20,
    marginTop: 10,
    paddingVertical: 14,
    alignItems: 'center',
  },
  secondaryButtonText: {
    fontSize: 15,
    color: '#444444',
  },
  spacer: {
    flex: 1,                         
  },
  bottomBar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
    paddingVertical: 14,
  },
  bottomIcon: {
    width: 26,
    height: 26,
    resizeMode: 'contain',
  },
});