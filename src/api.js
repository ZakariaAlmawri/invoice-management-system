import axios from 'axios';

const api = axios.create({
  baseURL: 'http://127.0.0.1:8000/api',
});

// --- الجزء الأول: إضافة التوكن لكل طلب صادر ---
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// --- الجزء الثاني (الجديد): معالجة الأخطاء وتجديد التوكن ---
api.interceptors.response.use(
  // إذا كانت الاستجابة ناجحة، قم بإعادتها كما هي
  (response) => response,
  
  // إذا حدث خطأ في الاستجابة
  async (error) => {
    const originalRequest = error.config;
    
    // إذا كان الخطأ هو 401 (غير مصرح به) والطلب لم يكن طلب تجديد بالفعل
    if (error.response.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true; // لمنع الدخول في حلقة لا نهائية من التجديد

      try {
        const refreshToken = localStorage.getItem('refresh_token');
        const response = await axios.post('http://127.0.0.1:8000/api/token/refresh/', {
          refresh: refreshToken,
        });

        const newAccessToken = response.data.access;
        localStorage.setItem('access_token', newAccessToken);

        // تحديث رأس المصادقة في الطلب الأصلي الذي فشل
        originalRequest.headers['Authorization'] = `Bearer ${newAccessToken}`;

        // إعادة إرسال الطلب الأصلي بالتوكن الجديد
        return api(originalRequest);

      } catch (refreshError) {
        // إذا فشل التجديد أيضًا (ربما انتهت صلاحية refresh_token)
        console.error("Token refresh failed:", refreshError);
        // قم بتسجيل خروج المستخدم
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        localStorage.removeItem('user_type');
        localStorage.removeItem('username');
        window.location.href = '/login'; // أعد توجيهه لصفحة الدخول
        return Promise.reject(refreshError);
      }
    }

    // لأي أخطاء أخرى غير 401، قم بإعادتها
    return Promise.reject(error);
  }
);

export default api;