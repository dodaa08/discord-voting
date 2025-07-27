import axios from "axios";

const axiosInstance = axios.create({
  baseURL: "https://cult-backend-v2-1.onrender.com/api",
  headers: {
    "Content-Type": "application/json",
  },
});

export default axiosInstance;
