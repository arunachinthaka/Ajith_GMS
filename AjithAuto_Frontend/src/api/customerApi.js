import axios from 'axios';

const API_URL = "http://localhost:8081/api/customers";

const getAuthHeader = () => ({
  headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
});

export const customerApi = {
  getAll: () => axios.get(API_URL, getAuthHeader()),
  search: (keyword) => axios.get(`${API_URL}/search?keyword=${keyword}`, getAuthHeader()),
  create: (customer) => axios.post(API_URL, customer, getAuthHeader()),
  getById: (id) => axios.get(`${API_URL}/${id}`, getAuthHeader()),
  // Add this: Handles both Admin full updates and Staff note updates
  update: (id, customerData) => axios.put(`${API_URL}/${id}`, customerData, getAuthHeader()),
};