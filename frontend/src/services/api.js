import axios from 'axios';
import { auth } from '../firebase';

const api = axios.create({
    baseURL: 'http://127.0.0.1:5000/api',
    headers: {
        'Content-Type': 'application/json',
    },
});

// Tự động đính kèm Firebase ID Token
api.interceptors.request.use(
    async (config) => {
        const user = auth.currentUser;

        if (user) {
        const idToken = await user.getIdToken();

        config.headers.Authorization = `Bearer ${idToken}`;
        }

        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

export default api;