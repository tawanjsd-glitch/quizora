// CRUD ของตาราง quizzes / questions / scores + อัปโหลดรูปขึ้น Supabase Storage (ตามแบบ Week 10-11)
import { supabase, thaiErrorMessage } from './supabase';

const BUCKET = 'images';

// ================= ตาราง quizzes =================

// Read: ดึงควิซทั้งหมด (ล่าสุดอยู่บนสุด)
export const getQuizzes = async () => {
  const { data, error } = await supabase.from('quizzes').select('*').order('created_at', { ascending: false });
  if (error) throw new Error(thaiErrorMessage(error));
  return data;
};

// Read: ดึงควิซตาม id
export const getQuizById = async (id) => {
  const { data, error } = await supabase.from('quizzes').select('*').eq('id', id).maybeSingle();
  if (error) throw new Error(thaiErrorMessage(error));
  return data;
};

// Read: ค้นหาควิซจากรหัสเข้าร่วม
export const getQuizByCode = async (code) => {
  const { data, error } = await supabase.from('quizzes').select('*').eq('code', code).maybeSingle();
  if (error) throw new Error(thaiErrorMessage(error));
  return data;
};

// Create: เพิ่มควิซใหม่
export const insertQuiz = async (quiz) => {
  const { data, error } = await supabase.from('quizzes').insert(quiz).select();
  if (error) throw new Error(thaiErrorMessage(error));
  return data[0];
};

// Update: แก้ไขควิซ
export const updateQuiz = async (id, fields) => {
  const { data, error } = await supabase.from('quizzes').update(fields).eq('id', id).select();
  if (error) throw new Error(thaiErrorMessage(error));
  return data[0];
};

// Delete: ลบควิซ (ลบ 2 ชั้นเหมือน Week 11: ไฟล์รูปใน Storage ก่อน แล้วค่อยลบแถวในตาราง)
export const deleteQuiz = async (quiz) => {
  if (quiz.image_url) {
    await removeImage(quiz.image_url);
  }
  await deleteQuestions(quiz.id);
  await deleteScoresByQuiz(quiz.id);
  const { error } = await supabase.from('quizzes').delete().eq('id', quiz.id);
  if (error) throw new Error(thaiErrorMessage(error));
};

// สุ่มรหัสเข้าร่วม 6 ตัว เช่น K7P2XQ
export const generateCode = () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
};

// ================= ตาราง questions =================

// Read: คำถามของควิซหนึ่ง ๆ (เรียงตามลำดับที่เพิ่ม)
export const getQuestions = async (quizId) => {
  const { data, error } = await supabase.from('questions').select('*').eq('quiz_id', quizId).order('id', { ascending: true });
  if (error) throw new Error(thaiErrorMessage(error));
  return data;
};

// Read: ดึงเฉพาะ id กับ quiz_id ของคำถามทั้งหมด ไว้นับจำนวนข้อในหน้า Home
export const getAllQuestions = async () => {
  const { data, error } = await supabase.from('questions').select('id, quiz_id');
  if (error) throw new Error(thaiErrorMessage(error));
  return data;
};

// Create: เพิ่มคำถามได้ทีละหลายข้อ
export const insertQuestions = async (rows) => {
  const { error } = await supabase.from('questions').insert(rows);
  if (error) throw new Error(thaiErrorMessage(error));
};

// Delete: ลบคำถามทั้งหมดของควิซ (ใช้ตอนแก้ไขควิซ)
export const deleteQuestions = async (quizId) => {
  const { error } = await supabase.from('questions').delete().eq('quiz_id', quizId);
  if (error) throw new Error(thaiErrorMessage(error));
};

// ================= ตาราง scores =================

// Create: บันทึกผลคะแนนตอนเล่นจบ
export const insertScore = async (score) => {
  const { data, error } = await supabase.from('scores').insert(score).select();
  if (error) throw new Error(thaiErrorMessage(error));
  return data[0];
};

// Read: คะแนนสูงสุดของควิซ (เรียงจากมากไปน้อย)
export const getTopScores = async (quizId, limit = 5) => {
  const { data, error } = await supabase
    .from('scores')
    .select('*')
    .eq('quiz_id', quizId)
    .order('percent', { ascending: false })
    .order('created_at', { ascending: true })
    .limit(limit);
  if (error) throw new Error(thaiErrorMessage(error));
  return data;
};

// Read: ประวัติการเล่นของผู้ใช้คนหนึ่ง
export const getScoresByUser = async (userId, limit = 20) => {
  const { data, error } = await supabase
    .from('scores')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(limit);
  if (error) throw new Error(thaiErrorMessage(error));
  return data;
};

// Read: ดึงคะแนนล่าสุดมาคำนวณกระดานผู้นำ
export const getAllScores = async (limit = 300) => {
  const { data, error } = await supabase.from('scores').select('*').order('created_at', { ascending: false }).limit(limit);
  if (error) throw new Error(thaiErrorMessage(error));
  return data;
};

// Delete: ล้างประวัติการเล่นของผู้ใช้
export const deleteScoresByUser = async (userId) => {
  const { error } = await supabase.from('scores').delete().eq('user_id', userId);
  if (error) throw new Error(thaiErrorMessage(error));
};

// Delete: ลบคะแนนทั้งหมดของควิซ (ใช้ตอนลบควิซ)
export const deleteScoresByQuiz = async (quizId) => {
  const { error } = await supabase.from('scores').delete().eq('quiz_id', quizId);
  if (error) throw new Error(thaiErrorMessage(error));
};

// ================= Supabase Storage (เก็บรูป) =================

// Create: อัปโหลดรูปขึ้น bucket "images" แล้วคืน URL สาธารณะกลับมา
export const uploadImage = async (imageUri, prefix) => {
  const fileName = `${prefix}_${Date.now()}.jpg`;
  const response = await fetch(imageUri);
  const arrayBuffer = await response.arrayBuffer();
  const { error } = await supabase.storage.from(BUCKET).upload(fileName, arrayBuffer, { contentType: 'image/jpeg' });
  if (error) throw new Error(thaiErrorMessage(error));
  const { data } = supabase.storage.from(BUCKET).getPublicUrl(fileName);
  return data.publicUrl;
};

// Delete: ลบไฟล์รูปออกจาก bucket
export const removeImage = async (imageUrl) => {
  if (!imageUrl) return;
  const fileName = imageUrl.split('/').pop();
  if (!fileName) return;
  const { error } = await supabase.storage.from(BUCKET).remove([fileName]);
  if (error) throw new Error(thaiErrorMessage(error));
};
