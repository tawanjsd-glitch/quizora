import React, { useContext, useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ProgressBar } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { UserContext } from '../context/UserContext';
import { getQuestions, insertScore, getTopScores } from '../api/quizApi';
import { thaiErrorMessage } from '../api/supabase';
import { CHOICE_LABELS, CHOICE_LETTERS } from '../utils/quizConstants';
import { COLORS, styles as app } from '../styles/appStyles';

// อ่านข้อความของตัวเลือกจากคำถาม เช่น getChoiceText(item, 'A') -> item.choice_a
const getChoiceText = (question, letter) => {
  if (!letter) return 'ไม่ได้ตอบ (หมดเวลา)';
  return question[`choice_${letter.toLowerCase()}`];
};

// แปลง 'A' - 'D' เป็น 'ก' - 'ง'
const getChoiceLabel = (letter) => CHOICE_LABELS[CHOICE_LETTERS.indexOf(letter)] || '-';

// หน้า 8: สรุปผลคะแนน - รับ answers กับ correct จากหน้า PlayQuiz แล้วบันทึกลงตาราง scores
export default function ResultScreen({ navigation, route }) {
  const { user, profile } = useContext(UserContext);
  const params = route.params || {};
  const quiz = params.quiz || {};
  const answers = params.answers || [];
  const correct = params.correct || 0;
  const total = answers.length;
  const percent = total > 0 ? Math.round((correct / total) * 100) : 0;

  const [questions, setQuestions] = useState([]);
  const [rank, setRank] = useState(null);
  const [players, setPlayers] = useState(0);
  const [saving, setSaving] = useState(true);

  const message =
    percent >= 80 ? 'เยี่ยมมาก! 🎉' : percent >= 50 ? 'ทำได้ดี พยายามอีกนิด ✌️' : 'ไม่เป็นไร ลองทบทวนแล้วเล่นอีกครั้ง 💪';

  // Create: บันทึกคะแนนลงตาราง scores ครั้งเดียวตอนเข้าหน้า
  useEffect(() => {
    const saveScore = async () => {
      try {
        const questionList = await getQuestions(quiz.id);
        setQuestions(questionList);

        const newScore = await insertScore({
          quiz_id: quiz.id,
          quiz_title: quiz.title,
          user_id: user.id,
          player_name: profile?.full_name || user.email,
          correct_count: correct,
          total_count: total,
          percent,
        });

        // Read: ดึงคะแนนทั้งหมดของควิซนี้ มาหาว่าเราได้อันดับที่เท่าไร
        const board = await getTopScores(quiz.id, 100);
        setRank(board.findIndex((item) => item.id === newScore.id) + 1);
        setPlayers(board.length);
      } catch (error) {
        console.error('Error:', thaiErrorMessage(error));
      } finally {
        setSaving(false);
      }
    };
    if (quiz.id) {
      saveScore();
    } else {
      setSaving(false);
    }
  }, []);

  return (
    <SafeAreaView style={app.safe} edges={['bottom', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.quizName} numberOfLines={1}>
          {quiz.title || 'สรุปผลคะแนน'}
        </Text>

        {/* การ์ดคะแนน */}
        <View style={[styles.scoreCard, app.cardShadow]}>
          <Text style={styles.scoreTitle}>คะแนนของคุณ</Text>
          <Text style={styles.score}>
            {correct}/{total}
          </Text>
          <Text style={styles.percentText}>{percent}%</Text>
          <ProgressBar progress={percent / 100} color={COLORS.primary} style={styles.progress} />
          <Text style={styles.message}>{message}</Text>
        </View>

        <View style={styles.rankRow}>
          <Ionicons name="medal-outline" size={20} color={COLORS.primary} />
          {saving ? (
            <Text style={styles.rankText}>กำลังบันทึกคะแนน...</Text>
          ) : rank ? (
            <Text style={styles.rankText}>
              อันดับที่ {rank} จาก {players} คน ในควิซนี้
            </Text>
          ) : (
            <Text style={styles.rankText}>บันทึกคะแนนไม่สำเร็จ</Text>
          )}
        </View>

        {/* ปุ่ม: เล่นอีกครั้ง / กลับหน้าแรก / ดูกระดานผู้นำ */}
        <TouchableOpacity
          style={[app.primaryButton, styles.gapTop, app.row]}
          onPress={() => navigation.replace('PlayQuiz', { quiz })}
        >
          <Ionicons name="replay-outline" size={20} color="#FFFFFF" />
          <Text style={app.primaryButtonText}> เล่นอีกครั้ง</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[app.outlineButton, styles.gapTop]}
          onPress={() => navigation.popToTop()}
        >
          <Text style={app.outlineButtonText}>กลับหน้าแรก</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[app.secondaryButton, styles.gapTop]}
          onPress={() => navigation.navigate('Main', { screen: 'Leaderboard' })}
        >
          <Text style={app.secondaryButtonText}>ดูกระดานผู้นำ</Text>
        </TouchableOpacity>

        {/* ทบทวนคำตอบทุกข้อ */}
        <Text style={app.sectionTitle}>ทบทวนคำตอบ</Text>
        {questions.map((item, i) => {
          const mine = answers[i];
          const isCorrect = mine === item.correct_answer;
          return (
            <View
              key={item.id}
              style={[styles.reviewRow, isCorrect ? styles.reviewCorrect : styles.reviewWrong]}
            >
              <Ionicons
                name={isCorrect ? 'checkmark-circle' : 'close-circle'}
                size={22}
                color={isCorrect ? COLORS.success : COLORS.danger}
                style={styles.reviewIcon}
              />
              <View style={{ flex: 1 }}>
                <Text style={styles.reviewQuestion}>
                  {i + 1}. {item.question_text}
                </Text>
                <Text style={app.mutedText}>
                  คำตอบของคุณ: {mine ? `${getChoiceLabel(mine)} ` : ''}
                  {getChoiceText(item, mine)}
                </Text>
                {!isCorrect && (
                  <Text style={styles.reviewAnswer}>
                    เฉลย: {getChoiceLabel(item.correct_answer)} {getChoiceText(item, item.correct_answer)}
                  </Text>
                )}
              </View>
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 20, paddingBottom: 32 },
  quizName: { fontSize: 13, color: COLORS.sub, marginBottom: 10 },
  scoreCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  scoreTitle: { fontSize: 14, color: COLORS.sub },
  score: { fontSize: 52, fontWeight: 'bold', color: COLORS.primary, marginTop: 4 },
  percentText: { fontSize: 18, fontWeight: 'bold', color: COLORS.text, marginBottom: 10 },
  progress: { width: '100%', height: 8, borderRadius: 4 },
  message: { fontSize: 15, color: COLORS.text, marginTop: 14 },
  rankRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 14,
    marginBottom: 6,
  },
  rankText: { fontSize: 14, color: COLORS.text, fontWeight: '600' },
  gapTop: { marginTop: 10 },
  reviewRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
  },
  reviewCorrect: { borderColor: '#BBE5C8' },
  reviewWrong: { borderColor: '#F5C6C4' },
  reviewIcon: { marginRight: 8, marginTop: 2 },
  reviewQuestion: { fontSize: 14, color: COLORS.text, fontWeight: '600' },
  reviewAnswer: { fontSize: 13, color: COLORS.success, fontWeight: '600', marginTop: 2 },
});
