import axios from "axios";
import type { ApiErrorResponse } from "@/types/battery";

export const apiClient = axios.create({
  baseURL: "/api",
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      (error.response?.data as ApiErrorResponse | undefined)?.error ||
      error.message ||
      "Unknown API error.";

    return Promise.reject(new Error(message));
  },
);
