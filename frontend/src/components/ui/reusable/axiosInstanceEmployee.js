import axios from "axios";
import { navigateTo } from "./navigateHelper";

const baseURL = import.meta.env.VITE_BASE_URL;

const axiosInstanceEmployee = axios.create({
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

axiosInstanceEmployee.interceptors.response.use(
  (response) => response,
  async (error) => {
    // console.log(" Interceptor triggered", error?.response?.status);

    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      // console.log(" Handling 401 error");

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then(() => axiosInstanceEmployee(originalRequest));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        await plainAxios.post("/onboarding/employee-refresh");

        console.log("Refresh success");
        processQueue(null);
        return axiosInstanceEmployee(originalRequest);
      } catch (err) {
        processQueue(err);
        navigateTo("/se");
        return Promise.reject(err);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export default axiosInstanceEmployee;
