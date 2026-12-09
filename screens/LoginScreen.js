import React, { useContext, useRef, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { TextInput, Button } from 'react-native-paper';
import { UserContext, studentData } from '../context/UserContext';
import { isSupabaseConfigured, thaiErrorMessage } from '../api/supabase';
import { COLORS, styles as app } from '../styles/appStyles';

// หน้า 2: Login ด้วยอีเมล + รหัสผ่าน (เชื่อมกับ Supabase Auth)
export default function LoginScreen({ navigation, route }) {
  const { login } = useContext(UserContext);
  const sentEmail = route.params?.email || ''; // รับอีเมลที่หน้าสมัครสมาชิกส่งมา
  const [email, setEmail] = useState(sentEmail);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const passwordRef = useRef(null); // useRef: ใช้สั่ง focus ไปช่องรหัสผ่าน

  const handleLogin = async () => {
    if (!isSupabaseConfigured()) {
      Alert.alert('ยังไม่ได้เชื่อม Supabase', 'กรุณาวาง URL และ KEY ในไฟล์ api/supabase.js ก่อน');
      return;
    }
    if (email.trim() === '' || password === '') {
      Alert.alert('แจ้งเตือน', 'กรุณากรอกอีเมลและรหัสผ่านให้ครบถ้วน');
      return;
    }
    setLoading(true);
    try {
      await login(email.trim(), password); // เช็กอีเมล/รหัสผ่านกับ Supabase
      navigation.replace('Main'); // ลบหน้า Login ทิ้ง ไม่ให้กดย้อนกลับมาได้
    } catch (error) {
      Alert.alert('เข้าสู่ระบบไม่สำเร็จ', thaiErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={app.safe} edges={['bottom', 'left', 'right']}>
      <KeyboardAvoidingView
        style={app.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.topBox}>
          <Image source={require('../img/idea_15992242.png')} style={styles.logo} />
          <Text style={styles.brand}>Quizora</Text>
          <Text style={styles.subtitle}>เข้าสู่ระบบเพื่อสร้างและทบทวนควิซของคุณ</Text>
        </View>

        <TextInput
          mode="outlined"
          label="อีเมล"
          placeholder="you@example.com"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          returnKeyType="next"
          onSubmitEditing={() => passwordRef.current.focus()}
          left={<TextInput.Icon icon="email-outline" />}
        />

        <TextInput
          ref={passwordRef}
          mode="outlined"
          label="รหัสผ่าน"
          placeholder="••••••"
          value={password}
          onChangeText={setPassword}
          secureTextEntry={!showPassword}
          returnKeyType="done"
          onSubmitEditing={handleLogin}
          style={styles.gapTop}
          left={<TextInput.Icon icon="lock-outline" />}
          right={
            <TextInput.Icon
              icon={showPassword ? 'eye-off' : 'eye'}
              onPress={() => setShowPassword(!showPassword)}
            />
          }
        />

        <Button
          mode="contained"
          icon="login"
          loading={loading}
          disabled={loading}
          onPress={handleLogin}
          style={styles.loginButton}
          contentStyle={styles.buttonContent}
        >
          เข้าสู่ระบบ
        </Button>

        <TouchableOpacity style={styles.registerRow} onPress={() => navigation.navigate('Register')}>
          <Text style={app.mutedText}>ยังไม่มีบัญชี? </Text>
          <Text style={styles.registerText}>สมัครสมาชิก</Text>
        </TouchableOpacity>

        <View style={styles.footer}>
          <Text style={styles.footerText}>ผู้พัฒนา: {studentData.name} · รหัสนักศึกษา {studentData.id}</Text>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  topBox: { alignItems: 'center', marginBottom: 24 },
  logo: { width: 120, height: 120, resizeMode: 'contain' },
  brand: { fontSize: 28, fontWeight: 'bold', color: COLORS.primary, marginTop: 4 },
  subtitle: { fontSize: 14, color: COLORS.sub, marginTop: 4, textAlign: 'center' },
  gapTop: { marginTop: 12 },
  loginButton: { marginTop: 24, borderRadius: 10 },
  buttonContent: { paddingVertical: 6 },
  registerRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 18 },
  registerText: { fontSize: 13, color: COLORS.primary, fontWeight: 'bold' },
  footer: { flex: 1, justifyContent: 'flex-end', alignItems: 'center' },
  footerText: { fontSize: 12, color: '#8A8A8E', textAlign: 'center' },
});
