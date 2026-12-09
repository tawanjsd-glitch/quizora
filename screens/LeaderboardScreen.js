import React, { useContext, useState, useCallback } from 'react';
import { View, Text, ScrollView, StyleSheet, ActivityIndicator, StatusBar, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { UserContext } from '../context/UserContext';
import { getAllScores } from '../api/quizApi';
import { thaiErrorMessage } from '../api/supabase';
import { COLORS, styles as app } from '../styles/appStyles';

const MEDALS = ['🥇', '🥈', '🥉'];

// หน้า 9: กระดานผู้นำ - อ่านตาราง scores มารวมคะแนนด้วย reduce
export default function LeaderboardScreen() {
  const { user } = useContext(UserContext);
  const [players, setPlayers] = useState([]);
  const [popular, setPopular] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadLeaderboard = useCallback(async () => {
    try {
      const scoreList = await getAllScores(); // Read

      // reduce: รวมคะแนนของผู้เล่นแต่ละคนไว้ใน object เดียว
      const grouped = scoreList.reduce((acc, item) => {
        const key = item.user_id || item.player_name;
        if (!acc[key]) {
          acc[key] = { name: item.player_name || 'ผู้เล่น', plays: 0, totalPercent: 0, best: 0 };
        }
        acc[key].plays += 1;
        acc[key].totalPercent += item.percent;
        acc[key].best = Math.max(acc[key].best, item.percent);
        return acc;
      }, {});

      // แปลงเป็น array คำนวณคะแนนเฉลี่ย เรียงจากมากไปน้อย แล้วเอา 10 คนแรก
      setPlayers(
        Object.keys(grouped)
          .map((key) => ({
            ...grouped[key], // Spread
            id: key,
            avg: Math.round(grouped[key].totalPercent / grouped[key].plays),
          }))
          .sort((a, b) => b.avg - a.avg || b.best - a.best)
          .slice(0, 10)
      );

      // reduce: นับจำนวนครั้งที่แต่ละควิซถูกเล่น
      const playCount = scoreList.reduce((acc, item) => {
        acc[item.quiz_title] = (acc[item.quiz_title] || 0) + 1;
        return acc;
      }, {});
      setPopular(
        Object.keys(playCount)
          .map((title) => ({ title, plays: playCount[title] }))
          .sort((a, b) => b.plays - a.plays)
          .slice(0, 3)
      );
    } catch (error) {
      Alert.alert('โหลดกระดานผู้นำไม่สำเร็จ', thaiErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { loadLeaderboard(); }, [loadLeaderboard]));

  return (
    <SafeAreaView style={app.safe} edges={['bottom', 'left', 'right']}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.heading}>🏆 กระดานผู้นำ</Text>
        <Text style={app.subtitle}>อันดับจากคะแนนเฉลี่ยของทุกควิซ (10 คนแรก)</Text>

        {loading ? (
          <ActivityIndicator size="large" color={COLORS.primary} style={styles.loader} />
        ) : players.length === 0 ? (
          <View style={app.emptyBox}>
            <Ionicons name="trophy-outline" size={44} color="#C4C4C8" />
            <Text style={[app.mutedText, { marginTop: 8 }]}>ยังไม่มีผู้เล่น เล่นควิซแล้วมาขึ้นกระดานกันเถอะ</Text>
          </View>
        ) : (
          <>
            {/* 3 อันดับแรก */}
            <View style={styles.podiumRow}>
              {players.slice(0, 3).map((item, index) => (
                <View key={item.id} style={[styles.podiumCard, item.id === user?.id && styles.podiumCardMine]}>
                  <Text style={styles.medal}>{MEDALS[index]}</Text>
                  <Text style={styles.podiumName} numberOfLines={1}>
                    {item.name}
                  </Text>
                  <Text style={styles.podiumScore}>{item.avg}%</Text>
                  <Text style={app.mutedText}>เล่น {item.plays} ครั้ง</Text>
                </View>
              ))}
            </View>

            {/* อันดับ 4 ขึ้นไป */}
            {players.slice(3).map((item, index) => (
              <View key={item.id} style={[styles.rankRow, item.id === user?.id && styles.rankRowMine]}>
                <Text style={styles.rankNumber}>{index + 4}</Text>
                <Ionicons name="person-circle-outline" size={28} color="#C4C4C8" />
                <Text style={styles.rankName} numberOfLines={1}>
                  {item.name}
                  {item.id === user?.id ? ' (คุณ)' : ''}
                </Text>
                <Text style={styles.rankScore}>{item.avg}%</Text>
              </View>
            ))}
          </>
        )}

        <Text style={app.sectionTitle}>🔥 ควิซที่ถูกเล่นมากที่สุด</Text>
        {popular.length === 0 ? (
          <Text style={app.mutedText}>ยังไม่มีข้อมูล</Text>
        ) : (
          popular.map((item, index) => (
            <View key={item.title} style={styles.popularRow}>
              <Text style={styles.rankNumber}>{index + 1}</Text>
              <Text style={styles.rankName} numberOfLines={1}>
                {item.title}
              </Text>
              <Text style={styles.popularCount}>{item.plays} ครั้ง</Text>
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 20, paddingBottom: 32 },
  heading: { fontSize: 22, fontWeight: 'bold', color: COLORS.text },
  loader: { marginTop: 30 },
  podiumRow: { flexDirection: 'row', gap: 10, marginTop: 16 },
  podiumCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  podiumCardMine: { borderColor: COLORS.primary, borderWidth: 2 },
  medal: { fontSize: 30 },
  podiumName: { fontSize: 14, fontWeight: 'bold', color: COLORS.text, marginTop: 6 },
  podiumScore: { fontSize: 18, fontWeight: 'bold', color: COLORS.primary, marginVertical: 2 },
  rankRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  rankRowMine: { backgroundColor: COLORS.primaryLight, borderColor: COLORS.primary },
  rankNumber: { width: 30, fontSize: 14, fontWeight: 'bold', color: COLORS.sub },
  rankName: { flex: 1, fontSize: 14, color: COLORS.text, marginLeft: 8 },
  rankScore: { fontSize: 14, fontWeight: 'bold', color: COLORS.primary },
  popularRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  popularCount: { fontSize: 13, fontWeight: 'bold', color: COLORS.warning },
});
