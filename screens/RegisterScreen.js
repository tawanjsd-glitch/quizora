import React, { useRef, useState } from 'react';
import { Text, TouchableOpacity, ScrollView, StyleSheet, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { TextInput, Button, HelperText } from 'react-native-paper';
import { studentData } from '../context/UserContext';
import { signUp, isSupabaseConfigured, thaiErrorMessage } from '../api/supabase';
import { COLORS, styles as app } from '../styles/appStyles';

// หน้า 3: สมัครสมาชิก (บันทึกผู้ใช้ลง Supabase Auth)
export default function RegisterScreen({ navigation }) {
  const [fullName, setFullName] = useState(studentData.name);
  const [studentId, setStudentId] = useState(studentData.id);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  // useRef: ใช้สั่ง focus ไปช่องถัดไปเมื่อกด Enter
  const studentIdRef = useRef(null);
  const emailRef = useRef(null);
  const passwordRef = useRef(null);
  const confirmRef = useRef(null);

  const handleRegister = async () => {
    if (!isSupabaseConfigured()) {
      Alert.alert('ยังไม่ได้เชื่อม Supabase', 'กรุณาวาง URL และ KEY ในไฟล์ api/supabase.js ก่อน');
      return;
    }
    if (fullName.trim() === '' || studentId.trim() === '' || email.trim() === '' || password === '') {
      Alert.alert('แจ้งเตือน', 'กรุณากรอกข้อมูลให้ครบถ้วน');
      return;
    }
    if (!email.includes('@')) {
      Alert.alert('แจ้งเตือน', 'รูปแบบอีเมลไม่ถูกต้อง');
      return;
    }
    if (password.length < 6) {
      Alert.alert('แจ้งเตือน', 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร');
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert('แจ้งเตือน', 'รหัสผ่านทั้งสองช่องไม่ตรงกัน');
      return;
    }
    setLoading(true);
    try {
      const data = await signUp(email.trim(), password, fullName.trim(), studentId.trim());
      const message = data.session
        ? 'สมัครสมาชิกสำเร็จ กรุณาเข้าสู่ระบบด้วยอีเมลและรหัสผ่านที่เพิ่งตั้ง'
        : 'สมัครสมาชิกสำเร็จ กรุณากดลิงก์ยืนยันอีเมล แล้วค่อยกลับมาเข้าสู่ระบบ';
      // ส่งอีเมลกลับไปหน้า Login เพื่อเติมไว้ให้แล้ว
      Alert.alert('สมัครสมาชิก', message, [
        { text: 'ตกลง', onPress: () => navigation.navigate('Login', { email: email.trim() }) },
      ]);
    } catch (error) {
      Alert.alert('สมัครสมาชิกไม่สำเร็จ', thaiErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={app.safe} edges={['bottom', 'left', 'right']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <Text style={styles.heading}>สร้างบัญชีใหม่</Text>
          <Text style={styles.subHeading}>กรอกข้อมูลเพื่อใช้สร้างและเล่นควิซ</Text>

          <TextInput
            mode="outlined"
            label="ชื่อ - นามสกุล"
            value={fullName}
            onChangeText={setFullName}
            returnKeyType="next"
            onSubmitEditing={() => studentIdRef.current.focus()}
            left={<TextInput.Icon icon="account-outline" />}
            style={styles.gapTop}
          />

          <TextInput
            ref={studentIdRef}
            mode="outlined"
            label="รหัสนักศึกษา"
            value={studentId}
            onChangeText={setStudentId}
            keyboardType="number-pad"
            returnKeyType="next"
            onSubmitEditing={() => emailRef.current.focus()}
            left={<TextInput.Icon icon="card-account-details-outline" />}
            style={styles.gapTop}
          />

          <TextInput
            ref={emailRef}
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
            style={styles.gapTop}
          />

          <TextInput
            ref={passwordRef}
            mode="outlined"
            label="รหัสผ่าน (อย่างน้อย 6 ตัวอักษร)"
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!showPassword}
            returnKeyType="next"
            onSubmitEditing={() => confirmRef.current.focus()}
            left={<TextInput.Icon icon="lock-outline" />}
            right={
              <TextInput.Icon
                icon={showPassword ? 'eye-off' : 'eye'}
                onPress={() => setShowPassword(!showPassword)}
              />
            }
            style={styles.gapTop}
          />

          <TextInput
            ref={confirmRef}
            mode="outlined"
            label="ยืนยันรหัสผ่าน"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry={!showPassword}
            returnKeyType="done"
            onSubmitEditing={handleRegister}
            left={<TextInput.Icon icon="lock-outline" />}
            style={styles.gapTop}
          />
          <HelperText type="info">ใช้อีเมลจริงที่เข้าถึงได้ เผื่อระบบขอให้ยืนยันตัวตน</HelperText>

          <Button
            mode="contained"
            icon="account-plus"
            loading={loading}
            disabled={loading}
            onPress={handleRegister}
            style={styles.registerButton}
            contentStyle={styles.buttonContent}
          >
            สมัครสมาชิก
          </Button>

          <TouchableOpacity style={styles.backRow} onPress={() => navigation.goBack()}>
            <Text style={app.mutedText}>มีบัญชีอยู่แล้ว? </Text>
            <Text style={styles.backText}>กลับไปเข้าสู่ระบบ</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 20, paddingBottom: 32 },
  heading: { fontSize: 24, fontWeight: 'bold', color: COLORS.primary },
  subHeading: { fontSize: 14, color: COLORS.sub, marginTop: 4, marginBottom: 8 },
  gapTop: { marginTop: 12 },
  registerButton: { marginTop: 20, borderRadius: 10 },
  buttonContent: { paddingVertical: 6 },
  backRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 18 },
  backText: { fontSize: 13, color: COLORS.primary, fontWeight: 'bold' },
});
