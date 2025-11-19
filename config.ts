// --- Primary Application & Admin Settings ---
export const APP_NAME = "ST AI"; 
export const ADMIN_EMAIL = "tamimmolla5550@gmail.com";
export const ADMIN_PASSWORD = "tamimmals1111";

export const CURRENCY_SYMBOL = "৳";

export const INITIAL_CREDITS = 11;
export const GENERATION_COST = 1;

export const CREDIT_PACKAGES = [
  { id: 'pkg1', name: 'Starter Pack', credits: 100, price: 50 },
  { id: 'pkg2', name: 'Pro Pack', credits: 500, price: 200 },
  { id: 'pkg3', name: 'Enterprise Pack', credits: 2000, price: 750 },
];

export const PAYMENT_METHODS = {
  methodName: 'Bkash/Nagad',
  accountNumber: '01700000000',
  qrCodeUrl: 'https://picsum.photos/200/200?grayscale', // Placeholder
};