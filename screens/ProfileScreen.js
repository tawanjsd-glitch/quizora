import React, { useContext, useState, useCallback } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, Image, Alert, ActivityIndicator, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { TextInput, Button, IconButton } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system/legacy';
import { UserContext, studentData } from '../context/UserContext';
import {
  getQuizzes, getScoresByUser, deleteScoresByUser, deleteQuiz, uploadImage, removeImage,
} from '../api/quizApi';
import { thaiErrorMessage } from '../api/supabase';
import { COLORS, styles as app } from '../styles/appStyles';

// หน้า 10: โปรไฟล์ - แก้ไขข้อมูล (Update) / เปลี่ยนรูป / ควิซของฉัน / ประวัติการเล่น / ออกจากระบบ
export default function ProfileScreen({ navigation }) {
  const { user, profile, logout, saveProfile } = useContext(UserContext);

  const [editing, setEditing] = useState(false);
  const [fullName, setFullName] = useState('');
  const [studentId, setStudentId] = useState('');
  const [myQuizzes, setMyQuizzes] = useState([]);
  const [myScores, setMyScores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  const loadProfile = useCallback(async () => {
    try {
      const quizList = await getQuizzes();
      const scoreList = await getScoresByUser(user.id);
      setMyQuizzes(quizList.filter((item) => item.owner_id === user.id)); // filter: เฉพาะควิซที่ฉันสร้าง
      setMyScores(scoreList);
    } catch (error) {
      Alert.alert('โหลดข้อมูลไม่สำเร็จ', thaiErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }, [user]);

  useFocusEffect(useCallback(() => { if (user) loadProfile(); }, [user]));

  // reduce: สรุปสถิติการเล่น { plays, totalPercent, best }
  const stats = myScores.reduce(
    (acc, item) => {
      acc.plays += 1;
      acc.totalPercent += item.percent;
      acc.best = Math.max(acc.best, item.percent);
      return acc;
    },
    { plays: 0, totalPercent: 0, best: 0 }
  );
  const avgPercent = stats.plays > 0 ? Math.round(stats.totalPercent / stats.plays) : 0;

  const startEditing = () => {
    setFullName(profile?.full_name || '');
    setStudentId(profile?.student_id || '');
    setEditing(true);
  };

  // Update: บันทึกชื่อและรหัสนักศึกษาลงตาราง profiles
  const handleSaveInfo = async () => {
    if (fullName.trim() === '' || studentId.trim() === '') {
      Alert.alert('แจ้งเตือน', 'กรุณากรอกชื่อและรหัสนักศึกษา');
      return;
    }
    try {
      await saveProfile({ full_name: fullName.trim(), student_id: studentId.trim() });
      setEditing(false);
      Alert.alert('สำเร็จ', 'บันทึกโปรไฟล์เรียบร้อยแล้ว');
    } catch (error) {
      Alert.alert('บันทึกไม่สำเร็จ', thaiErrorMessage(error));
    }
  };

  // เปลี่ยนรูปโปรไฟล์: เลือกรูป -> อัปโหลดขึ้น Supabase Storage -> บันทึก URL ลงตาราง profiles
async function saveImageLocal(uri, name) {
  const dest = FileSystem.documentDirectory + name + '_' + Date.now() + '.jpg';
  await FileSystem.copyAsync({ from: uri, to: dest });
  return dest;
}

// ลบไฟล์รูปในเครื่อง (ไม่ error ถ้าไม่มีไฟล์)
async function removeImageLocal(path) {
  await FileSystem.deleteAsync(path, { idempotent: true });
}

const pickAvatar = async () => {
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (permission.status !== 'granted') {
    Alert.alert('ไม่ได้รับสิทธิ์', 'กรุณาอนุญาตให้เข้าถึงรูปภาพในการตั้งค่าเครื่อง');
    return;
  }
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.5,
  });
  if (result.canceled) return;

  setUploading(true);
  try {
    const avatarUrl = await saveImageLocal(result.assets[0].uri, 'avatar');
    await saveProfile({ avatar_url: avatarUrl });
    // ลบรูปเก่าออกจากเครื่อง (ถ้ามี และเป็นไฟล์ในเครื่อง)
    if (profile?.avatar_url && profile.avatar_url.startsWith('file://')) {
      try {
        await removeImageLocal(profile.avatar_url);
      } catch (error) {
        console.error('Error:', error.message);
      }
    }
    Alert.alert('สำเร็จ', 'เปลี่ยนรูปโปรไฟล์เรียบร้อยแล้ว');
  } catch (error) {
    Alert.alert('บันทึกรูปไม่สำเร็จ', thaiErrorMessage(error));
  } finally {
    setUploading(false);
  }
};
  // Delete: ลบควิซที่ฉันสร้าง
  const handleDeleteQuiz = (item) => {
    Alert.alert('ยืนยันการลบ', `ต้องการลบควิซ "${item.title}" ใช่ไหม?`, [
      { text: 'ยกเลิก', style: 'cancel' },
      {
        text: 'ลบ',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteQuiz(item);
            loadProfile();
          } catch (error) {
            Alert.alert('ลบไม่สำเร็จ', thaiErrorMessage(error));
          }
        },
      },
    ]);
  };

  // Delete: ล้างประวัติการเล่นทั้งหมดของฉัน
  const handleClearHistory = () => {
    Alert.alert('ล้างประวัติการเล่น', 'ต้องการลบประวัติการเล่นทั้งหมดใช่ไหม?', [
      { text: 'ยกเลิก', style: 'cancel' },
      {
        text: 'ล้างประวัติ',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteScoresByUser(user.id);
            loadProfile();
          } catch (error) {
            Alert.alert('ลบไม่สำเร็จ', thaiErrorMessage(error));
          }
        },
      },
    ]);
  };

  const handleLogout = () => {
    Alert.alert('ออกจากระบบ', 'ต้องการออกจากระบบใช่ไหม?', [
      { text: 'ยกเลิก', style: 'cancel' },
      {
        text: 'ออกจากระบบ',
        style: 'destructive',
        onPress: async () => {
          try {
            await logout(); // ลบ session ของ Supabase
            navigation.replace('Login'); // ลบทุกหน้าที่ต้อง login ทิ้ง กลับไปหน้า Login
          } catch (error) {
            Alert.alert('ผิดพลาด', thaiErrorMessage(error));
          }
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={app.safe} edges={['bottom', 'left', 'right']}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* ---------- ข้อมูลผู้ใช้ ---------- */}
        <View style={[app.card, app.cardShadow]}>
          <View style={styles.profileRow}>
            <TouchableOpacity style={styles.avatarWrap} onPress={pickAvatar} disabled={uploading}>
              {uploading ? (
                <ActivityIndicator color={COLORS.primary} />
              ) : profile?.avatar_url ? (
                <Image source={{ uri: profile.avatar_url }} style={styles.avatar} />
              ) : (
                <View style={styles.avatarPlaceholder}>
                  <Ionicons name="person" size={40} color="#FFFFFF" />
                </View>
              )}
              <View style={styles.cameraBadge}>
                <Ionicons name="camera" size={12} color="#FFFFFF" />
              </View>
            </TouchableOpacity>

            <View style={{ flex: 1 }}>
              <Text style={styles.name} numberOfLines={2}>
                {profile?.full_name || 'ผู้ใช้ Quizora'}
              </Text>
              <Text style={app.mutedText}>รหัสนักศึกษา {profile?.student_id || '-'}</Text>
              <Text style={app.mutedText} numberOfLines={1}>
                {user?.email}
              </Text>
            </View>
            <IconButton
              icon="pencil-outline"
              iconColor={COLORS.primary}
              onPress={startEditing}
              accessibilityLabel="แก้ไขโปรไฟล์"
            />
          </View>

          {editing && (
            <View style={styles.editBox}>
              <TextInput mode="outlined" label="ชื่อ - นามสกุล" value={fullName} onChangeText={setFullName} />
              <TextInput
                mode="outlined"
                label="รหัสนักศึกษา"
                value={studentId}
                onChangeText={setStudentId}
                keyboardType="number-pad"
                style={styles.gapTop}
              />
              <View style={styles.editActions}>
                <Button
                  mode="contained"
                  icon="check"
                  onPress={handleSaveInfo}
                  style={[app.paperButton, { flex: 1 }]}
                >
                  บันทึก
                </Button>
                <Button mode="text" onPress={() => setEditing(false)} style={{ flex: 1 }}>
                  ยกเลิก
                </Button>
              </View>
            </View>
          )}
        </View>

        {/* ---------- สถิติ ---------- */}
        <View style={styles.statRow}>
          {[
            { label: 'ควิซที่ฉันสร้าง', value: myQuizzes.length, icon: 'school-outline' },
            { label: 'เล่นแล้ว (ครั้ง)', value: stats.plays, icon: 'play-outline' },
            { label: 'คะแนนเฉลี่ย', value: `${avgPercent}%`, icon: 'stats-chart-outline' },
          ].map((item) => (
            <View key={item.label} style={[styles.statCard, app.cardShadow]}>
              <Ionicons name={item.icon} size={22} color={COLORS.primary} />
              <Text style={styles.statValue}>{item.value}</Text>
              <Text style={styles.statLabel}>{item.label}</Text>
            </View>
          ))}
        </View>

        {/* ---------- ควิซของฉัน ---------- */}
        <Text style={app.sectionTitle}>ควิซของฉัน ({myQuizzes.length})</Text>
        {loading ? (
          <ActivityIndicator color={COLORS.primary} />
        ) : myQuizzes.length === 0 ? (
          <View style={app.emptyBox}>
            <Text style={app.mutedText}>คุณยังไม่ได้สร้างควิซ</Text>
            <Button
              mode="contained"
              icon="plus"
              onPress={() => navigation.navigate('QuizForm')}
              style={[app.paperButton, { marginTop: 10 }]}
            >
              สร้างควิซแรกของฉัน
            </Button>
          </View>
        ) : (
          myQuizzes.map((item) => (
            <View key={item.id} style={styles.listRow}>
              <TouchableOpacity style={{ flex: 1 }} onPress={() => navigation.navigate('QuizDetail', { quiz: item })}>
                <Text style={styles.listTitle} numberOfLines={1}>
                  {item.title}
                </Text>
                <Text style={app.mutedText}>{item.category}</Text>
              </TouchableOpacity>
              <IconButton
                icon="trash-can-outline"
                iconColor={COLORS.danger}
                size={20}
                onPress={() => handleDeleteQuiz(item)}
                accessibilityLabel="ลบควิซ"
              />
            </View>
          ))
        )}

        {/* ---------- ประวัติการเล่นล่าสุด ---------- */}
        <View style={app.rowBetween}>
          <Text style={app.sectionTitle}>ประวัติการเล่นล่าสุด</Text>
          {myScores.length > 0 && (
            <TouchableOpacity onPress={handleClearHistory}>
              <Text style={styles.clearText}>ล้างประวัติ</Text>
            </TouchableOpacity>
          )}
        </View>
        {myScores.length === 0 ? (
          <Text style={app.mutedText}>ยังไม่มีประวัติการเล่น</Text>
        ) : (
          myScores.slice(0, 5).map((item) => (
            <View key={item.id} style={styles.listRow}>
              <Ionicons
                name={item.percent >= 50 ? 'checkmark-circle' : 'close-circle'}
                size={20}
                color={item.percent >= 50 ? COLORS.success : COLORS.danger}
                style={{ marginRight: 8 }}
              />
              <Text style={styles.listTitle} numberOfLines={1}>
                {item.quiz_title}
              </Text>
              <Text style={styles.scoreText}>
                {item.correct_count}/{item.total_count} ({item.percent}%)
              </Text>
            </View>
          ))
        )}

        {/* ---------- ออกจากระบบ ---------- */}
        <TouchableOpacity style={[app.dangerButton, styles.gapTop]} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={20} color={COLORS.danger} />
          <Text style={app.dangerButtonText}> ออกจากระบบ</Text>
        </TouchableOpacity>

        <Text style={styles.footer}>Quizora · พัฒนาโดย {studentData.name} · {studentData.id}</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 20, paddingBottom: 32 },
  profileRow: { flexDirection: 'row', alignItems: 'center' },
  avatarWrap: { marginRight: 14 },
  avatar: { width: 72, height: 72, borderRadius: 36, backgroundColor: COLORS.primaryLight },
  avatarPlaceholder: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cameraBadge: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    backgroundColor: COLORS.primaryDark,
    borderRadius: 11,
    width: 22,
    height: 22,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  name: { fontSize: 18, fontWeight: 'bold', color: COLORS.text },
  editBox: { marginTop: 14, borderTopWidth: 1, borderTopColor: COLORS.border, paddingTop: 14 },
  editActions: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 12 },
  gapTop: { marginTop: 12 },
  statRow: { flexDirection: 'row', gap: 10, marginTop: 14 },
  statCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  statValue: { fontSize: 18, fontWeight: 'bold', color: COLORS.text, marginTop: 4 },
  statLabel: { fontSize: 11, color: COLORS.sub, marginTop: 2, textAlign: 'center' },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingVertical: 6,
    paddingLeft: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  listTitle: { flex: 1, fontSize: 14, fontWeight: '600', color: COLORS.text },
  scoreText: { fontSize: 13, fontWeight: 'bold', color: COLORS.primary },
  clearText: { fontSize: 13, color: COLORS.danger, fontWeight: '600', marginTop: 20 },
  footer: { fontSize: 12, color: '#8A8A8E', textAlign: 'center', marginTop: 24 },
});
