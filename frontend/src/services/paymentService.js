import api from "./api";

export const createPaymentOrder = async (productId) => {
  const { data } = await api.post("/payments/create-order", { productId });
  return data;
};

export const verifyPayment = async (paymentPayload) => {
  const { data } = await api.post("/payments/verify-payment", paymentPayload);
  return data;
};

export const reportPaymentFailed = async (failurePayload) => {
  const { data } = await api.post("/payments/payment-failed", failurePayload);
  return data;
};
