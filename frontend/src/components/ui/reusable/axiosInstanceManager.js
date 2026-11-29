import axios from "axios";
import { navigateTo } from "./navigateHelper";

const baseURL = import.meta.env.VITE_BASE_URL;

const axiosInstanceManager = axios.create({
  baseURL,
  withCredentials: true,
});

const plainAxios = axios.create({
  baseURL,
  withCredentials: true,
});

let isRefreshing = false;
let failedQueue = [];

const processQueue = (error) => {
  failedQueue.forEach(({ resolve, reject }) => {
    error ? reject(error) : resolve();
  });
  failedQueue = [];
};

axiosInstanceManager.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then(() => axiosInstanceManager(originalRequest));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        await plainAxios.post("/manager/manager-refresh");

        processQueue(null);
        return axiosInstanceManager(originalRequest);
      } catch (err) {
        console.log(err);
        processQueue(err);
        console.error("Refresh token failed, redirecting to login...");
        navigateTo("/se");
        return Promise.reject(err);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export default axiosInstanceManager;
