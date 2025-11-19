export type Role = 'user' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  credits: number;
  role: Role;
  joinedAt: string;
}

export interface GeneratedImage {
  id: string;
  url: string;
  prompt: string;
  createdAt: string;
  aspectRatio: string;
}

export type PaymentStatus = 'pending' | 'approved' | 'rejected';

export interface PaymentRequest {
  id: string;
  userId: string;
  userName: string;
  packageId: string;
  amount: number;
  credits: number;
  transactionId: string;
  status: PaymentStatus;
  date: string;
}

export interface CreditPackage {
  id: string;
  name: string;
  credits: number;
  price: number;
}

export interface PaymentDetails {
  methodName: string;
  accountNumber: string;
  qrCodeUrl: string;
}

export interface AppSettings {
  paymentDetails: PaymentDetails;
  creditPackages: CreditPackage[];
}

export interface AppState {
  currentUser: User | null;
  users: User[];
  payments: PaymentRequest[];
  generatedImages: GeneratedImage[]; // Global store of all images (filtered by user in UI)
  appSettings: AppSettings;
}