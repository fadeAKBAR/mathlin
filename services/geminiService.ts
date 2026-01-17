import { GoogleGenAI } from "@google/genai";
import { AttendanceRecord, Student, AttendanceStatus, ClassGroup } from '../types';

const getClient = () => {
  // The API key must be obtained exclusively from the environment variable process.env.API_KEY
  // Assume this variable is pre-configured, valid, and accessible.
  const apiKey = process.env.API_KEY;
  
  if (!apiKey) {
    console.warn("API Key Gemini tidak ditemukan. Pastikan API_KEY diset di Environment Variables.");
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

export const generateClassEvaluation = async (
  className: string,
  month: string,
  records: AttendanceRecord[],
  students: Student[]
): Promise<string> => {
  const ai = getClient();
  if (!ai) return "API Key belum dikonfigurasi. Mohon cek pengaturan deployment.";

  // Aggregate Data
  const totalStudents = students.length;
  const presentCount = records.filter(r => r.status === AttendanceStatus.PRESENT).length;
  const sickCount = records.filter(r => r.status === AttendanceStatus.SICK).length;
  const permissionCount = records.filter(r => r.status === AttendanceStatus.PERMISSION).length;
  const absentCount = records.filter(r => r.status === AttendanceStatus.ABSENT).length;
  const lateCount = records.filter(r => r.status === AttendanceStatus.LATE).length;
  const totalRecords = records.length;
  
  const prompt = `
    Bertindaklah sebagai asisten guru matematika senior.
    Berikan evaluasi naratif singkat (maksimal 2 paragraf) tentang kedisiplinan siswa kelas ${className} pada bulan ${month}.
    
    Data Statistik:
    - Total Siswa: ${totalStudents}
    - Total Data Absensi: ${totalRecords}
    - Hadir: ${presentCount}
    - Sakit: ${sickCount}
    - Izin: ${permissionCount}
    - Alpa (Tanpa Keterangan): ${absentCount}
    - Terlambat: ${lateCount}

    Berikan saran motivasi jika tingkat ketidakhadiran atau keterlambatan tinggi. Gunakan bahasa Indonesia yang formal namun memotivasi untuk rapor bulanan guru.
    Jangan gunakan format markdown seperti bold atau italic yang berlebihan.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text || "Tidak dapat menghasilkan analisis.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Terjadi kesalahan saat menghubungi layanan AI. Pastikan koneksi internet stabil.";
  }
};