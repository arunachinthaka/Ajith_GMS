// src/api/vehicleApi.js
import axios from 'axios';

const API_BASE = 'http://localhost:8081/api/vehicles'; 

export const vehicleApi = {
    getAll: () => axios.get(API_BASE),
    getByPlate: (plate) => axios.get(`${API_BASE}/plate/${plate}`),
    // FIXED: Use API_BASE constant here
    create: (customerId, data) => axios.post(`${API_BASE}/customer/${customerId}`, data),
    update: (id, data) => axios.put(`${API_BASE}/${id}`, data),
    // ADDED: Missing history method
    getHistory: (plate) => axios.get(`${API_BASE}/history/${plate}`),
};