import React, { useContext, useState, useCallback } from 'react';
import { View, Text, ScrollView, StyleSheet, Image, Alert, ActivityIndicator, Share } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { Button, Chip } from 'react-native-paper';
import { UserContext } from '../context/UserContext';
import { getQuizById, getQuestions, getTopScores, deleteQuiz } from '../api/quizApi';
import { thaiErrorMessage } from '../api/supabase';
import { COLORS, styles as app } from '../styles/appStyles';

// หน้า 5: รายละเอียดควิซ - รับ object ควิซจากหน้าก่อนผ่าน route.params
export default function QuizDetailScreen({ navigation, route }) {
  const { user } = useContext(UserContext);
  const params = route.params || {}; // กันกรณีเปิดหน้าโดยไม่ส่งข้อมูล
  const initialQuiz = params.quiz || null;

  const [quiz, setQuiz] = useState(initialQuiz);
  const [questions, setQuestions] = useState([]);
  const [topScores, setTopScores] = useState([]);
  const [loading, setLoading] = useState(true);

  // อ่านข้อมูลล่าสุดทุกครั้งที่หน้านี้มาแสดง (เช่น กลับจากหน้าแก้ไข)
  const loadDetail = async () => {
    if (!initialQuiz) {
      setLoading(false);
      return;
    }
    try {
      const fresh = await getQuizById(initialQuiz.id);
      const questionList = await getQuestions(initialQuiz.id);
      const scores = await getTopScores(initialQuiz.id, 3);
      setQuiz(fresh || initialQuiz);
      setQuestions(questionList);
      setTopScores(scores);
    } catch (error) {
      Alert.alert('โหลดข้อมูลไม่สำเร็จ', thaiErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(useCallback(() => { loadDetail(); }, []));

  if (!quiz) {
    return (
      <View style={app.center}>
        <Text style={app.title}>ไม่พบควิซ</Text>
        <Button mode="contained" onPress={() => navigation.goBack()} style={[app.paperButton, { marginTop: 16 }]}>
          กลับ
        </Button>
      </View>
    );
  }

  // ลบและแก้ไขได้เฉพาะเจ้าของควิซ
  const isOwner = !!user && quiz.owner_id === user.id;

  const handlePlay = () => {
    if (questions.length === 0) {
      Alert.alert('ยังเล่นไม่ได้', 'ควิซนี้ยังไม่มีคำถาม');
      return;
    }
    navigation.navigate('PlayQuiz', { quiz }); // ส่งควิซไปหน้าเล่น
  };

  // ใช้เครื่องมือแชร์ของเครื่อง เพื่อชวนเพื่อนมาเล่นด้วยรหัส
  const handleShare = async () => {
    try {
      await Share.share({
        message: `มาเล่นควิซ "${quiz.title}" บน Quizora กันเถอะ! รหัสควิซ: ${quiz.code}`,
      });
    } catch (error) {
      console.error('Error:', error.message);
    }
  };

  // Delete: ลบควิซ (ลบรูปใน Storage + คำถาม + คะแนน + ตัวควิซ)
  const handleDelete = () => {
    Alert.alert('ยืนยันการลบ', `ต้องการลบควิซ "${quiz.title}" ใช่ไหม?`, [
      { text: 'ยกเลิก', style: 'cancel' },
      {
        text: 'ลบควิซ',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteQuiz(quiz);
            navigation.goBack();
          } catch (error) {
            Alert.alert('ลบไม่สำเร็จ', thaiErrorMessage(error));
          }
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={app.safe} edges={['bottom', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* รูปปกควิซ: ถ้าไม่มีรูป แสดงกล่องสีม่วงแทน */}
        {quiz.image_url ? (
          <Image source={{ uri: quiz.image_url }} style={styles.cover} />
        ) : (
          <View style={styles.coverPlaceholder}>
            <Image source={require('../img/symbols_17170214.png')} style={styles.coverIcon} />
          </View>
        )}

        <Text style={styles.quizTitle}>{quiz.title}</Text>
        <View style={styles.chipRow}>
          <Chip icon="shape-outline" style={styles.chip}>
            {quiz.category || 'ทั่วไป'}
          </Chip>
          <Chip icon="help-circle-outline" style={styles.chip}>
            {questions.length} ข้อ
          </Chip>
          <Chip icon="key-variant" style={styles.chip}>
            รหัส {quiz.code}
          </Chip>
        </View>
        <Text style={styles.ownerText}>
          สร้างโดย {quiz.owner_name || 'Quizora'}
          {isOwner ? ' (คุณเอง)' : ''}
        </Text>

        <Text style={styles.description}>{quiz.description || 'ไม่มีคำอธิบายควิซ'}</Text>

        <Button
          mode="contained"
          icon="play"
          onPress={handlePlay}
          style={[app.paperButton, styles.mainButton]}
          contentStyle={app.buttonContent}
          labelStyle={app.buttonLabel}
        >
          เล่นเดี่ยว
        </Button>
        <Button
          mode="outlined"
          icon="share-variant"
          textColor={COLORS.primary}
          onPress={handleShare}
          style={[app.paperButton, styles.mainButton]}
          contentStyle={app.buttonContent}
          labelStyle={app.buttonLabel}
        >
          ชวนเพื่อนเล่น
        </Button>

        {isOwner && (
          <View style={styles.ownerRow}>
            <Button
              mode="outlined"
              icon="pencil"
              textColor={COLORS.primary}
              onPress={() => navigation.navigate('QuizForm', { quiz })}
              style={[app.paperButton, styles.ownerButton]}
            >
              แก้ไขควิซ
            </Button>
            <Button
              mode="text"
              icon="delete"
              textColor={COLORS.danger}
              onPress={handleDelete}
              style={styles.ownerButton}
            >
              ลบควิซ
            </Button>
          </View>
        )}

        <Text style={app.sectionTitle}>ตัวอย่างคำถาม</Text>
        {loading ? (
          <ActivityIndicator size="large" color={COLORS.primary} />
        ) : questions.length === 0 ? (
          <Text style={app.mutedText}>ยังไม่มีคำถามในควิซนี้</Text>
        ) : (
          questions.slice(0, 3).map((item, index) => (
            <View key={item.id} style={styles.questionRow}>
              <View style={styles.numberBadge}>
                <Text style={styles.numberText}>{index + 1}</Text>
              </View>
              <Text style={styles.questionText} numberOfLines={2}>
                {item.question_text}
              </Text>
            </View>
          ))
        )}
        {questions.length > 3 && (
          <Text style={app.mutedText}>...และอีก {questions.length - 3} ข้อ กดเล่นเพื่อดูทั้งหมด</Text>
        )}

        <Text style={app.sectionTitle}>🏆 ผู้เล่นที่ทำคะแนนสูงสุด</Text>
        {topScores.length === 0 ? (
          <Text style={app.mutedText}>ยังไม่มีผู้เล่น มาเป็นคนแรกเลย!</Text>
        ) : (
          topScores.map((item, index) => (
            <View key={item.id} style={styles.scoreRow}>
              <Text style={styles.scoreRank}>#{index + 1}</Text>
              <Text style={styles.scoreName} numberOfLines={1}>
                {item.player_name}
              </Text>
              <Text style={styles.scoreValue}>
                {item.correct_count}/{item.total_count} ({item.percent}%)
              </Text>
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 20, paddingBottom: 32 },
  cover: { width: '100%', height: 170, borderRadius: 14, backgroundColor: COLORS.primaryLight },
  coverPlaceholder: {
    height: 170,
    borderRadius: 14,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  coverIcon: { width: 130, height: 130, resizeMode: 'contain' },
  quizTitle: { fontSize: 22, fontWeight: 'bold', color: COLORS.text, marginTop: 14 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 },
  chip: { backgroundColor: '#FFFFFF' },
  ownerText: { fontSize: 13, color: COLORS.sub, marginTop: 8 },
  description: { fontSize: 14, color: '#444444', lineHeight: 21, marginTop: 12, marginBottom: 16 },
  mainButton: { marginTop: 10 },
  ownerRow: { flexDirection: 'row', gap: 10, marginTop: 6 },
  ownerButton: { flex: 1 },
  questionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  numberBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  numberText: { color: COLORS.primary, fontWeight: 'bold' },
  questionText: { flex: 1, fontSize: 14, color: COLORS.text },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  scoreRank: { width: 36, fontSize: 14, fontWeight: 'bold', color: COLORS.primary },
  scoreName: { flex: 1, fontSize: 14, color: COLORS.text },
  scoreValue: { fontSize: 14, fontWeight: 'bold', color: COLORS.success },
});
