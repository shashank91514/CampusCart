import api from "./api";

export const registerUser = async (payload) => {
  const { data } = await api.post("/auth/register", payload);
  return data;
};

export const verifyEmailOTP = async (payload) => {
  const { data } = await api.post("/auth/verify-otp", payload);
  return data;
};

export const loginUser = async (payload) => {
  const { data } = await api.post("/auth/login", payload);
  return data;
};

export const getCurrentUser = async () => {
  const { data } = await api.get("/auth/me");
  return data;
};

export const updateUserProfile = async (payload) => {
  const { data } = await api.put("/auth/update-profile", payload);
  return data;
};

export const getSellerDetails = async (sellerId) => {
  const { data } = await api.get(`/auth/seller/${sellerId}`);
  return data;
};
