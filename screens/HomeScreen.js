import React, { useContext, useState, useEffect, useCallback } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, Modal, Alert, ActivityIndicator, Image, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { Card } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { UserContext } from '../context/UserContext';
import { getQuizzes, getAllQuestions, getQuizByCode } from '../api/quizApi';
import { getRandomQuote } from '../api/externalApi';
import { thaiErrorMessage } from '../api/supabase';
import { CATEGORIES } from '../utils/quizConstants';
import { COLORS, styles as app } from '../styles/appStyles';

// หน้า 4: Home - รายการควิซ (Read) + ค้นหา + เข้าร่วมด้วยรหัส + คำคมจาก API ภายนอก
export default function HomeScreen({ navigation }) {
  const { profile, user } = useContext(UserContext);
  const displayName = profile?.full_name || user?.email || '';

  const [quizzes, setQuizzes] = useState([]);
  const [questionCount, setQuestionCount] = useState({}); // { quizId: จำนวนข้อ }
  const [loading, setLoading] = useState(true);
  const [searchText, setSearchText] = useState('');
  const [category, setCategory] = useState('ทั้งหมด');

  const [quote, setQuote] = useState(null);
  const [quoteLoading, setQuoteLoading] = useState(true);

  const [codeModal, setCodeModal] = useState(false);
  const [joinCode, setJoinCode] = useState('');

  // โหลดรายการควิซทุกครั้งที่หน้านี้มาแสดง (เช่น กลับจากหน้าสร้าง/แก้ไข/ลบ)
  const loadQuizzes = async () => {
    try {
      const quizList = await getQuizzes(); // await ทีละคำสั่ง
      const allQuestions = await getAllQuestions();
      setQuizzes(quizList);
      // reduce: นับจำนวนข้อของแต่ละควิซ -> { quizId: จำนวนข้อ }
      setQuestionCount(
        allQuestions.reduce((acc, item) => {
          acc[item.quiz_id] = (acc[item.quiz_id] || 0) + 1;
          return acc;
        }, {})
      );
    } catch (error) {
      Alert.alert('โหลดรายการควิซไม่สำเร็จ', thaiErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(useCallback(() => { loadQuizzes(); }, []));

  // โหลดคำคมจาก API ภายนอก (DummyJSON) เขียนแบบ .then ตาม Week 7
  const loadQuote = () => {
    setQuoteLoading(true);
    getRandomQuote().then((data) => {
      setQuote(data);
      setQuoteLoading(false);
    });
  };

  useEffect(() => { loadQuote(); }, []);

  // เข้าร่วมด้วยรหัส: ค้นหาควิซจากตาราง quizzes ด้วย .eq('code', ...)
  const handleJoinByCode = async () => {
    const code = joinCode.trim().toUpperCase();
    if (code === '') {
      Alert.alert('แจ้งเตือน', 'กรุณากรอกรหัสควิซ');
      return;
    }
    try {
      const quiz = await getQuizByCode(code);
      if (!quiz) {
        Alert.alert('ไม่พบควิซ', `ไม่มีควิซที่ใช้รหัส ${code}`);
        return;
      }
      setCodeModal(false);
      setJoinCode('');
      navigation.navigate('QuizDetail', { quiz }); // ส่ง object ควิซไปหน้ารายละเอียด
    } catch (error) {
      Alert.alert('ผิดพลาด', thaiErrorMessage(error));
    }
  };

  // filter: ค้นหาจากชื่อ / หมวดหมู่ / รหัส และเลือกหมวดหมู่
  const keyword = searchText.trim().toLowerCase();
  const visibleQuizzes = quizzes.filter(
    (item) =>
      (category === 'ทั้งหมด' || item.category === category) &&
      ((item.title || '').toLowerCase().includes(keyword) ||
        (item.category || '').toLowerCase().includes(keyword) ||
        (item.code || '').toLowerCase().includes(keyword))
  );

  // ควิซแนะนำวันนี้: เปลี่ยนไปตามวันที่
  const featured = quizzes.length > 0 ? quizzes[new Date().getDate() % quizzes.length] : null;

  return (
    <SafeAreaView style={app.safe} edges={['bottom', 'left', 'right']}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />
      <View style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <Text style={app.title}>สวัสดี {displayName} 👋</Text>
          <Text style={app.subtitle}>พร้อมทบทวนหรือยัง?</Text>

          {/* ช่องค้นหา */}
          <View style={styles.searchBox}>
            <Image source={require('../img/search_9897885.png')} style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="ค้นหาควิซหรือหมวดหมู่"
              placeholderTextColor="#999999"
              value={searchText}
              onChangeText={setSearchText}
            />
            {searchText !== '' && (
              <TouchableOpacity onPress={() => setSearchText('')}>
                <Ionicons name="close-circle" size={18} color="#999999" />
              </TouchableOpacity>
            )}
          </View>

          {/* ปุ่มลัด: สร้างควิซใหม่ / เข้าร่วมด้วยรหัส */}
          <View style={styles.quickRow}>
            <TouchableOpacity
              style={[app.primaryButton, styles.quickBtn]}
              onPress={() => navigation.navigate('QuizForm')}
            >
              <Ionicons name="add-circle-outline" size={20} color="#FFFFFF" />
              <Text style={app.primaryButtonText}>สร้างควิซใหม่</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[app.secondaryButton, styles.quickBtn]}
              onPress={() => setCodeModal(true)}
            >
              <Ionicons name="qr-code-outline" size={20} color={COLORS.primary} />
              <Text style={app.secondaryButtonText}>เข้าร่วมด้วยรหัส</Text>
            </TouchableOpacity>
          </View>

          {/* คำคมประจำวัน จาก API ภายนอก */}
          <View style={styles.quoteCard}>
            <View style={app.rowBetween}>
              <Text style={styles.quoteLabel}>💬 คำคมประจำวัน</Text>
              <TouchableOpacity onPress={loadQuote}>
                <Ionicons name="refresh-outline" size={20} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
            {quoteLoading ? (
              <Text style={styles.quoteAuthor}>กำลังโหลดจาก API...</Text>
            ) : quote ? (
              <>
                <Text style={styles.quoteText}>“{quote.quote}”</Text>
                <Text style={styles.quoteAuthor}>— {quote.author}</Text>
              </>
            ) : (
              <Text style={styles.quoteAuthor}>เชื่อมต่อ API ไม่สำเร็จ (ตรวจสอบอินเทอร์เน็ต)</Text>
            )}
          </View>

          {/* ควิซแนะนำวันนี้ (แสดงเมื่อยังไม่ได้ค้นหา) */}
          {featured && keyword === '' && category === 'ทั้งหมด' && (
            <TouchableOpacity
              style={styles.featuredCard}
              onPress={() => navigation.navigate('QuizDetail', { quiz: featured })}
            >
              <Text style={styles.featuredLabel}>⭐ ควิซแนะนำวันนี้</Text>
              <Text style={styles.featuredTitle}>{featured.title}</Text>
              <Text style={styles.featuredMeta}>
                {featured.category} · {questionCount[featured.id] || 0} ข้อ · โดย {featured.owner_name || 'Quizora'}
              </Text>
            </TouchableOpacity>
          )}

          {/* เลือกหมวดหมู่ */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
            {['ทั้งหมด', ...CATEGORIES].map((item) => {
              const active = category === item;
              return (
                <TouchableOpacity
                  key={item}
                  style={[styles.chip, active && styles.chipActive]}
                  onPress={() => setCategory(item)}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>{item}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* รายการควิซ: map วาดการ์ดทีละควิซ */}
          <Text style={styles.listTitle}>ควิซทั้งหมด ({visibleQuizzes.length})</Text>
          {loading ? (
            <ActivityIndicator size="large" color={COLORS.primary} style={styles.loader} />
          ) : visibleQuizzes.length === 0 ? (
            <View style={app.emptyBox}>
              <Ionicons name="search-outline" size={44} color="#C4C4C8" />
              <Text style={[app.mutedText, { marginTop: 8 }]}>
                ไม่พบควิซ ลองค้นหาด้วยคำอื่น หรือสร้างควิซใหม่
              </Text>
            </View>
          ) : (
            visibleQuizzes.map((item) => (
              <Card
                key={item.id}
                style={styles.quizCard}
                onPress={() => navigation.navigate('QuizDetail', { quiz: item })}
              >
                {item.image_url ? (
                  <Card.Cover style={styles.cover} source={{ uri: item.image_url }} />
                ) : (
                  <View style={styles.coverPlaceholder}>
                    <Ionicons name="school-outline" size={44} color="#FFFFFF" />
                  </View>
                )}
                <Card.Content style={styles.cardContent}>
                  <Text style={styles.quizTitle}>{item.title}</Text>
                  <Text style={styles.quizMeta}>
                    {item.category} · {questionCount[item.id] || 0} ข้อ · โดย {item.owner_name || 'Quizora'}
                  </Text>
                </Card.Content>
              </Card>
            ))
          )}
        </ScrollView>
      </View>

      {/* Modal กรอกรหัสเข้าร่วม (แบบเดียวกับ Modal ใน Week 6) */}
      <Modal visible={codeModal} transparent={true} animationType="fade" onRequestClose={() => setCodeModal(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>เข้าร่วมด้วยรหัส</Text>
            <Text style={app.mutedText}>ถามเจ้าของควิซเพื่อขอรหัส 6 ตัว</Text>
            <TextInput
              style={[app.textInput, styles.codeInput]}
              placeholder="เช่น K7P2XQ"
              placeholderTextColor="#999999"
              autoCapitalize="characters"
              maxLength={6}
              value={joinCode}
              onChangeText={setJoinCode}
            />
            <TouchableOpacity style={[app.primaryButton, { marginTop: 14 }]} onPress={handleJoinByCode}>
              <Text style={app.primaryButtonText}>ค้นหาควิซ</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[app.secondaryButton, { marginTop: 10 }]} onPress={() => setCodeModal(false)}>
              <Text style={app.secondaryButtonText}>ยกเลิก</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 20, paddingBottom: 32 },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginTop: 16,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#E6E4F0',
  },
  searchIcon: { width: 18, height: 18, marginRight: 8, resizeMode: 'contain' },
  searchInput: { flex: 1, height: 46, fontSize: 14, color: COLORS.text },
  quickRow: { flexDirection: 'row', gap: 10, marginTop: 14 },
  quickBtn: { flex: 1, flexDirection: 'row', gap: 6 },
  quoteCard: { backgroundColor: COLORS.primary, borderRadius: 14, padding: 16, marginTop: 16 },
  quoteLabel: { color: '#DDD9F7', fontSize: 12, fontWeight: '600' },
  quoteText: { color: '#FFFFFF', fontSize: 15, lineHeight: 22, marginTop: 8, fontStyle: 'italic' },
  quoteAuthor: { color: '#DDD9F7', fontSize: 13, marginTop: 6, textAlign: 'right' },
  featuredCard: {
    backgroundColor: COLORS.primaryDark,
    borderRadius: 14,
    padding: 16,
    marginTop: 14,
    borderWidth: 1,
    borderColor: '#7A6CE0',
  },
  featuredLabel: { color: '#DDD9F7', fontSize: 12 },
  featuredTitle: { color: '#FFFFFF', fontSize: 18, fontWeight: 'bold', marginTop: 4 },
  featuredMeta: { color: '#DDD9F7', fontSize: 13, marginTop: 4 },
  chipRow: { gap: 8, paddingVertical: 16 },
  chip: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText: { fontSize: 13, color: COLORS.sub, fontWeight: '600' },
  chipTextActive: { color: '#FFFFFF' },
  listTitle: { fontSize: 16, fontWeight: 'bold', color: COLORS.text, marginBottom: 10 },
  loader: { marginTop: 20 },
  quizCard: { marginBottom: 14, borderRadius: 14, overflow: 'hidden', backgroundColor: '#FFFFFF' },
  cover: { height: 130 },
  coverPlaceholder: { height: 130, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' },
  cardContent: { paddingVertical: 12 },
  quizTitle: { fontSize: 16, fontWeight: 'bold', color: COLORS.text },
  quizMeta: { fontSize: 13, color: COLORS.sub, marginTop: 4 },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalBox: { backgroundColor: '#FFFFFF', borderRadius: 16, padding: 20, width: '100%' },
  modalTitle: { fontSize: 18, fontWeight: 'bold', color: COLORS.text, marginBottom: 4 },
  codeInput: { marginTop: 14, textAlign: 'center', fontSize: 20, letterSpacing: 4, fontWeight: 'bold' },
});
