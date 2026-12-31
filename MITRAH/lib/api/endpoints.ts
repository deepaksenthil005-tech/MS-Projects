export const API_ENDPOINTS = {
  auth: {
    login: "/Auth/login",
    register: "/Auth/register",
    forgotPassword: "/Auth/forgot-password",
    resetPassword: "/Auth/reset-password",
  },
  courses: {
    list: "/Course",
    details: (id: string) => `/Course/${id}`,
    publise: (id: string) => `/Course/publish/${id}`,
    archive: (id: string) => `/Course/archive/${id}`,
  },
  dashboard: {
    details: "/Dashboard/me",
    status: "/Dashboard/me/status",
  },
  Enrolment: {
    details: "/Entrolment/me",
  },
} as const;
