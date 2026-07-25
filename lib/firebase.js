import { initializeApp } from 'firebase/app';
import { getAuth, RecaptchaVerifier, signInWithPhoneNumber } from 'firebase/auth';

// Real Firebase Project Configuration for carmanagment-9879e
const firebaseConfig = {
  apiKey: "AIzaSyBQjPDxoMAQEjnxpgM-B1WNnUko7HMCL3Y",
  authDomain: "carmanagment-9879e.firebaseapp.com",
  projectId: "carmanagment-9879e",
  storageBucket: "carmanagment-9879e.firebasestorage.app",
  messagingSenderId: "726203091335",
  appId: "1:726203091335:web:27b7b32d49bb99dcb4ab22",
  measurementId: "G-WXSQL1H827"
};

// Initialize Firebase App & Auth
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

// Setup Recaptcha for Real SMS
export const setupRecaptcha = (containerId = 'recaptcha-container') => {
  if (window.recaptchaVerifier) {
    try { window.recaptchaVerifier.clear(); } catch (e) {}
    window.recaptchaVerifier = null;
  }
  window.recaptchaVerifier = new RecaptchaVerifier(auth, containerId, {
    'size': 'invisible',
    'callback': () => {}
  });
  return window.recaptchaVerifier;
};

// Send Real SMS to Israeli (+972) phone numbers
export const sendRealSmsOtp = async (phoneNumber, containerId = 'recaptcha-container') => {
  try {
    let formattedPhone = phoneNumber.trim().replace(/-/g, '');
    if (formattedPhone.startsWith('0')) {
      formattedPhone = '+972' + formattedPhone.slice(1);
    } else if (!formattedPhone.startsWith('+')) {
      formattedPhone = '+972' + formattedPhone;
    }

    const appVerifier = setupRecaptcha(containerId);
    const confirmationResult = await signInWithPhoneNumber(auth, formattedPhone, appVerifier);
    window.confirmationResult = confirmationResult;
    return { success: true, confirmationResult };
  } catch (error) {
    console.error('Error sending SMS via Firebase:', error);
    return { success: false, error: error.message || 'שגיאה בשליחת סמס' };
  }
};

// Verify Code Received via Real SMS
export const verifySmsCode = async (code) => {
  try {
    if (window.confirmationResult) {
      const result = await window.confirmationResult.confirm(code);
      return { success: true, user: result.user };
    }
    return { success: false, error: 'לא נמצא קוד אימות פעיל' };
  } catch (error) {
    console.error('Error verifying SMS code:', error);
    return { success: false, error: 'קוד אימות שגוי' };
  }
};
