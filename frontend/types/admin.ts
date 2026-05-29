export type AdminUser = {
  user_id: string;
  email: string;
  full_name: string;
  role: "owner" | "admin" | "support";
  is_active: boolean;
  created_at: string;
};

export type AdminUserCreate = {
  email: string;
  password: string;
  full_name: string;
  role: "owner" | "admin" | "support";
};

export type AdminUserUpdate = {
  role?: "owner" | "admin" | "support";
  is_active?: boolean;
};
