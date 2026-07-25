import { 
  getStoredVehicles, saveStoredVehicles,
  getStoredDrivers, saveStoredDrivers,
  getStoredRequests, saveStoredRequests,
  getStoredFeedbacks, saveStoredFeedbacks,
  getStoredConstraints, saveStoredConstraints,
  getStoredRegistrations, saveStoredRegistrations,
  getStoredPendingCerts, saveStoredPendingCerts
} from './storage';

export const mockVehicles = getStoredVehicles();
export const mockDrivers = getStoredDrivers();
export const mockRequests = getStoredRequests();
export const mockFeedbacks = getStoredFeedbacks();
export const mockConstraints = getStoredConstraints();
export const mockPendingRegistrations = getStoredRegistrations();
export const mockPendingCertRequests = getStoredPendingCerts();

export const mockVehicleTypes = [
  'אופל',
  'ברלינגו ידני',
  'ברלינגו שכורה',
  'דודג\'',
  'דימקס',
  'יונדאי',
  'פלטה',
  'ראש גורר',
  'סקודה',
  'פג\'ו',
  'רכב פרטי',
  'מסחרי',
  'משאית',
  'רכב שטח',
  'מלגזה'
];

export const mockTemplates = [];

export const mockTaskTypes = [
  'נסיעת הסמכה',
  'נהג פינוי',
  'הפניה רפואית',
  'נהג פינוי למטווחים',
  'סיור גדר',
  'נסיעת אחזקה',
  'משימת מוסך / טיפול',
  'כוננות',
  'אחר'
];

export const mockConstraintTypes = [
  'מחלה / רופא',
  'חופשה',
  'פגישה / דיון',
  'תורנות / שמירה',
  'מבחן / בחינה',
  'אחר'
];

export const mockDestinations = [
  'סוללת בז טורף',
  'מחנה נתן',
  'בסיס חצרים',
  'בסיס פלמחים',
  'מוסך מרכזי צריפין',
  'משאבי שדה',
  'צאלים',
  'קריית ההדרכה (עיר הבה"דים)',
  'יחידה 102',
  'יחידה 213',
  'יחידה 405',
  'יחידה 501'
];

export function getDriverWeightedRating(driverUid, isDriverView = false) {
  let driverFbs = mockFeedbacks.filter(f => f.driverUid === driverUid);
  if (isDriverView) {
    driverFbs = driverFbs.filter(f => f.is_approved_by_commander === true);
  }
  if (driverFbs.length === 0) return { avgScore: 5.0, count: 0, safetyPercent: 100 };
  
  const sumOverall = driverFbs.reduce((acc, curr) => acc + (curr.overallRating || 5), 0);
  const safeCount = driverFbs.filter(f => typeof f.safetyRating === 'number' ? f.safetyRating >= 4 : f.safetyRating === 'כן').length;
  
  const avg = (sumOverall / driverFbs.length).toFixed(1);
  const safePct = Math.round((safeCount / driverFbs.length) * 100);
  
  return { avgScore: parseFloat(avg), count: driverFbs.length, safetyPercent: safePct };
}

export const mockEnvironments = [
  {
    id: 'env_baz_toraf',
    title: 'סוללת בז טורף',
    unitName: 'סוללת בז טורף - גדוד 66',
    logoUrl: '/battery_logo.jpg',
    primaryColor: '#D97706',
    themeName: 'orange',
    commanderRoles: ['כניסת מסו"ל', 'כניסת סמסו"ל', 'כניסת מחלקת רכב', 'כניסת קו"ן']
  }
];
