import React, { useContext, useEffect } from 'react';
import { View, Text, ActivityIndicator, StyleSheet, Image, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { UserContext, studentData } from '../context/UserContext';
import { COLORS } from '../styles/appStyles';

// หน้า 1: เปิดแอป แสดงโลโก้สั้นๆ แล้วเช็กว่าเคย login ไว้ไหม
// - เคย login  -> ไปหน้า Main (Home / กระดานผู้นำ / โปรไฟล์)
// - ยังไม่เคย   -> ไปหน้า Login
export default function SplashScreen({ navigation }) {
  const { user, ready } = useContext(UserContext);

  useEffect(() => {
    if (!ready) return; // รอตรวจสอบ session ก่อน
    const timer = setTimeout(() => {
      navigation.replace(user ? 'Main' : 'Login'); // replace: ลบหน้า Splash ทิ้ง กดย้อนกลับมาไม่ได้
    }, 1500);
    return () => clearTimeout(timer);
  }, [ready, user]);

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      <View style={styles.container}>
        <Image source={require('../img/idea_15992242.png')} style={styles.logo} />
        <Text style={styles.appName}>Quizora</Text>
        <Text style={styles.slogan}>เรียนรู้สนุกขึ้นในทุกควิซ</Text>

        <View style={styles.dotRow}>
          <View style={[styles.dot, styles.dotActive]} />
          <View style={styles.dot} />
          <View style={styles.dot} />
        </View>

        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loading}>กำลังโหลด...</Text>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>พัฒนาโดย {studentData.name}</Text>
        <Text style={styles.footerText}>รหัสนักศึกษา {studentData.id}</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FFFFFF' },
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 30 },
  logo: { width: 190, height: 190, resizeMode: 'contain' },
  appName: { fontSize: 34, fontWeight: 'bold', color: COLORS.primary, marginTop: 12 },
  slogan: { fontSize: 15, color: '#555555', marginTop: 8 },
  dotRow: { flexDirection: 'row', marginTop: 24, marginBottom: 40 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#CCCCCC', marginHorizontal: 3 },
  dotActive: { width: 20, backgroundColor: COLORS.primary },
  loading: { fontSize: 13, color: '#999999', marginTop: 10 },
  footer: { alignItems: 'center', paddingBottom: 24 },
  footerText: { fontSize: 12, color: '#8A8A8E' },
});
