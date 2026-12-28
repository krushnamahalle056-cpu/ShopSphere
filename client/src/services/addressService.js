import api from "./api.js";

export const fetchAddresses = () =>
  api.get("/users/addresses").then((res) => res.data);

export const createAddress = (payload) =>
  api.post("/users/addresses", payload).then((res) => res.data);

export const updateAddress = (addressId, payload) =>
  api.patch(`/users/addresses/${addressId}`, payload).then((res) => res.data);

export const deleteAddress = (addressId) =>
  api.delete(`/users/addresses/${addressId}`).then((res) => res.data);
