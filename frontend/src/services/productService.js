import api from "./api";

export const createProduct = async (formData) => {
  const { data } = await api.post("/products", formData, {
    headers: { "Content-Type": "multipart/form-data" }
  });
  return data;
};

export const getProducts = async (params = {}) => {
  const cleanParams = {};
  Object.entries(params).forEach(([key, value]) => {
    if (value !== "" && value !== undefined && value !== null) {
      cleanParams[key] = value;
    }
  });
  const { data } = await api.get("/products", { params: cleanParams });
  return data;
};

export const getProductById = async (productId) => {
  const { data } = await api.get(`/products/${productId}`);
  return data;
};

export const getMyListings = async () => {
  const { data } = await api.get("/products/my-listings");
  return data;
};

export const updateProduct = async (productId, formData) => {
  const { data } = await api.put(`/products/${productId}`, formData, {
    headers: { "Content-Type": "multipart/form-data" }
  });
  return data;
};

export const markProductAsSold = async (productId) => {
  const { data } = await api.patch(`/products/${productId}/sold`);
  return data;
};

export const deleteProduct = async (productId) => {
  const { data } = await api.delete(`/products/${productId}`);
  return data;
};
