import api from "./api";

export const generateAIResponse = async (prompt) => {
  const { data } = await api.post("/ai/generate", { prompt });
  return data;
};
