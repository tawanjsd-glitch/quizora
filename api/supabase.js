// เชื่อมต่อ Supabase (ตามขั้นตอนใน Week 10) + ฟังก์ชันเกี่ยวกับบัญชีผู้ใช้ (Auth)
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

// ===== นำ URL และ KEY ของโปรเจคมาวางที่นี่ =====
// Supabase -> Connect -> Framework: Expo React Native -> คัดลอก EXPO_PUBLIC_SUPABASE_URL กับ KEY
// (ถ้าสร้างไฟล์ .env ใส่ค่า EXPO_PUBLIC_SUPABASE_URL / EXPO_PUBLIC_SUPABASE_ANON_KEY ไว้ ก็ใช้ได้เช่นกัน)
const SUPABASE_URL = 'https://wxtklcivocrmtwfixaoh.supabase.co';
const SUPABASE_KEY = 'sb_publishable_wlpgjp-hvNddD0mLix4Ifg_K5cCIuOa';


export const isSupabaseConfigured = () => {
  return (
    SUPABASE_URL.startsWith('https://') &&
    SUPABASE_URL.endsWith('.supabase.co') &&
    SUPABASE_KEY.length > 20 &&
    !SUPABASE_KEY.includes('ใส่ KEY')
  );
};

// สร้าง client ตัวเดียวใช้ทั้งแอป
export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: {
    storage: AsyncStorage,       // เก็บ session ในเครื่อง -> เปิดแอปครั้งหน้ายังคง login อยู่
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,   // ไม่ใช่เว็บ จึงไม่ต้องอ่าน token จาก URL
  },
});

// แปล error ของ Supabase ให้เป็นภาษาไทยที่เข้าใจง่าย
export const thaiErrorMessage = (error) => {
  const message = (error && error.message) || String(error);
  if (message.includes('Invalid login credentials')) return 'อีเมลหรือรหัสผ่านไม่ถูกต้อง';
  if (message.includes('Email not confirmed')) return 'กรุณากดลิงก์ยืนยันอีเมลก่อน แล้วค่อยเข้าสู่ระบบ';
  if (message.includes('User already registered')) return 'อีเมลนี้สมัครสมาชิกไว้แล้ว กรุณาเข้าสู่ระบบแทน';
  if (message.includes('at least 6 characters')) return 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร';
  if (message.includes('invalid format')) return 'รูปแบบอีเมลไม่ถูกต้อง';
  if (message.includes('60 seconds')) return 'รอสักครู่ (60 วินาที) แล้วลองใหม่อีกครั้ง';
  if (message.includes('does not exist') || message.includes('Could not find the table')) {
    return 'ยังไม่พบตารางใน Supabase กรุณารันไฟล์ supabase_setup.sql ใน SQL Editor ก่อน';
  }
  if (message.includes('Invalid API key') || message.includes('JWT')) {
    return 'KEY ของ Supabase ไม่ถูกต้อง กรุณาตรวจสอบไฟล์ api/supabase.js';
  }
  if (message.toLowerCase().includes('fetch') || message.toLowerCase().includes('network')) {
    return 'เชื่อมต่อ Supabase ไม่สำเร็จ ตรวจสอบอินเทอร์เน็ต หรือ URL/KEY ในไฟล์ api/supabase.js';
  }
  return message;
};

// ================= Auth: หน้า Login / Register =================

// สมัครสมาชิก (บันทึกลง Authentication ของ Supabase)
export const signUp = async (email, password, fullName, studentId) => {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name: fullName, student_id: studentId } },
  });
  if (error) throw new Error(thaiErrorMessage(error));
  return data; // data.session จะเป็น null ถ้าโปรเจคเปิดการยืนยันอีเมล
};

// เข้าสู่ระบบด้วยอีเมล + รหัสผ่าน
export const signIn = async (email, password) => {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw new Error(thaiErrorMessage(error));
  return data;
};

// ออกจากระบบ
export const signOutUser = async () => {
  await supabase.auth.signOut();
};

// อ่าน session ที่เคย login เก็บไว้ในเครื่อง (กันเคสอินเทอร์เน็ตค้าง: ถ้าเกิน 5 วินาที ให้ถือว่ายังไม่ login)
export const getCurrentSession = async () => {
  const timeout = new Promise((resolve) => setTimeout(() => resolve({ data: { session: null } }), 5000));
  const { data } = await Promise.race([supabase.auth.getSession(), timeout]);
  return data.session;
};

// ================= ตาราง profiles (Read / Create / Update) =================

export const getProfile = async (userId) => {
  const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle();
  if (error) throw new Error(thaiErrorMessage(error));
  return data; // ไม่มีแถว = null
};

export const insertProfile = async (profile) => {
  const { data, error } = await supabase.from('profiles').insert(profile).select();
  if (error) throw new Error(thaiErrorMessage(error));
  return data[0];
};

// อ่านโปรไฟล์ ถ้ายังไม่มีให้สร้างให้อัตโนมัติ (Create)
export const getOrCreateProfile = async (authUser) => {
  const found = await getProfile(authUser.id);
  if (found) return found;
  return await insertProfile({
    id: authUser.id,
    full_name: authUser.user_metadata?.full_name || authUser.email,
    student_id: authUser.user_metadata?.student_id || '',
  });
};

// แก้ไขโปรไฟล์ (Update)
export const updateProfile = async (userId, fields) => {
  const { data, error } = await supabase.from('profiles').update(fields).eq('id', userId).select();
  if (error) throw new Error(thaiErrorMessage(error));
  return data[0];
};
