import React, { useContext, useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Image, Alert, ActivityIndicator, Platform, KeyboardAvoidingView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { TextInput, Button } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system/legacy';
import { UserContext } from '../context/UserContext';
import {
  insertQuiz, updateQuiz, getQuizById, getQuestions, insertQuestions, deleteQuestions,
  generateCode,
} from '../api/quizApi';
import { getTriviaQuestions } from '../api/externalApi';
import { thaiErrorMessage } from '../api/supabase';
import { CATEGORIES, CHOICE_KEYS, CHOICE_LABELS, CHOICE_LETTERS } from '../utils/quizConstants';
import { COLORS, styles as app } from '../styles/appStyles';

// คัดลอกรูปมาเก็บในเครื่อง แล้วคืน path ของไฟล์
async function saveImageLocal(uri, name) {
  const dest = FileSystem.documentDirectory + name + '_' + Date.now() + '.jpg';
  await FileSystem.copyAsync({ from: uri, to: dest });
  return dest;
}

// ลบไฟล์รูปในเครื่อง (ไม่ error ถ้าไม่มีไฟล์)
async function removeImageLocal(path) {
  await FileSystem.deleteAsync(path, { idempotent: true });
}

// สร้างคำถามว่าง 1 ข้อ
const emptyQuestion = () => ({
  question_text: '',
  choice_a: '',
  choice_b: '',
  choice_c: '',
  choice_d: '',
  correct_answer: 'A',
});

// ตรวจว่าคำถาม 1 ข้อกรอกครบไหม (โจทย์ + ตัวเลือกครบ 4 ข้อ)
const isComplete = (item) =>
  item.question_text.trim() !== '' &&
  item.choice_a.trim() !== '' &&
  item.choice_b.trim() !== '' &&
  item.choice_c.trim() !== '' &&
  item.choice_d.trim() !== '';

// หน้า 6: ฟอร์มสร้าง / แก้ไขควิซ (Create + Update) ใช้ฟอร์มเดียวกัน 2 โหมด
export default function QuizFormScreen({ navigation, route }) {
  const { user, profile } = useContext(UserContext);
  const editItem = route?.params?.quiz || null; // มีค่า = โหมดแก้ไข

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [imageUri, setImageUri] = useState(null);
  const [isNewImage, setIsNewImage] = useState(false); // เลือกรูปใหม่หรือยัง (ต้องคัดลอกเก็บในเครื่อง)
  const [originalImageUrl, setOriginalImageUrl] = useState(null); // รูปเดิมตอนเข้าโหมดแก้ไข
  const [questions, setQuestions] = useState([emptyQuestion()]);
  const [loadingOld, setLoadingOld] = useState(!!editItem);
  const [importing, setImporting] = useState(false);
  const [saving, setSaving] = useState(false);

  // โหมดแก้ไข: โหลดข้อมูลควิซเดิมมาแสดงในฟอร์ม (ทำงานครั้งแรกครั้งเดียว)
  useEffect(() => {
    if (!editItem) return;
    const loadOldQuiz = async () => {
      try {
        const oldQuiz = await getQuizById(editItem.id);
        const oldQuestions = await getQuestions(editItem.id);
        if (oldQuiz) {
          setTitle(oldQuiz.title || '');
          setDescription(oldQuiz.description || '');
          setCategory(oldQuiz.category || CATEGORIES[0]);
          setImageUri(oldQuiz.image_url || null);
          setOriginalImageUrl(oldQuiz.image_url || null);
        }
        setQuestions(oldQuestions.length > 0 ? oldQuestions : [emptyQuestion()]);
      } catch (error) {
        Alert.alert('โหลดข้อมูลไม่สำเร็จ', thaiErrorMessage(error));
      } finally {
        setLoadingOld(false);
      }
    };
    loadOldQuiz();
  }, []);

  // แก้ไขค่าของคำถามข้อที่ index (map + Spread: ไม่แก้ค่าของข้ออื่น)
  const updateQuestion = (index, key, value) => {
    setQuestions(questions.map((item, i) => (i === index ? { ...item, [key]: value } : item)));
  };

  // เพิ่มคำถาม (Spread)
  const addQuestion = () => setQuestions([...questions, emptyQuestion()]);

  // ลบคำถาม (filter)
  const removeQuestion = (index) => setQuestions(questions.filter((item, i) => i !== index));

  // เลือกรูปจากแกลเลอรี
  const pickFromGallery = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (permission.status !== 'granted') {
      Alert.alert('ไม่ได้รับสิทธิ์', 'กรุณาอนุญาตให้เข้าถึงรูปภาพในการตั้งค่าเครื่อง');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [16, 9],
      quality: 0.6,
    });
    if (!result.canceled) {
      setImageUri(result.assets[0].uri);
      setIsNewImage(true);
    }
  };

  // ถ่ายรูปด้วยกล้อง (ไม่รองรับบนเว็บ)
  const takePhoto = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (permission.status !== 'granted') {
      Alert.alert('ไม่ได้รับสิทธิ์', 'กรุณาอนุญาตให้ใช้กล้องในการตั้งค่าเครื่อง');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [16, 9],
      quality: 0.6,
    });
    if (!result.canceled) {
      setImageUri(result.assets[0].uri);
      setIsNewImage(true);
    }
  };

  // นำเข้าคำถามจาก API ภายนอก (async/await + try/catch)
  const importFromApi = async () => {
    setImporting(true);
    try {
      const imported = await getTriviaQuestions(5);
      setQuestions([...questions, ...imported]); // Spread
      Alert.alert('นำเข้าสำเร็จ', `เพิ่มคำถามจาก Open Trivia DB แล้ว ${imported.length} ข้อ`);
    } catch (error) {
      Alert.alert('นำเข้าไม่สำเร็จ', error.message);
    } finally {
      setImporting(false);
    }
  };

  const handleSave = async () => {
    if (title.trim() === '') {
      Alert.alert('แจ้งเตือน', 'กรุณาตั้งชื่อควิซ');
      return;
    }
    const incompleteIndex = questions.findIndex((item) => !isComplete(item));
    if (incompleteIndex !== -1) {
      Alert.alert('กรอกไม่ครบ', `ข้อที่ ${incompleteIndex + 1} ต้องมีโจทย์และตัวเลือกครบ 4 ข้อ`);
      return;
    }
    setSaving(true);
    try {
      // ถ้าเลือกรูปใหม่ ให้คัดลอกเก็บไว้ในเครื่อง แล้วเก็บ path ลงคอลัมน์ image_url
      let finalImageUrl = imageUri;
      if (isNewImage && imageUri) {
        finalImageUrl = await saveImageLocal(imageUri, 'quiz');
      }

      const rows = questions.map((item) => ({
        question_text: item.question_text.trim(),
        choice_a: item.choice_a.trim(),
        choice_b: item.choice_b.trim(),
        choice_c: item.choice_c.trim(),
        choice_d: item.choice_d.trim(),
        correct_answer: item.correct_answer,
      }));
      const quizData = {
        title: title.trim(),
        description: description.trim(),
        category,
        image_url: finalImageUrl,
        owner_id: user.id,
        owner_name: profile?.full_name || user.email,
      };

      let quizId;
      if (editItem) {
        // Update: แก้ไขควิซ แล้วลบคำถามเดิมทั้งหมด แล้วบันทึกคำถามชุดใหม่
        quizId = editItem.id;
        await updateQuiz(quizId, quizData);
        await deleteQuestions(quizId);
      } else {
        // Create: เพิ่มควิซใหม่ แล้วนำ id ที่ได้ไปใช้กับคำถาม
        const newQuiz = await insertQuiz({ ...quizData, code: generateCode() }); // Spread
        quizId = newQuiz.id;
      }
      await insertQuestions(rows.map((row) => ({ quiz_id: quizId, ...row }))); // Spread

      // ถ้าเปลี่ยนหรือลบรูปเดิม ให้ลบไฟล์เก่าในเครื่อง (เฉพาะรูปที่เป็นไฟล์ในเครื่อง)
      if (
        editItem &&
        originalImageUrl &&
        originalImageUrl !== finalImageUrl &&
        originalImageUrl.startsWith('file://')
      ) {
        try {
          await removeImageLocal(originalImageUrl);
        } catch (error) {
          console.error('Error:', error.message);
        }
      }

      Alert.alert('บันทึกสำเร็จ', editItem ? 'แก้ไขควิซเรียบร้อยแล้ว' : 'สร้างควิซใหม่เรียบร้อยแล้ว', [
        // แก้ไข: กลับไปหน้ารายละเอียด | สร้างใหม่: popToTop กลับไปหน้าแรกสุด
        { text: 'ตกลง', onPress: () => (editItem ? navigation.goBack() : navigation.popToTop()) },
      ]);
    } catch (error) {
      Alert.alert('บันทึกไม่สำเร็จ', thaiErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  if (loadingOld) {
    return (
      <View style={app.loaderWrap}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView style={app.safe} edges={['bottom', 'left', 'right']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <Text style={styles.heading}>{editItem ? 'แก้ไขควิซ' : 'สร้างควิซใหม่'}</Text>

          {/* ---------- ข้อมูลควิซ ---------- */}
          <Text style={app.sectionTitle}>ข้อมูลควิซ</Text>
          <TextInput
            mode="outlined"
            label="ชื่อควิซ *"
            placeholder="เช่น ทบทวนคณิตศาสตร์ ม.6"
            value={title}
            onChangeText={setTitle}
          />
          <TextInput
            mode="outlined"
            label="คำอธิบายควิซ"
            value={description}
            onChangeText={setDescription}
            multiline
            style={styles.gapTop}
          />

          <Text style={[app.label, styles.gapTop]}>หมวดหมู่</Text>
          <View style={styles.categoryRow}>
            {CATEGORIES.map((item) => {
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
          </View>

          {/* ---------- รูปปก: เลือกจากแกลเลอรี / ถ่ายรูป (เก็บไว้ในเครื่อง) ---------- */}
          <Text style={[app.label, styles.gapTop]}>รูปปก (ไม่บังคับ)</Text>
          {imageUri ? (
            <Image source={{ uri: imageUri }} style={styles.coverPreview} />
          ) : (
            <View style={styles.coverPlaceholder}>
              <Ionicons name="image-outline" size={36} color="#B5AEEB" />
              <Text style={app.mutedText}>ยังไม่ได้เลือกรูปปก</Text>
            </View>
          )}
          <View style={styles.imageActions}>
            <Button
              mode="outlined"
              icon="image"
              textColor={COLORS.primary}
              onPress={pickFromGallery}
              contentStyle={app.buttonContent}
              style={styles.imageButton}
            >
              เลือกรูป
            </Button>
            {Platform.OS !== 'web' && (
              <Button
                mode="outlined"
                icon="camera"
                textColor={COLORS.primary}
                onPress={takePhoto}
                contentStyle={app.buttonContent}
                style={styles.imageButton}
              >
                ถ่ายรูป
              </Button>
            )}
            {imageUri && (
              <Button
                mode="text"
                icon="delete-outline"
                textColor={COLORS.danger}
                onPress={() => {
                  setImageUri(null);
                  setIsNewImage(true);
                }}
                contentStyle={app.buttonContent}
                style={styles.imageButton}
              >
                ลบรูป
              </Button>
            )}
          </View>

          {/* ---------- คำถาม: map วาดการ์ดทีละข้อ ---------- */}
          <Text style={app.sectionTitle}>คำถาม ({questions.length} ข้อ)</Text>
          {questions.map((item, index) => (
            <View key={index} style={styles.questionCard}>
              <View style={app.rowBetween}>
                <Text style={styles.questionNumber}>ข้อที่ {index + 1}</Text>
                <TouchableOpacity
                  onPress={() => removeQuestion(index)}
                  accessibilityLabel="ลบคำถาม"
                  accessibilityHint={`ลบคำถามข้อที่ ${index + 1}`}
                >
                  <Ionicons name="trash-outline" size={20} color={COLORS.danger} />
                </TouchableOpacity>
              </View>

              <TextInput
                mode="outlined"
                label="โจทย์ *"
                value={item.question_text}
                onChangeText={(text) => updateQuestion(index, 'question_text', text)}
                multiline
                style={styles.gapTop}
              />
              {CHOICE_KEYS.map((key, i) => (
                <TextInput
                  key={key}
                  mode="outlined"
                  dense
                  label={`ตัวเลือก ${CHOICE_LABELS[i]} *`}
                  value={item[key]}
                  onChangeText={(text) => updateQuestion(index, key, text)}
                  style={styles.choiceInput}
                />
              ))}

              <View style={styles.answerRow}>
                <Text style={styles.answerLabel}>เฉลย:</Text>
                {CHOICE_LETTERS.map((letter, i) => {
                  const active = item.correct_answer === letter;
                  return (
                    <TouchableOpacity
                      key={letter}
                      style={[styles.answerBtn, active && styles.answerBtnActive]}
                      onPress={() => updateQuestion(index, 'correct_answer', letter)}
                    >
                      <Text style={[styles.answerBtnText, active && styles.answerBtnTextActive]}>
                        {CHOICE_LABELS[i]}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          ))}

          {/* ---------- ปุ่มล่างสุด ---------- */}
          <Button
            mode="outlined"
            icon="plus"
            textColor={COLORS.primary}
            onPress={addQuestion}
            style={app.paperButton}
            contentStyle={app.buttonContent}
          >
            เพิ่มคำถาม
          </Button>
          <Button
            mode="outlined"
            icon="earth"
            uppercase={false}
            textColor={COLORS.primary}
            loading={importing}
            disabled={importing}
            onPress={importFromApi}
            style={[app.paperButton, styles.gapTop]}
            contentStyle={app.buttonContent}
          >
            นำเข้า 5 ข้อจาก Open Trivia DB (API ภายนอก)
          </Button>
          <Button
            mode="contained"
            icon="check"
            loading={saving}
            disabled={saving}
            onPress={handleSave}
            style={[app.paperButton, styles.gapTop]}
            contentStyle={app.buttonContent}
          >
            {editItem ? 'บันทึกการแก้ไข' : 'สร้างควิซ'}
          </Button>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 20, paddingBottom: 36 },
  heading: { fontSize: 24, fontWeight: 'bold', color: COLORS.primary },
  gapTop: { marginTop: 12 },
  categoryRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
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
  coverPreview: { width: '100%', height: 160, borderRadius: 12, backgroundColor: COLORS.primaryLight },
  coverPlaceholder: {
    height: 120,
    borderRadius: 12,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#B5AEEB',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  imageActions: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 6 },
  imageButton: { flex: 1, minWidth: 100 },
  questionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  questionNumber: { fontSize: 15, fontWeight: 'bold', color: COLORS.primary },
  choiceInput: { marginTop: 8, backgroundColor: '#FFFFFF' },
  answerRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 14 },
  answerLabel: { fontSize: 14, fontWeight: '600', color: COLORS.text, marginRight: 4 },
  answerBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#F1F0F7',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#E0E0E0',
  },
  answerBtnActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  answerBtnText: { fontSize: 15, fontWeight: 'bold', color: COLORS.sub },
  answerBtnTextActive: { color: '#FFFFFF' },
});