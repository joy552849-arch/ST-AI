import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User, PaymentRequest, GeneratedImage, AppSettings, PaymentDetails, CreditPackage } from '../types';
import { APP_NAME, ADMIN_EMAIL, ADMIN_PASSWORD, INITIAL_CREDITS, GENERATION_COST, PAYMENT_METHODS, CREDIT_PACKAGES } from '../config';

interface GlobalContextType {
  currentUser: User | null;
  isAuthenticated: boolean;
  users: User[];
  payments: PaymentRequest[];
  generatedImages: GeneratedImage[];
  isLoading: boolean;
  appSettings: AppSettings;
  
  // Actions
  login: (email: string, pass: string) => Promise<void>;
  signup: (name: string, email: string, pass: string) => Promise<void>;
  logout: () => void;
  deductCredits: (amount: number) => boolean;
  addCredits: (userId: string, amount: number) => void;
  saveImage: (imageUrl: string, prompt: string, aspectRatio: string) => void;
  deleteImage: (id: string) => void;
  requestPayment: (pkg: { id: string, credits: number, price: number }, trxId: string) => void;
  approvePayment: (paymentId: string) => void;
  rejectPayment: (paymentId: string) => void;
  
  // Admin Settings Actions
  updatePaymentDetails: (details: Partial<PaymentDetails>) => void;
  addCreditPackage: (pkg: Omit<CreditPackage, 'id'>) => void;
  deleteCreditPackage: (id: string) => void;
}

const GlobalStateContext = createContext<GlobalContextType | undefined>(undefined);

export const useGlobalState = () => {
  const context = useContext(GlobalStateContext);
  if (!context) throw new Error('useGlobalState must be used within a GlobalStateProvider');
  return context;
};

const STORAGE_KEY = 'st_ai_db_v1';

interface DBStructure {
  users: User[];
  payments: PaymentRequest[];
  generatedImages: GeneratedImage[];
  appSettings: AppSettings;
}

