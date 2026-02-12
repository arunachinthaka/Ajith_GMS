// src/api/supplierApi.js
import axios from 'axios';

const API_BASE = 'http://localhost:8081/api/suppliers';

export const supplierApi = {
    getAll: () => axios.get(API_BASE),
    getById: (id) => axios.get(`${API_BASE}/${id}`),
    create: (data) => axios.post(API_BASE, data),
    search: (name) => axios.get(`${API_BASE}/search?name=${name}`),
    delete: (id) => axios.delete(`${API_BASE}/${id}`),
};