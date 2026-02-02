'use strict';
export type ApiResponse<P> = {
  message: string;
  messageLBL?: any;
  payload: P;
  requestId: string;
  result: boolean;
};

export interface PaginationLinks {
  first: string;
  last: string;
  prev: string | null;
  next: string | null;
}

export interface MetaLinkItem {
  url: string | null;
  label: string;
  active: boolean;
}

export interface PaginationMeta {
  current_page: number;
  from: number;
  last_page: number;
  links: MetaLinkItem[];
  path: string;
  per_page: number;
  to: number;
  total: number;
}
export interface LoginPayload {
  id?: string | null;
  name?: string | null;
  email?: string;
  phone_number?: string | null;
  profile_picture?: string | null;
  profile_setup?: boolean;
  is_verified?: boolean;
  access_token?: string;
  role?: string;
  bio?: string;
  experience_year?: string;
  rate?: string;
  login_type?: string;
  is_subscriber?: boolean | null;
}
