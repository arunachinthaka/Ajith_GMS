import axios from 'axios';

const API_BASE = 'http://localhost:8081/api/purchases';

export const purchaseApi = {
    getAll: () => axios.get(API_BASE),
    getUnpaid: () => axios.get(`${API_BASE}/unpaid`),
    getClosed: () => axios.get(`${API_BASE}/closed`),
    getOverdue: () => axios.get(`${API_BASE}/overdue`),
    create: (data) => axios.post(API_BASE, data),
    // ADD THIS METHOD:
    update: (id, data) => axios.put(`${API_BASE}/${id}`, data), 
    addPayment: (id, amount) => 
        axios.patch(`${API_BASE}/${id}/pay`, null, { 
            params: { amountToAdd: amount } 
        }),
};