export const GlobalStateProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [payments, setPayments] = useState<PaymentRequest[]>([]);
  const [generatedImages, setGeneratedImages] = useState<GeneratedImage[]>([]);
  const [appSettings, setAppSettings] = useState<AppSettings>({
    paymentDetails: PAYMENT_METHODS,
    creditPackages: CREDIT_PACKAGES
  });
  const [isLoading, setIsLoading] = useState(true);

  // Load data from local storage on mount
  useEffect(() => {
    const loadData = () => {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const db: DBStructure = JSON.parse(stored);
        setUsers(db.users || []);
        setPayments(db.payments || []);
        setGeneratedImages(db.generatedImages || []);
        if (db.appSettings) {
          setAppSettings(db.appSettings);
        }
      }
      
      const storedUser = localStorage.getItem('st_ai_current_user');
      if (storedUser) {
        setCurrentUser(JSON.parse(storedUser));
      }
      setIsLoading(false);
    };
    loadData();
  }, []);

  // Save data to local storage whenever state changes
  useEffect(() => {
    if (!isLoading) {
      const db: DBStructure = { users, payments, generatedImages, appSettings };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    }
  }, [users, payments, generatedImages, appSettings, isLoading]);

  useEffect(() => {
    if (!isLoading) {
      if (currentUser) {
        // Ensure current user data is fresh from the users array
        const freshUser = users.find(u => u.id === currentUser.id);
        if (freshUser && JSON.stringify(freshUser) !== JSON.stringify(currentUser)) {
           setCurrentUser(freshUser);
           localStorage.setItem('st_ai_current_user', JSON.stringify(freshUser));
        } else if (!freshUser && currentUser.role !== 'admin') {
             // User deleted or invalid?
        } else {
           localStorage.setItem('st_ai_current_user', JSON.stringify(currentUser));
        }
      } else {
        localStorage.removeItem('st_ai_current_user');
      }
    }
  }, [currentUser, users, isLoading]);


  const login = async (email: string, pass: string) => {
    return new Promise<void>((resolve, reject) => {
      setTimeout(() => {
        if (email === ADMIN_EMAIL && pass === ADMIN_PASSWORD) {
          const adminUser: User = {
            id: 'admin',
            name: 'Administrator',
            email: ADMIN_EMAIL,
            credits: 999999,
            role: 'admin',
            joinedAt: new Date().toISOString()
          };
          setCurrentUser(adminUser);
          resolve();
          return;
        }

        const user = users.find(u => u.email === email);
        if (user) {
            setCurrentUser(user);
            resolve();
        } else {
            reject(new Error('Invalid credentials'));
        }
      }, 800);
    });
  };

  const signup = async (name: string, email: string, pass: string) => {
    return new Promise<void>((resolve, reject) => {
      setTimeout(() => {
        if (users.some(u => u.email === email) || email === ADMIN_EMAIL) {
          reject(new Error('Email already in use'));
          return;
        }

        const newUser: User = {
          id: crypto.randomUUID(),
          name,
          email,
          credits: INITIAL_CREDITS,
          role: 'user',
          joinedAt: new Date().toISOString()
        };

        setUsers(prev => [...prev, newUser]);
        setCurrentUser(newUser);
        resolve();
      }, 800);
    });
  };

  const logout = () => {
    setCurrentUser(null);
  };

  const deductCredits = (amount: number): boolean => {
    if (!currentUser) return false;
    if (currentUser.role === 'admin') return true; // Admin has unlimited

    if (currentUser.credits >= amount) {
      const updatedUser = { ...currentUser, credits: currentUser.credits - amount };
      setCurrentUser(updatedUser);
      setUsers(prev => prev.map(u => u.id === currentUser.id ? updatedUser : u));
      return true;
    }
    return false;
  };

  const addCredits = (userId: string, amount: number) => {
    setUsers(prev => prev.map(u => {
      if (u.id === userId) {
        return { ...u, credits: u.credits + amount };
      }
      return u;
    }));
    
    if (currentUser && currentUser.id === userId) {
        setCurrentUser(prev => prev ? { ...prev, credits: prev.credits + amount } : null);
    }
  };

  const saveImage = (url: string, prompt: string, aspectRatio: string) => {
    if (!currentUser) return;
    const newImage: GeneratedImage = {
      id: crypto.randomUUID(),
      url,
      prompt,
      aspectRatio,
      createdAt: new Date().toISOString(),
    };
    const imageWithUser = { ...newImage, userId: currentUser.id }; 
    setGeneratedImages(prev => [imageWithUser, ...prev]);
  };

  const deleteImage = (id: string) => {
    setGeneratedImages(prev => prev.filter(img => img.id !== id));
  };

  const requestPayment = (pkg: { id: string, credits: number, price: number }, trxId: string) => {
    if (!currentUser) return;
    const request: PaymentRequest = {
      id: crypto.randomUUID(),
      userId: currentUser.id,
      userName: currentUser.name,
      packageId: pkg.id,
      amount: pkg.price,
      credits: pkg.credits,
      transactionId: trxId,
      status: 'pending',
      date: new Date().toISOString()
    };
    setPayments(prev => [request, ...prev]);
  };

  const approvePayment = (paymentId: string) => {
    const payment = payments.find(p => p.id === paymentId);
    if (payment && payment.status === 'pending') {
      addCredits(payment.userId, payment.credits);
      setPayments(prev => prev.map(p => p.id === paymentId ? { ...p, status: 'approved' } : p));
    }
  };

  const rejectPayment = (paymentId: string) => {
     setPayments(prev => prev.map(p => p.id === paymentId ? { ...p, status: 'rejected' } : p));
  };

  // Admin Settings Functions
  const updatePaymentDetails = (details: Partial<PaymentDetails>) => {
    setAppSettings(prev => ({
      ...prev,
      paymentDetails: { ...prev.paymentDetails, ...details }
    }));
  };

  const addCreditPackage = (pkg: Omit<CreditPackage, 'id'>) => {
    const newPkg = { ...pkg, id: crypto.randomUUID() };
    setAppSettings(prev => ({
      ...prev,
      creditPackages: [...prev.creditPackages, newPkg]
    }));
  };

  const deleteCreditPackage = (id: string) => {
     setAppSettings(prev => ({
      ...prev,
      creditPackages: prev.creditPackages.filter(p => p.id !== id)
    }));
  };

  return (
    <GlobalStateContext.Provider value={{
      currentUser,
      isAuthenticated: !!currentUser,
      users,
      payments,
      generatedImages,
      isLoading,
      appSettings,
      login,
      signup,
      logout,
      deductCredits,
      addCredits,
      saveImage,
      deleteImage,
      requestPayment,
      approvePayment,
      rejectPayment,
      updatePaymentDetails,
      addCreditPackage,
      deleteCreditPackage
    }}>
      {children}
    </GlobalStateContext.Provider>
  );
};