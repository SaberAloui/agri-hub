export interface LoginRequest {
  email: string;
  password: string;
}

export interface UserInfo {
  id: string;
  name: string;
  email: string;
  role: string;
  farm_name: string;
  avatar_initials: string | null;
  status: string;
  last_login: string | null;
  created_at: string;
  updated_at: string;
}

export interface AuthToken {
  access_token: string;
  token_type: string;
  user: UserInfo;
}
