export const authRoutes = {
  customer: { login: "/login", signup: "/signup" },
  provider: { login: "/provider/login", signup: "/provider/signup" },
  admin: { login: "/admin/login" },
} as const;

export const loginRoleHeader = "x-home-service-login-role";
