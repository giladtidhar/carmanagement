// Real LocalStorage Data Persistence Layer for Fleet Management System

const KEYS = {
  VEHICLES: 'fleet_vehicles_data_v1',
  DRIVERS: 'fleet_drivers_data_v1',
  REQUESTS: 'fleet_requests_data_v1',
  FEEDBACKS: 'fleet_feedbacks_data_v1',
  CONSTRAINTS: 'fleet_constraints_data_v1',
  REGISTRATIONS: 'fleet_registrations_data_v1',
  PENDING_CERTS: 'fleet_pending_certs_data_v1'
};

// Initial Clean Seed Vehicles (from User Spreadsheet)
export const initialCleanVehicles = [
  { id: 'v1', plate_number: '153-930', type: 'אופל', test_date: '2027-04-19', monthly_maintenance_date: '2026-08-10', periodic_maintenance_date: '2026-07-10', periodic_maintenance_mileage: 51466, current_mileage: 51800, last_mileage_update_date: '2026-07-22', status: 'פעיל' },
  { id: 'v2', plate_number: '153-935', type: 'אופל', test_date: '2027-02-24', monthly_maintenance_date: '2026-08-10', periodic_maintenance_date: '2027-04-14', periodic_maintenance_mileage: 96095, current_mileage: 95500, last_mileage_update_date: '2026-07-12', status: 'פעיל' },
  { id: 'v3', plate_number: '153-457', type: 'אופל', test_date: '2027-03-26', monthly_maintenance_date: '2026-09-07', periodic_maintenance_date: '2027-02-23', periodic_maintenance_mileage: 72031, current_mileage: 66473, last_mileage_update_date: '2026-07-23', status: 'פעיל' },
  { id: 'v4', plate_number: '146-257', type: 'ברלינגו ידני', test_date: '2026-08-05', monthly_maintenance_date: '2026-07-26', periodic_maintenance_date: '2026-11-09', periodic_maintenance_mileage: 250422, current_mileage: 248487, last_mileage_update_date: '2026-07-18', status: 'פעיל', is_disabled: true, disabled_reason: 'מוסך מרכזי', disabled_return_date: '2026-08-01', disabled_start_date: '2026-07-20', garage_phone: '03-9876543' },
  { id: 'v5', plate_number: '238-140', type: 'דודג\'', test_date: '2026-07-15', monthly_maintenance_date: '2026-07-10', periodic_maintenance_date: '2027-02-08', periodic_maintenance_mileage: 284063, current_mileage: 282819, last_mileage_update_date: '2026-07-21', status: 'פעיל' },
  { id: 'v6', plate_number: '149-699', type: 'דימקס', test_date: '2027-01-15', monthly_maintenance_date: '2026-08-01', periodic_maintenance_date: '2026-08-10', periodic_maintenance_mileage: 185000, current_mileage: 184550, last_mileage_update_date: '2026-07-24', status: 'פעיל' },
  { id: 'v7', plate_number: '573-39-403', type: 'יונדאי', test_date: '2027-01-23', monthly_maintenance_date: '2026-08-24', periodic_maintenance_date: '2027-01-23', periodic_maintenance_mileage: 75000, current_mileage: 63362, status: 'פעיל' },
  { id: 'v8', plate_number: 'שכורה', type: 'ברלינגו שכורה', test_date: '2027-06-24', monthly_maintenance_date: '2026-10-17', periodic_maintenance_date: '2027-06-24', periodic_maintenance_mileage: 90000, current_mileage: 79845, status: 'פעיל' },
  { id: 'v9', plate_number: '292-720', type: 'פלטה', test_date: '2027-05-13', monthly_maintenance_date: '2026-08-09', periodic_maintenance_date: '2027-05-14', periodic_maintenance_mileage: 74889, current_mileage: 35752, status: 'פעיל' },
  { id: 'v10', plate_number: '292-722', type: 'פלטה', test_date: '2027-06-22', monthly_maintenance_date: '2027-06-21', periodic_maintenance_date: '2026-08-16', periodic_maintenance_mileage: 76708, current_mileage: 16242, status: 'פעיל' },
  { id: 'v11', plate_number: '302', type: 'ראש גורר', test_date: '2026-08-31', monthly_maintenance_date: '2026-08-10', periodic_maintenance_date: '2026-09-04', periodic_maintenance_mileage: 122137, current_mileage: 90309, status: 'פעיל' },
  { id: 'v12', plate_number: '651-63-803', type: 'פג\'ו', test_date: '2027-03-03', monthly_maintenance_date: '2026-08-10', periodic_maintenance_date: '2027-03-03', periodic_maintenance_mileage: 90000, current_mileage: 80000, status: 'פעיל' }
];

