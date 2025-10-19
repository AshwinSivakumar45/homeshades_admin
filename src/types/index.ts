// types.ts

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface AuthState {
  user: AdminUser | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface LoginResponse {
  success: boolean;
  message: string;
  data: {
    accessToken: string;
    refreshToken?: string;
    user?: AdminUser;
  };
}



export interface Product {
  _id?: string;
  id: string;
  mainCategory: string;
  categoryName?: string;
  productCode?: string;
  productName: string;
  productImages?: string[];
  productDescription?: string;
  features: string[];
  benefits: string[];
  considerations: string[];
  strikePrice?: number;
  price: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  _id?: string;
  id: string;
  categoryCode?: string;
  mainCategoryImage?: string;
  mainCategoryName: string;
  description: string;
  features?: string[];
  isActive?: boolean;
  isShopCategory: boolean; // Refined from 'any' to boolean
  categoryImages?: string[]; // Refined from 'any' to string array
  createdAt: string;
  updatedAt: string;
}

export interface Service {
  description: ReactNode;
  title: string | undefined;
  image: string | undefined;
  _id?: string;
  id: string;
  serviceCode?: string;
  serviceName: string;
  serviceDescription: string;
  serviceImage?: string;
  category: string;
  duration: string;
  price: number;
  features: string[];
  whatsIncluded: string[]; // Refined from 'any' to string array
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ContactInquiry {
  id: string;
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  status: "new" | "in-progress" | "resolved" | "closed";
  priority: "low" | "medium" | "high";
  createdAt: string;
  updatedAt: string;
}

export type ModuleType =
  | "dashboard"
  | "products"
  | "categories"
  | "subCategories"
  | "services"
  | "blogs"
  | "contacts"
  | "dynamicOptions"
  | "enquirySection"
  | "orders"

export interface SubCategory {
  description: any;
  pricePerMeter: any;
  pricePerWindow: any;
  _id: string;
  categoryId: string;
  subCategoryCode: string;
  title: string;
  image: string;
  highlights: string[];
  features: string[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AdminUser {
  id: string;
  email: string;
  name?: string;
}

export interface AuthState {
  user: AdminUser | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface LoginResponse {
  user: AdminUser;
  accessToken: string;
  refreshToken: string;
}

export interface Option {
  description: any;
  _id?: string;
  type:
    | "trackType"
    | "headingOption"
    | "motorCapacity"
    | "remoteOption"
    | "polingOption";
  title: string;
  highlights: string[];
  image?: string;
  multiple: boolean;
  basePrice: number;
  pricePerMeter: number;
  isRemoteOptionAvailable: boolean;
  isMotorCapacity: boolean;
  isPolingOptionAvailable: boolean;
  createdAt?: string;
  updatedAt?: string;
}
export interface LoginResponse {
  success: boolean;
  message: string;
  data: {
    user?: AdminUser; // Made optional
    accessToken: string;
    refreshToken?: string;
  };
}

export interface AdminUser {
  id: string;
  email: string;
  name?: string;
}

export interface AuthState {
  user: AdminUser | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
}

export interface LoginCredentials {
  email: string;
  password: string;
}


export interface Section {
  order: ReactNode;
  title: string;
  paragraph: string;
  image?: string;
}

export interface Content {
  _id?: string;
  type: "product" | "blog";
  pageTitle: string;
  sections: Section[];
  meta: {
    description?: string;
    keywords?: string[];
  };
  createdAt?: string;
  updatedAt?: string;
}