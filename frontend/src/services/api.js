// Tạo Axios client và gắn token đăng nhập vào yêu cầu API khi có.
import axios from 'axios';
import { auth } from '../firebase';

// Luồng gọi API
// 1. Các trang gọi hàm dịch vụ sản phẩm hoặc danh mục.
// 2. Axios gửi yêu cầu đến Flask và đính kèm token nếu đã đăng nhập.
// 3. Kết quả được trả về hàm gọi để cập nhật giao diện.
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