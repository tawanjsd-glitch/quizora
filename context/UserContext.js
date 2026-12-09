// Context แชร์ข้อมูลผู้ใช้ที่ login ให้ทุกหน้า (ตามแบบ Week 10)
import React, { createContext, useContext, useState, useEffect } from 'react';
import { getCurrentSession, signIn, signOutUser, getOrCreateProfile, updateProfile, thaiErrorMessage } from '../api/supabase';

// ข้อมูลของผู้พัฒนา (ใช้แสดงในแอป และเติมค่าเริ่มต้นในฟอร์มสมัครสมาชิก)
export const studentData = {
  name: 'ศราวุธ สืบวงศ์ภานุเดช',
  id: '2410511106034',
};

export const UserContext = createContext(null);

// ผู้ใช้: const { user, profile, ready, login, logout, saveProfile } = useContext(UserContext);
export function UserProvider({ children }) {
  const [session, setSession] = useState(null);   // session จาก Supabase Auth
  const [profile, setProfile] = useState(null);   // แถวของผู้ใช้ในตาราง profiles
  const [ready, setReady] = useState(false);      // ตรวจสอบ session เสร็จหรือยัง

  useEffect(() => {
    // ทำงานครั้งแรกครั้งเดียวตอนเปิดแอป: อ่าน session ที่เคย login เก็บไว้
    const loadSession = async () => {
      try {
        const saved = await getCurrentSession();
        if (saved && saved.user) {
          const savedProfile = await getOrCreateProfile(saved.user);
          setProfile(savedProfile);
          setSession(saved);
        }
      } catch (error) {
        // อ่านโปรไฟล์ไม่ได้ (เช่น ยังไม่ได้รัน SQL) ให้กลับไปหน้า Login
        console.error('Error:', thaiErrorMessage(error));
      } finally {
        setReady(true);
      }
    };
    loadSession();
  }, []);

  // เข้าสู่ระบบแล้วเก็บ user + profile ไว้ใน context
  const login = async (email, password) => {
    const data = await signIn(email, password);
    const userProfile = await getOrCreateProfile(data.user);
    setProfile(userProfile);
    setSession(data.session);
  };

  // ออกจากระบบ
  const logout = async () => {
    await signOutUser();
    setSession(null);
    setProfile(null);
  };

  // แก้ไขโปรไฟล์ (ชื่อ, รหัสนักศึกษา, รูป) แล้วอัปเดตค่าใน context ทันที
  const saveProfile = async (fields) => {
    const updated = await updateProfile(session.user.id, fields);
    setProfile(updated);
    return updated;
  };

  const value = {
    user: session ? session.user : null,
    profile,
    ready,
    login,
    logout,
    saveProfile,
  };

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
}
