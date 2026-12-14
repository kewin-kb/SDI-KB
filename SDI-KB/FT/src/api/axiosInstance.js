
import axios from "axios";

const axiosInstance = axios.create({
    baseURL: "http://localhost:5050/api",
    headers: {
        "Content-Type": "application/json",
    },
});

// Agregar automáticamente el JWT
axiosInstance.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("token");

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);


axiosInstance.interceptors.response.use(
    (response) => response,

    (error) => {

        if (error.response?.status === 401) {

            localStorage.removeItem('token');
            localStorage.removeItem('usuario');

            // No redirigir si el error viene del login
            const esLogin = error.config?.url?.includes('/usuario/Login');

            if (!esLogin) {
                window.location.replace('/login');
            }
        }

        return Promise.reject(error);
    }
);
export default axiosInstance;
