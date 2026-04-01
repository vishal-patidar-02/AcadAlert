const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000/api";

export const uploadCsv = async (file: File) => {
  const formData = new FormData();
  formData.append("file", file);
  const response = await fetch(`${API_BASE}/upload`, { method: "POST", body: formData });
  if (!response.ok) throw new Error((await response.json()).detail || "Upload failed");
  return response.json();
};

export const runPredictions = async (fileId: string) => {
  const response = await fetch(`${API_BASE}/predict-all/${fileId}`, { method: "POST" });
  if (!response.ok) throw new Error((await response.json()).detail || "Prediction failed");
  return response.json();
};

export const fetchStudents = async () => {
  const response = await fetch(`${API_BASE}/students`);
  if (!response.ok) throw new Error("Failed to fetch students");
  return response.json();
};

export const fetchStudentDetails = async (studentId: string) => {
  const response = await fetch(`${API_BASE}/student/${studentId}`);
  if (!response.ok) throw new Error("Failed to fetch student details");
  return response.json();
};

export const fetchDashboardStats = async () => {
  const response = await fetch(`${API_BASE}/dashboard/stats`);
  if (!response.ok) throw new Error("Failed to fetch dashboard stats");
  return response.json();
};

export const downloadReport = (studentId: string) => {
  window.open(`${API_BASE}/download-report/${studentId}`, "_blank");
};

export const fetchInsights = async () => {
  const response = await fetch("/api/insights");
  if (!response.ok) throw new Error("Failed to fetch AI insights");
  return response.json();
};
