const API_BASE = import.meta.env.VITE_ANALYZER_API_URL || "http://localhost:5001/api/learning";

const safeFetch = async (url, options = {}) => {
  try {
    const token = localStorage.getItem("token");
    const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
    if (token) headers.Authorization = `Bearer ${token}`;
    const response = await fetch(url, { ...options, headers });
    if (!response.ok) throw new Error(`API error: ${response.status}`);
    return await response.json();
  } catch (error) {
    console.error("Learning Analyzer API request failed:", error);
    return null;
  }
};

export const api = {
  createSession: (payload) => safeFetch(`${API_BASE}/session`, { method: "POST", body: JSON.stringify(payload) }),
  saveBehavior: (payload) => safeFetch(`${API_BASE}/behavior`, { method: "POST", body: JSON.stringify(payload) }),
  submitQuiz: (payload) => safeFetch(`${API_BASE}/quiz/evaluate`, { method: "POST", body: JSON.stringify(payload) }),
  submitInterviewAnswer: (payload) => safeFetch(`${API_BASE}/quiz/evaluate-interview`, { method: "POST", body: JSON.stringify(payload) }),
  predict: (payload) => safeFetch(`${API_BASE}/prediction`, { method: "POST", body: JSON.stringify(payload) }),
  conceptGraph: (topic) => safeFetch(`${API_BASE}/concepts/${encodeURIComponent(topic)}`),
  mentor: (payload) => safeFetch(`${API_BASE}/mentor`, { method: "POST", body: JSON.stringify(payload) }),
  revisionPlan: (payload) => safeFetch(`${API_BASE}/revision/plan`, { method: "POST", body: JSON.stringify(payload) }),
  classAnalytics: () => safeFetch(`${API_BASE}/analytics/class`)
};
