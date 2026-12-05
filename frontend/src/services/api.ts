
import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  headers: {
    "Content-Type": "application/json"
  },
  timeout: 10000
});

api.interceptors.response.use(
  (response) => response,

  (error) => {
    if (error.response) {
      const backendMessage =
        error.response.data?.error?.message ||
        error.response.data?.message;

      error.message =
        backendMessage || "Something went wrong.";
    } else if (error.request) {
      error.message =
        "Unable to connect to the server. Please check your connection.";
    }

    return Promise.reject(error);
  }
);

export default api;
