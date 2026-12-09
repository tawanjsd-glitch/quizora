import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { getQuestions } from '../api/quizApi';
import { thaiErrorMessage } from '../api/supabase';
import { CHOICE_KEYS, CHOICE_LABELS, CHOICE_LETTERS, TIME_PER_QUESTION } from '../utils/quizConstants';
import { COLORS, styles as app } from '../styles/appStyles';

// แปลงแถวคำถาม 1 แถวเป็น array ของตัวเลือก [{ letter, label, text }]
// item[key] คือการอ่านค่าจาก object ด้วยชื่อ key ที่คำนวณได้ (choice_a - choice_d)
const getChoices = (item) =>
  CHOICE_KEYS.map((key, i) => ({ letter: CHOICE_LETTERS[i], label: CHOICE_LABELS[i], text: item[key] }));

// หน้า 7: เล่นควิซ - นับเวลา 20 วินาทีต่อข้อ ตอบแล้วแสดงเฉลย จบแล้วส่งคะแนนไปหน้าสรุปผล
export default function PlayQuizScreen({ navigation, route }) {
  const params = route.params || {};
  const quiz = params.quiz || { id: null, title: 'ควิซ' };

  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [index, setIndex] = useState(0); // ข้อปัจจุบัน
  const [selected, setSelected] = useState(null); // ตัวเลือกที่กดในข้อนี้
  const [answers, setAnswers] = useState([]); // คำตอบสะสมทุกข้อ เช่น ['A', null, 'C']
  const [revealed, setRevealed] = useState(false); // กำลังแสดงเฉลย
  const [feedback, setFeedback] = useState(''); // 'correct' | 'wrong' | 'timeout'
  const [timeLeft, setTimeLeft] = useState(TIME_PER_QUESTION);

  // useRef: เก็บ timer และกันเคสตอบซ้ำ
  const nextTimer = useRef(null);
  const lockedRef = useRef(false);

  // โหลดคำถามครั้งแรกครั้งเดียว
  useEffect(() => {
    const loadQuestions = async () => {
      try {
        const data = await getQuestions(quiz.id);
        setQuestions(data);
      } catch (error) {
        Alert.alert('โหลดคำถามไม่สำเร็จ', thaiErrorMessage(error));
      } finally {
        setLoading(false);
      }
    };
    loadQuestions();
    return () => clearTimeout(nextTimer.current); // cleanup: ลบ timer ตอนออกจากหน้า
  }, []);

  // นับเวลาถอยหลังของข้อปัจจุบัน: เริ่มใหม่ทุกครั้งที่เปลี่ยนข้อ (index เปลี่ยน)
  useEffect(() => {
    if (questions.length === 0) return;
    setTimeLeft(TIME_PER_QUESTION);
    const timer = setInterval(() => setTimeLeft((value) => value - 1), 1000);
    return () => clearInterval(timer); // cleanup: ลบ timer เมื่อเปลี่ยนข้อหรือออกจากหน้า
  }, [index, questions.length]);

  // เมื่อเวลาหมดและยังไม่ได้ตอบ ให้ถือว่าตอบผิดแล้วไปข้อถัดไป
  useEffect(() => {
    if (questions.length > 0 && timeLeft <= 0 && !revealed) {
      submitAnswer(null);
    }
  }, [timeLeft]);

  const submitAnswer = (picked) => {
    if (lockedRef.current) return; // ตอบข้อนี้ไปแล้ว
    lockedRef.current = true;

    const current = questions[index];
    const isCorrect = picked === current.correct_answer;
    const nextAnswers = [...answers, picked]; // Spread: เพิ่มคำตอบข้อใหม่ต่อท้าย array
    setSelected(picked);
    setRevealed(true);
    setFeedback(picked === null ? 'timeout' : isCorrect ? 'correct' : 'wrong');

    // แสดงเฉลยสั้นๆ 0.9 วินาที แล้วไปข้อถัดไป
    nextTimer.current = setTimeout(() => {
      if (index + 1 >= questions.length) {
        // จบควิซ: reduce นับข้อที่ตอบถูก แล้วส่งคะแนนไปหน้าสรุปผล
        const correct = questions.reduce(
          (sum, item, i) => sum + (nextAnswers[i] === item.correct_answer ? 1 : 0),
          0
        );
        navigation.replace('Result', { quiz, answers: nextAnswers, correct });
      } else {
        lockedRef.current = false;
        setAnswers(nextAnswers);
        setIndex(index + 1);
        setSelected(null);
        setRevealed(false);
        setFeedback('');
      }
    }, 900);
  };

  const handleQuit = () => {
    Alert.alert('ออกจากควิซ?', 'คะแนนครั้งนี้จะไม่ถูกบันทึก', [
      { text: 'เล่นต่อ', style: 'cancel' },
      { text: 'ออก', style: 'destructive', onPress: () => navigation.goBack() },
    ]);
  };

  if (loading) {
    return (
      <View style={app.loaderWrap}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  if (questions.length === 0) {
    return (
      <View style={app.center}>
        <Ionicons name="help-circle-outline" size={56} color="#C4C4C8" />
        <Text style={[app.title, { marginTop: 12 }]}>ควิซนี้ยังไม่มีคำถาม</Text>
        <TouchableOpacity style={[app.primaryButton, { marginTop: 16, minWidth: 160 }]} onPress={() => navigation.goBack()}>
          <Text style={app.primaryButtonText}>กลับ</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const current = questions[index];
  const progress = (index / questions.length) * 100;
  const seconds = Math.max(0, timeLeft);
  const isDanger = seconds <= 5;
  const correctLabel = CHOICE_LABELS[CHOICE_LETTERS.indexOf(current.correct_answer)];

  return (
    <SafeAreaView style={app.safe} edges={['bottom', 'left', 'right']}>
      <View style={styles.container}>
        {/* แถบบน: ข้อปัจจุบัน + เวลา */}
        <View style={app.rowBetween}>
          <Text style={styles.topText}>
            ข้อ {index + 1}/{questions.length}
          </Text>
          <View style={[styles.timeBox, isDanger && styles.timeBoxDanger]}>
            <Ionicons name="time-outline" size={16} color={isDanger ? COLORS.danger : COLORS.primary} />
            <Text style={[styles.timeText, isDanger && styles.timeTextDanger]}>
              00:{seconds < 10 ? '0' : ''}
              {seconds}
            </Text>
          </View>
        </View>

        {/* แถบความคืบหน้า */}
        <View style={styles.progressBg}>
          <View style={[styles.progressFill, { width: `${progress}%` }]} />
        </View>

        <Text style={styles.quizName} numberOfLines={1}>
          {quiz.title}
        </Text>

        <ScrollView contentContainerStyle={styles.questionArea}>
          <Text style={styles.question}>{current.question_text}</Text>

          {/* map: วาดตัวเลือก 4 ข้อ */}
          {getChoices(current).map((choice) => {
            const isPicked = selected === choice.letter;
            const isAnswer = current.correct_answer === choice.letter;
            let extraStyle = null;
            if (revealed && isAnswer) extraStyle = styles.choiceCorrect;
            else if (revealed && isPicked) extraStyle = styles.choiceWrong;
            else if (isPicked) extraStyle = styles.choiceSelected;
            return (
              <TouchableOpacity
                key={choice.letter}
                style={[styles.choiceButton, extraStyle]}
                activeOpacity={0.8}
                onPress={() => submitAnswer(choice.letter)}
              >
                <View style={styles.choiceBadge}>
                  <Text style={styles.choiceBadgeText}>{choice.label}</Text>
                </View>
                <Text style={styles.choiceText}>{choice.text}</Text>
              </TouchableOpacity>
            );
          })}

          {revealed && (
            <Text
              style={[
                styles.feedback,
                feedback === 'correct' ? styles.feedbackCorrect : styles.feedbackWrong,
              ]}
            >
              {feedback === 'correct'
                ? '✓ ถูกต้อง!'
                : feedback === 'wrong'
                  ? `✗ ยังไม่ถูก เฉลยคือข้อ ${correctLabel}`
                  : `⏰ หมดเวลา! เฉลยคือข้อ ${correctLabel}`}
            </Text>
          )}
        </ScrollView>

        <TouchableOpacity style={styles.quitButton} onPress={handleQuit}>
          <Text style={styles.quitButtonText}>ออกจากควิซ</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg, paddingHorizontal: 20, paddingTop: 16, paddingBottom: 20 },
  topText: { fontSize: 15, fontWeight: '600', color: COLORS.text },
  timeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.primaryLight,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  timeBoxDanger: { backgroundColor: '#FDECEC' },
  timeText: { fontSize: 15, fontWeight: 'bold', color: COLORS.primary },
  timeTextDanger: { color: COLORS.danger },
  progressBg: { height: 8, backgroundColor: '#E6E4F0', borderRadius: 4, marginTop: 12 },
  progressFill: { height: '100%', backgroundColor: COLORS.primary, borderRadius: 4 },
  quizName: { fontSize: 13, color: COLORS.sub, marginTop: 10, marginBottom: 14 },
  questionArea: { paddingBottom: 16 },
  question: { fontSize: 20, fontWeight: 'bold', color: COLORS.text, lineHeight: 30, marginBottom: 20 },
  choiceButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F0F7',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 14,
    marginBottom: 10,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  choiceSelected: { backgroundColor: COLORS.primaryLight, borderColor: COLORS.primary },
  choiceCorrect: { backgroundColor: '#E7F7EC', borderColor: COLORS.success },
  choiceWrong: { backgroundColor: '#FDECEC', borderColor: COLORS.danger },
  choiceBadge: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  choiceBadgeText: { fontWeight: 'bold', color: COLORS.primary },
  choiceText: { flex: 1, fontSize: 15, color: COLORS.text },
  feedback: { fontSize: 15, fontWeight: 'bold', textAlign: 'center', marginTop: 6 },
  feedbackCorrect: { color: COLORS.success },
  feedbackWrong: { color: COLORS.danger },
  quitButton: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  quitButtonText: { fontSize: 14, color: COLORS.sub, fontWeight: '600' },
});