// Initial Clean Seed Commanders (Gilad Tidhar & Lior Malka)
export const initialCleanDrivers = [
  {
    uid: 'gilad_samsol',
    name: 'גלעד תדהר',
    phone: '054-5548002',
    service_type: 'סדיר',
    certified_vehicles: ['אופל', 'ברלינגו ידני', 'דודג\'', 'דימקס', 'יונדאי', 'פלטה', 'ראש גורר'],
    is_mission_commander: true,
    commander_cert_expiration: '2028-12-31',
    is_dispatch_commander: true,
    dispatch_cert_expiration: '2028-12-31',
    status: 'פעיל'
  },
  {
    uid: 'lior_masol',
    name: 'ליאור מלכה',
    phone: '054-2802882',
    service_type: 'סדיר',
    certified_vehicles: ['אופל', 'ברלינגו ידני', 'דודג\'', 'דימקס', 'יונדאי', 'פלטה', 'ראש גורר'],
    is_mission_commander: true,
    commander_cert_expiration: '2028-12-31',
    is_dispatch_commander: true,
    dispatch_cert_expiration: '2028-12-31',
    status: 'פעיל'
  }
];

// Generic LocalStorage Loader with Fallback
export function loadStorageData(key, defaultData) {
  try {
    const item = localStorage.getItem(key);
    if (item !== null) {
      return JSON.parse(item);
    }
  } catch (e) {
    console.error(`Error loading localStorage key "${key}":`, e);
  }
  // Save initial fallback
  saveStorageData(key, defaultData);
  return defaultData;
}

// Generic LocalStorage Saver
export function saveStorageData(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (e) {
    console.error(`Error saving localStorage key "${key}":`, e);
  }
}

// Helper methods for each entity
export const getStoredVehicles = () => loadStorageData(KEYS.VEHICLES, initialCleanVehicles);
export const saveStoredVehicles = (data) => saveStorageData(KEYS.VEHICLES, data);

export const getStoredDrivers = () => loadStorageData(KEYS.DRIVERS, initialCleanDrivers);
export const saveStoredDrivers = (data) => saveStorageData(KEYS.DRIVERS, data);

export const getStoredRequests = () => loadStorageData(KEYS.REQUESTS, []);
export const saveStoredRequests = (data) => saveStorageData(KEYS.REQUESTS, data);

export const getStoredFeedbacks = () => loadStorageData(KEYS.FEEDBACKS, []);
export const saveStoredFeedbacks = (data) => saveStorageData(KEYS.FEEDBACKS, data);

export const getStoredConstraints = () => loadStorageData(KEYS.CONSTRAINTS, []);
export const saveStoredConstraints = (data) => saveStorageData(KEYS.CONSTRAINTS, data);

export const getStoredRegistrations = () => loadStorageData(KEYS.REGISTRATIONS, []);
export const saveStoredRegistrations = (data) => saveStorageData(KEYS.REGISTRATIONS, data);

export const getStoredPendingCerts = () => loadStorageData(KEYS.PENDING_CERTS, []);
export const saveStoredPendingCerts = (data) => saveStorageData(KEYS.PENDING_CERTS, data);

// Reset all storage to clean state
export function resetAllStorageToClean() {
  saveStoredVehicles(initialCleanVehicles);
  saveStoredDrivers(initialCleanDrivers);
  saveStoredRequests([]);
  saveStoredFeedbacks([]);
  saveStoredConstraints([]);
  saveStoredRegistrations([]);
  saveStoredPendingCerts([]);
  window.location.reload();
}
