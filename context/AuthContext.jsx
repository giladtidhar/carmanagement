import React, { createContext, useContext, useState, useEffect } from 'react';
import { mockEnvironments, mockPendingRegistrations, mockDrivers } from '../lib/mockData';

const AuthContext = createContext();

export function useAuth() {
  return useContext(AuthContext);
}

const initialTitles = {
  mainAppTitle: 'מערכת ניהול רכב',
  headerTitle: 'רכבי הסוללה',
  unitSubtitle: 'סוללת בז טורף',
  battalionSubtitle: 'גדוד 66',
  managerDashboardTitle: 'מערכת ניהול רכב - דשבורד מפקד',
  vehiclesTabTitle: '📊 תמונת מצב רכבי הסוללה',
  scheduleTabTitle: '📅 סידור עבודה ואילוצים',
  driversTabTitle: '👥 ניהול נהגים והסמכות',
  categoriesTabTitle: '⚙️ ניהול קטגוריות ורשימות',
  alertsBoardTitle: 'לוח התראות ודגשים צה"ליים / סוללתיים',
  weeklyMatrixTitle: 'מטריצת שיבוצים שבועית (נהגים / רכבים)',
  scheduleTableTitle: 'טבלת לו"ז שיבוצים מרוכז',
  pendingRequestsTitle: 'בקשות שעדיין לא אושרו / שובצו',
  pendingRegistrationsTitle: 'אישור הרשמות משתמשים חדשים',
  driverDashboardTitle: 'דשבורד נהג סוללה',
  driverScheduleTitle: 'לו"ז משימות שבועי לנהג',
  driverConstraintsTitle: 'אילוצים אישיים וימי חופשה',
  driverCurrentTaskTitle: 'המשימה הנוכחית שלי',
  driverCertsTitle: 'הסמכות הרכב שלי',
  requesterDashboardTitle: 'פורטל דורשי שירות',
  requesterFormTitle: 'הגשת בקשת רכב חדשה',
  requesterTableTitle: 'טבלת בקשות הנסיעה שלי',
  deadlineReminderTitle: 'תזכורת דד-ליין שבועית',
  templatesBtnTitle: 'בקשות קבועות',
  newRequestBtnTitle: 'בקשה חדשה',
  resetFiltersBtnTitle: 'איפוס מסננים',
  newVehicleBtnTitle: 'רכב חדש',
  newDriverBtnTitle: 'הוסף נהג חדש לסוללה'
};

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Custom Editable Titles (Developer Mode Feature)
  const [customTitles, setCustomTitles] = useState(() => {
    const saved = localStorage.getItem('custom_app_titles');
    return saved ? JSON.parse(saved) : initialTitles;
  });

  // Environments Management
  const [environments, setEnvironments] = useState(mockEnvironments);
  const [activeEnvironment, setActiveEnvironment] = useState(mockEnvironments[0]);

  // Registrations Management
  const [pendingRegistrations, setPendingRegistrations] = useState(mockPendingRegistrations);

  useEffect(() => {
    setTimeout(() => {
      setLoading(false);
    }, 500);
  }, []);

  // Persist titles to localStorage
  useEffect(() => {
    localStorage.setItem('custom_app_titles', JSON.stringify(customTitles));
  }, [customTitles]);

  // Update CSS primary color dynamically based on active environment theme
  useEffect(() => {
    if (activeEnvironment && activeEnvironment.primaryColor) {
      const hex = activeEnvironment.primaryColor;
      document.documentElement.style.setProperty('--primary', hex);
      // Convert HEX to RGBA for --primary-light
      let r = 217, g = 119, b = 6;
      if (hex.startsWith('#') && hex.length === 7) {
        r = parseInt(hex.slice(1, 3), 16);
        g = parseInt(hex.slice(3, 5), 16);
        b = parseInt(hex.slice(5, 7), 16);
      }
      document.documentElement.style.setProperty('--primary-light', `rgba(${r}, ${g}, ${b}, 0.12)`);
    }
  }, [activeEnvironment]);

  const login = (role, extraData = {}) => {
    const mockUser = {
      uid: 'user123',
      role: role, // 'manager', 'driver', 'requester', 'developer'
      subRoleTitle: extraData.subRoleTitle || (role === 'developer' ? 'מפתח מערכת' : ''),
      phone: extraData.phone || '050-1234567',
      name: extraData.name || (role === 'developer' ? 'מפתח (גלעד)' : role === 'manager' ? 'גלעד' : role === 'driver' ? 'דני נהג' : 'רונה מבקשת'),
      unitName: activeEnvironment?.title || 'סוללת בז טורף'
    };
    setCurrentUser(mockUser);
  };

  const logout = () => {
    setCurrentUser(null);
  };

  const updateTitle = (key, newText) => {
    setCustomTitles(prev => ({
      ...prev,
      [key]: newText
    }));
  };

  const updateAllTitles = (newTitlesObj) => {
    setCustomTitles(prev => ({
      ...prev,
      ...newTitlesObj
    }));
  };

  const resetTitles = () => {
    setCustomTitles(initialTitles);
  };

  const createEnvironment = (newEnvObj) => {
    const createdEnv = {
      id: 'env_' + Math.random().toString(36).substr(2, 9),
      title: newEnvObj.title || 'סוללה חדשה',
      unitName: newEnvObj.unitName || `${newEnvObj.title} - יחידה`,
      logoUrl: newEnvObj.logoUrl || '/battery_logo.jpg',
      primaryColor: newEnvObj.primaryColor || '#D97706',
      commanderRoles: newEnvObj.commanderRoles || ['כניסת מפקד יחידה', 'כניסת סגן', 'כניסת מחלקה'],
      created_at: new Date().toISOString().split('T')[0]
    };

    setEnvironments(prev => [...prev, createdEnv]);
    setActiveEnvironment(createdEnv);
    return createdEnv;
  };

  const switchEnvironment = (envId) => {
    const env = environments.find(e => e.id === envId);
    if (env) {
      setActiveEnvironment(env);
    }
  };

  const registerUser = (regObj) => {
    const newReg = {
      id: 'reg_' + Math.random().toString(36).substr(2, 9),
      name: regObj.name,
      phone: regObj.phone,
      requested_role: regObj.requested_role, 
      sub_role: regObj.sub_role || '',
      service_type: regObj.service_type || 'סדיר',
      notes: regObj.notes || 'הרשמה חדשה מהאתר',
      unitName: activeEnvironment?.title || 'סוללת בז טורף',
      requested_date: new Date().toISOString().split('T')[0],
      status: 'ממתין לאישור מפקד'
    };

    setPendingRegistrations(prev => [newReg, ...prev]);
    return newReg;
  };

  const approveRegistration = (regId) => {
    const reg = pendingRegistrations.find(r => r.id === regId);
    if (reg) {
      if (reg.requested_role === 'נהג סוללה' || reg.requested_role === 'נהג') {
        mockDrivers.push({
          uid: 'user_' + Math.random().toString(36).substr(2, 7),
          name: reg.name,
          phone: reg.phone,
          service_type: reg.service_type || 'סדיר',
          certified_vehicles: ['רכב פרטי', 'אופל'],
          is_mission_commander: false,
          is_dispatch_commander: false
        });
      }

      setPendingRegistrations(prev => prev.filter(r => r.id !== regId));
    }
  };

  const rejectRegistration = (regId) => {
    setPendingRegistrations(prev => prev.filter(r => r.id !== regId));
  };

  const value = {
    currentUser,
    login,
    logout,
    environments,
    activeEnvironment,
    createEnvironment,
    switchEnvironment,
    pendingRegistrations,
    registerUser,
    approveRegistration,
    rejectRegistration,
    customTitles,
    updateTitle,
    updateAllTitles,
    resetTitles
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}
