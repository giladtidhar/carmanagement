import React, { useState, useMemo } from 'react';
import { mockVehicles, mockRequests, mockVehicleTypes, mockTaskTypes, mockConstraintTypes, mockDestinations, mockPendingCertRequests, mockDrivers } from '../lib/mockData';
import { useAuth } from '../context/AuthContext';
import { AlertCircle, Car, Calendar, CheckCircle, X, Settings, Plus, Trash2, Edit2, Phone, PhoneCall, Users, ArrowUpDown, ArrowUp, ArrowDown, Filter, Wrench, Upload, Image, MapPin, FileCheck, List, ShieldAlert, Award, FileText } from 'lucide-react';
import ManagerSchedule from '../components/ManagerSchedule';
import ManagerDrivers from '../components/ManagerDrivers';
import VehicleMaintenancePdfReportModal from '../components/VehicleMaintenancePdfReportModal';

export default function ManagerDashboard() {
  const { customTitles, updateTitle, currentUser, activeEnvironment } = useAuth();
  const isDeveloper = currentUser?.role === 'developer';
  const [vehicles, setVehicles] = useState(mockVehicles);
  const [isPdfReportModalOpen, setIsPdfReportModalOpen] = useState(false);
  const [requests] = useState(mockRequests);
  const [vehicleTypes, setVehicleTypes] = useState(mockVehicleTypes);
  const [pendingCertRequests, setPendingCertRequests] = useState(mockPendingCertRequests);

  const handleApproveCertRequest = (req) => {
    const driver = mockDrivers.find(d => d.uid === req.driverUid);
    if (driver) {
      if (!driver.certified_vehicles.includes(req.vehicle_type)) {
        driver.certified_vehicles.push(req.vehicle_type);
      }
    }
    const updated = pendingCertRequests.filter(r => r.id !== req.id);
    setPendingCertRequests(updated);
    const idx = mockPendingCertRequests.findIndex(r => r.id === req.id);
    if (idx > -1) mockPendingCertRequests.splice(idx, 1);

    alert(`✅ הסמכה לרכב ${req.vehicle_type} עבור הנהג ${req.driverName} אושרה בהצלחה!`);
  };

  const handleRejectCertRequest = (reqId) => {
    const updated = pendingCertRequests.filter(r => r.id !== reqId);
    setPendingCertRequests(updated);
    const idx = mockPendingCertRequests.findIndex(r => r.id === reqId);
    if (idx > -1) mockPendingCertRequests.splice(idx, 1);
  };
  
  // Category Lists Management State (Manager Centralized Controls)
  const [taskTypesList, setTaskTypesList] = useState(mockTaskTypes);
  const [newTaskTypeInput, setNewTaskTypeInput] = useState('');
  
  const [constraintTypesList, setConstraintTypesList] = useState(mockConstraintTypes);
  const [newConstraintTypeInput, setNewConstraintTypeInput] = useState('');
  
  const [destinationsList, setDestinationsList] = useState(mockDestinations);
  const [newDestinationInput, setNewDestinationInput] = useState('');

  const [isVehicleModalOpen, setIsVehicleModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [newVehicleType, setNewVehicleType] = useState('');
  const [customVehicleTypeInput, setCustomVehicleTypeInput] = useState('');
  
  // Tab State: 'overview' | 'schedule' | 'drivers' | 'settings'
  const [activeTab, setActiveTab] = useState('overview');
  const [readAlertIds, setReadAlertIds] = useState([]);

  // Vehicle List Edit Mode State (Top List Level Edit Mode)
  const [isVehicleListEditMode, setIsVehicleListEditMode] = useState(false);

  // Vehicles Table Sort & Filter State
  const [sortConfig, setSortConfig] = useState({ key: 'plate_number', direction: 'asc' });
  const [tableFilters, setTableFilters] = useState({
    plate_number: '',
    type: '',
    current_mileage: '',
    dynamicStatus: ''
  });

  const handleSort = (key) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  const toggleReadAlert = (id) => {
    if (readAlertIds.includes(id)) {
      setReadAlertIds(readAlertIds.filter(item => item !== id));
    } else {
      setReadAlertIds([...readAlertIds, id]);
    }
  };

  // Maintenance Task Modal State (opened by clicking an alert)
  const [isMaintenanceTaskModalOpen, setIsMaintenanceTaskModalOpen] = useState(false);
  const [maintenanceTaskData, setMaintenanceTaskData] = useState({
    vehicleId: '',
    plate_number: '',
    garage_name: '',
    garage_address: '',
    garage_phone: '',
    date: '',
    time: '08:00',
    notes: '',
    imagePreview: null
  });

  const handleOpenMaintenanceTaskFromAlert = (alertObj) => {
    const vehicle = computedVehicles.find(v => alertObj.text.includes(v.plate_number) || alertObj.id.startsWith(v.id));
    setMaintenanceTaskData({
      vehicleId: vehicle ? vehicle.id : '',
      plate_number: vehicle ? vehicle.plate_number : 'רכב מתוך התראה',
      garage_name: 'מוסך מרכזי צי רכב',
      garage_address: 'אזור תעשייה צפוני, רחוב החרש 12',
      garage_phone: (vehicle && vehicle.garage_phone) ? vehicle.garage_phone : '03-9876543',
      date: new Date().toISOString().split('T')[0],
      time: '08:00',
      notes: `משימת טיפול יזומה בעקבות התראה: ${alertObj.text}`,
      imagePreview: null
    });
    setIsMaintenanceTaskModalOpen(true);
  };

  const handleReceiptImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setMaintenanceTaskData(prev => ({
          ...prev,
          imagePreview: reader.result
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveMaintenanceTask = (e) => {
    e.preventDefault();
    alert(`✅ משימת הטיפול נשמרה בסידור העבודה בהצלחה!\n\nרכב: ${maintenanceTaskData.plate_number}\nמוסך: ${maintenanceTaskData.garage_name}\nכתובת: ${maintenanceTaskData.garage_address}\nטלפון: ${maintenanceTaskData.garage_phone}\nאסמכתא: ${maintenanceTaskData.imagePreview ? 'תמונת אישור טיפול מצורפת ✓' : 'ללא אסמכתא'}`);
    setIsMaintenanceTaskModalOpen(false);
  };

  // Form State
  const [newVehicle, setNewVehicle] = useState({
    id: '',
    plate_number: '',
    type: '',
    test_date: '',
    monthly_maintenance_date: '',
    periodic_maintenance_date: '',
    periodic_maintenance_mileage: '',
    current_mileage: '',
    is_disabled: false,
    disabled_reason: '',
    disabled_return_date: '',
    disabled_start_date: '',
    garage_phone: ''
  });

  const getDaysDiff = (dateStr) => {
    if (!dateStr) return Infinity;
    const [year, month, day] = dateStr.split('-');
    const target = new Date(year, month - 1, day);
    const today = new Date();
    today.setHours(0, 0, 0, 0); // normalize today
    const diffTime = target - today;
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  // Compute alerts and dynamic statuses
  const { computedVehicles, alerts, usableVehiclesCount, approachingCount } = useMemo(() => {
    const generatedAlerts = [];
    let usableCount = 0;
    let approachingCnt = 0;

    const computed = vehicles.map(v => {
      let requiresMaintenance = false;
      let isMileageOutdated = false;
      let daysSinceMileageUpdate = 0;

      // 0. Disable check
      if (v.is_disabled) {
        requiresMaintenance = true;
        
        // Calculate how many days it's been disabled
        const daysDisabled = getDaysDiff(v.disabled_start_date) * -1;
        const daysStr = daysDisabled >= 0 ? `כבר ${daysDisabled} ימים` : 'מהיום';

        generatedAlerts.push({ 
          id: v.id + '_disabled', 
          text: `רכב ${v.plate_number} מושבת במוסך ${daysStr}. סיבה: ${v.disabled_reason || 'לא צוין'}. צפי: ${v.disabled_return_date || 'לא ידוע'}.`, 
          type: 'danger',
          phone: v.garage_phone 
        });
      } else {
        // Vehicle is NOT disabled in garage => count as Usable!
        usableCount++;

        // 1. Monthly Maintenance Inspection (Strictly on its date, scheduled 08:00-12:00)
        const daysToMonthly = getDaysDiff(v.monthly_maintenance_date);
        if (daysToMonthly >= 0 && daysToMonthly <= 7) {
          requiresMaintenance = true;
          generatedAlerts.push({ 
            id: v.id + '_monthly', 
            text: `📋 בחינה חודשית חובה לרכב ${v.plate_number} בתאריך ${v.monthly_maintenance_date} (משובץ אוטומטית בלו"ז ל-08:00-12:00)`, 
            type: 'warning',
            isMonthlyInspection: true
          });
        } else if (daysToMonthly < 0) {
          requiresMaintenance = true;
          generatedAlerts.push({ 
            id: v.id + '_monthly_late', 
            text: `📋 בחינה חודשית לרכב ${v.plate_number} באיחור מהתאריך המקורי!`, 
            type: 'danger',
            isMonthlyInspection: true
          });
        }

        // 2. Test Date (Advance scheduling 3 weeks threshold)
        const daysToTest = getDaysDiff(v.test_date);
        if (daysToTest >= 0 && daysToTest <= 21) {
          requiresMaintenance = true;
          generatedAlerts.push({ 
            id: v.id + '_test', 
            text: `🛠️ טסט לרכב ${v.plate_number} בעוד ${daysToTest} ימים (יש לתאם מוסך כמה ימים מראש!)`, 
            type: 'warning',
            isPeriodicOrTest: true
          });
        } else if (daysToTest < 0) {
          requiresMaintenance = true;
          generatedAlerts.push({ 
            id: v.id + '_test_late', 
            text: `⚠️ רכב ${v.plate_number} ללא טסט בתוקף!`, 
            type: 'danger',
            isPeriodicOrTest: true
          });
        }

        // 3. Periodic Date (Advance scheduling 3 weeks threshold)
        const daysToPeriodic = getDaysDiff(v.periodic_maintenance_date);
        if (daysToPeriodic >= 0 && daysToPeriodic <= 21) {
          requiresMaintenance = true;
          generatedAlerts.push({ 
            id: v.id + '_periodic_date', 
            text: `🛠️ טיפול תקופתי לרכב ${v.plate_number} בעוד ${daysToPeriodic} ימים (יש לתאם מוסך כמה ימים מראש!)`, 
            type: 'warning',
            isPeriodicOrTest: true
          });
        } else if (daysToPeriodic < 0) {
          requiresMaintenance = true;
          generatedAlerts.push({ 
            id: v.id + '_periodic_date_late', 
            text: `⚠️ רכב ${v.plate_number} באיחור לטיפול תקופתי!`, 
            type: 'danger',
            isPeriodicOrTest: true
          });
        }

        // 4. Mileage / Engine Hours (Advance scheduling 3000 threshold)
        const unit = v.type.includes('מלגזה') ? 'שעות מנוע' : 'ק"מ';
        if (v.periodic_maintenance_mileage && v.current_mileage) {
          const diff = v.periodic_maintenance_mileage - v.current_mileage;
          if (diff >= 0 && diff <= 3000) {
            requiresMaintenance = true;
            generatedAlerts.push({ 
              id: v.id + '_mileage', 
              text: `🛠️ טיפול קילומטראז' לרכב ${v.plate_number} מתקרב (נותרו ${diff} ${unit} - תאם כמה ימים מראש)`, 
              type: 'warning',
              isPeriodicOrTest: true
            });
          } else if (diff < 0) {
            requiresMaintenance = true;
            generatedAlerts.push({ 
              id: v.id + '_mileage_late', 
              text: `⚠️ רכב ${v.plate_number} חרג ב-${Math.abs(diff)} ${unit} ממועד הטיפול!`, 
              type: 'danger',
              isPeriodicOrTest: true
            });
          }
        }

        // 5. Outdated Mileage Update (more than 7 days)
        if (v.last_mileage_update_date) {
          daysSinceMileageUpdate = getDaysDiff(v.last_mileage_update_date) * -1;
          if (daysSinceMileageUpdate > 7) {
            isMileageOutdated = true;
            generatedAlerts.push({
              id: v.id + '_outdated_mileage',
              text: `🟠 רכב ${v.plate_number} - קילומטראז' לא עודכן מעל שבוע (${daysSinceMileageUpdate} ימים ללא עדכון)`,
              type: 'warning',
              isOutdatedMileageAlert: true
            });
          }
        }

        if (requiresMaintenance) {
          approachingCnt++;
        }
      }

      return { 
        ...v, 
        isMileageOutdated,
        daysSinceMileageUpdate,
        dynamicStatus: v.is_disabled ? 'מושבת' : (requiresMaintenance ? 'שמיש (מתקרב לטיפול)' : 'פעיל ושמיש') 
      };
    });
    
    return { computedVehicles: computed, alerts: generatedAlerts, usableVehiclesCount: usableCount, approachingCount: approachingCnt };
  }, [vehicles]);

  const filteredAndSortedVehicles = useMemo(() => {
    return computedVehicles
      .filter(v => {
        if (tableFilters.plate_number && !v.plate_number.toLowerCase().includes(tableFilters.plate_number.toLowerCase())) {
          return false;
        }
        if (tableFilters.type && v.type !== tableFilters.type) {
          return false;
        }
        if (tableFilters.current_mileage && Number(v.current_mileage || 0) < Number(tableFilters.current_mileage)) {
          return false;
        }
        if (tableFilters.dynamicStatus) {
          if (tableFilters.dynamicStatus === 'מושבת' && !v.is_disabled) return false;
          if (tableFilters.dynamicStatus === 'שמיש' && v.is_disabled) return false;
          if (tableFilters.dynamicStatus === 'מתקרב' && !v.dynamicStatus.includes('מתקרב')) return false;
          if (tableFilters.dynamicStatus === 'פעיל' && v.dynamicStatus !== 'פעיל ושמיש') return false;
        }
        return true;
      })
      .sort((a, b) => {
        let aVal = a[sortConfig.key] ?? '';
        let bVal = b[sortConfig.key] ?? '';

        if (sortConfig.key === 'current_mileage') {
          aVal = Number(aVal || 0);
          bVal = Number(bVal || 0);
          return sortConfig.direction === 'asc' ? aVal - bVal : bVal - aVal;
        }

        if (sortConfig.key === 'dynamicStatus') {
          const getStatusRank = (statusStr) => {
            if (statusStr.includes('פעיל')) return 1; // שמיש
            if (statusStr.includes('מתקרב')) return 2; // שמיש (מתקרב לטיפול)
            return 3; // מושבת
          };
          const aRank = getStatusRank(String(aVal));
          const bRank = getStatusRank(String(bVal));
          return sortConfig.direction === 'asc' ? aRank - bRank : bRank - aRank;
        }

        return sortConfig.direction === 'asc' 
          ? String(aVal).localeCompare(String(bVal), 'he')
          : String(bVal).localeCompare(String(aVal), 'he');
      });
  }, [computedVehicles, tableFilters, sortConfig]);

  const handleSaveVehicle = (e) => {
    e.preventDefault();
    const todayStr = new Date().toISOString().split('T')[0];
    const finalType = newVehicle.type === 'EXTERNAL_CUSTOM' ? (customVehicleTypeInput.trim() || 'אחר') : newVehicle.type;

    if (finalType && !vehicleTypes.includes(finalType)) {
      const updated = [...vehicleTypes, finalType];
      setVehicleTypes(updated);
      mockVehicleTypes.length = 0;
      mockVehicleTypes.push(...updated);
    }

    const vehicleToSave = {
      ...newVehicle,
      type: finalType,
      current_mileage: Number(newVehicle.current_mileage),
      periodic_maintenance_mileage: Number(newVehicle.periodic_maintenance_mileage),
      last_mileage_update_date: todayStr
    };

    if (isEditMode) {
      setVehicles(vehicles.map(v => v.id === newVehicle.id ? vehicleToSave : v));
    } else {
      const vehicle = {
        ...vehicleToSave,
        id: 'v' + Math.random().toString(36).substr(2, 9),
      };
      setVehicles([...vehicles, vehicle]);
    }
    closeVehicleModal();
  };

  const openNewVehicleModal = () => {
    setIsEditMode(false);
    setCustomVehicleTypeInput('');
    setNewVehicle({ id: '', plate_number: '', type: '', test_date: '', monthly_maintenance_date: '', periodic_maintenance_date: '', periodic_maintenance_mileage: '', current_mileage: '', is_disabled: false, disabled_reason: '', disabled_return_date: '', disabled_start_date: '', garage_phone: '' });
    setIsVehicleModalOpen(true);
  };

  const openEditVehicleModal = (v) => {
    setIsEditMode(true);
    if (v.type && !vehicleTypes.includes(v.type) && v.type !== 'מלגזה') {
      setCustomVehicleTypeInput(v.type);
      setNewVehicle({ ...v, type: 'EXTERNAL_CUSTOM' });
    } else {
      setCustomVehicleTypeInput('');
      setNewVehicle({ ...v });
    }
    setIsVehicleModalOpen(true);
  };

  const closeVehicleModal = () => {
    setIsVehicleModalOpen(false);
  };

  const handleAddVehicleType = (e) => {
    e.preventDefault();
    if (newVehicleType.trim() && !vehicleTypes.includes(newVehicleType.trim())) {
      const updated = [...vehicleTypes, newVehicleType.trim()];
      setVehicleTypes(updated);
      mockVehicleTypes.length = 0;
      mockVehicleTypes.push(...updated);
      setNewVehicleType('');
    }
  };

  const handleDeleteVehicleType = (typeToRemove) => {
    const updated = vehicleTypes.filter(t => t !== typeToRemove);
    setVehicleTypes(updated);
    mockVehicleTypes.length = 0;
    mockVehicleTypes.push(...updated);
  };

  const handleAddTaskType = (e) => {
    e.preventDefault();
    if (newTaskTypeInput.trim() && !taskTypesList.includes(newTaskTypeInput.trim())) {
      const updated = [...taskTypesList.filter(t => t !== 'אחר'), newTaskTypeInput.trim(), 'אחר'];
      setTaskTypesList(updated);
      mockTaskTypes.length = 0;
      mockTaskTypes.push(...updated);
      setNewTaskTypeInput('');
    }
  };

  const handleDeleteTaskType = (typeToRemove) => {
    if (typeToRemove === 'אחר') return;
    const updated = taskTypesList.filter(t => t !== typeToRemove);
    setTaskTypesList(updated);
    mockTaskTypes.length = 0;
    mockTaskTypes.push(...updated);
  };

  const handleAddConstraintType = (e) => {
    e.preventDefault();
    if (newConstraintTypeInput.trim() && !constraintTypesList.includes(newConstraintTypeInput.trim())) {
      const updated = [...constraintTypesList.filter(t => t !== 'אחר'), newConstraintTypeInput.trim(), 'אחר'];
      setConstraintTypesList(updated);
      mockConstraintTypes.length = 0;
      mockConstraintTypes.push(...updated);
      setNewConstraintTypeInput('');
    }
  };

  const handleDeleteConstraintType = (typeToRemove) => {
    if (typeToRemove === 'אחר') return;
    const updated = constraintTypesList.filter(t => t !== typeToRemove);
    setConstraintTypesList(updated);
    mockConstraintTypes.length = 0;
    mockConstraintTypes.push(...updated);
  };

  const handleAddDestination = (e) => {
    e.preventDefault();
    if (newDestinationInput.trim() && !destinationsList.includes(newDestinationInput.trim())) {
      const updated = [...destinationsList.filter(t => t !== 'אחר'), newDestinationInput.trim(), 'אחר'];
      setDestinationsList(updated);
      mockDestinations.length = 0;
      mockDestinations.push(...updated);
      setNewDestinationInput('');
    }
  };

  const handleDeleteDestination = (destToRemove) => {
    if (destToRemove === 'אחר') return;
    const updated = destinationsList.filter(t => t !== destToRemove);
    setDestinationsList(updated);
    mockDestinations.length = 0;
    mockDestinations.push(...updated);
  };

  const isForklift = newVehicle.type.includes('מלגזה');

  return (
    <div className="container animate-fade-in">
      <div className="header" style={{ borderBottom: 'none', paddingBottom: '0' }}>
        <h1 style={{ color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <img src={activeEnvironment?.logoUrl || "/battery_logo.jpg"} alt="סמל הסוללה" style={{ height: '42px', width: 'auto', borderRadius: '6px' }} />
          {customTitles?.managerDashboardTitle || 'מערכת ניהול רכב - דשבורד מפקד'}
          {isDeveloper && (
            <button 
              onClick={() => {
                const nt = prompt('ערוך כותרת דשבורד מפקד:', customTitles?.managerDashboardTitle);
                if (nt !== null) updateTitle('managerDashboardTitle', nt);
              }} 
              style={{ background: 'none', border: 'none', cursor: 'pointer', opacity: 0.6 }}
            >
              ✏️
            </button>
          )}
        </h1>
        {activeTab === 'overview' && (
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <button 
              className="btn btn-outline"
              onClick={() => setIsPdfReportModalOpen(true)}
              style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', borderColor: '#4F46E5', color: '#4F46E5', fontWeight: 700, backgroundColor: 'rgba(79, 70, 229, 0.06)' }}
            >
              <FileText size={18} /> 📄 דוח טיפולים ובחינות (ייצוא PDF)
            </button>
            <button 
              className={`btn ${isVehicleListEditMode ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setIsVehicleListEditMode(!isVehicleListEditMode)}
              style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', borderColor: 'var(--primary)', color: isVehicleListEditMode ? '#fff' : 'var(--primary)' }}
            >
              <Edit2 size={18} /> {isVehicleListEditMode ? 'ביטול מצב עריכה' : '✏️ מצב עריכת רכבים'}
            </button>
            <button className="btn btn-primary" onClick={openNewVehicleModal}>
              <Plus size={20} /> רכב חדש
            </button>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '1rem', borderBottom: '1px solid var(--text-muted)', marginBottom: '2rem', marginTop: '1rem', flexWrap: 'wrap' }}>
        <button 
          style={{ padding: '0.5rem 1rem', background: 'none', border: 'none', borderBottom: activeTab === 'overview' ? '2px solid var(--primary)' : '2px solid transparent', color: activeTab === 'overview' ? 'var(--primary)' : 'var(--text-muted)', fontWeight: activeTab === 'overview' ? 600 : 400, cursor: 'pointer', fontSize: '1rem' }}
          onClick={() => setActiveTab('overview')}
        >
          {customTitles?.vehiclesTabTitle || '📊 תמונת מצב רכבי הסוללה'}
        </button>
        <button 
          style={{ padding: '0.5rem 1rem', background: 'none', border: 'none', borderBottom: activeTab === 'schedule' ? '2px solid var(--primary)' : '2px solid transparent', color: activeTab === 'schedule' ? 'var(--primary)' : 'var(--text-muted)', fontWeight: activeTab === 'schedule' ? 600 : 400, cursor: 'pointer', fontSize: '1rem' }}
          onClick={() => setActiveTab('schedule')}
        >
          {customTitles?.scheduleTabTitle || '📅 סידור עבודה ואילוצים'}
        </button>
        <button 
          style={{ padding: '0.5rem 1rem', background: 'none', border: 'none', borderBottom: activeTab === 'drivers' ? '2px solid var(--primary)' : '2px solid transparent', color: activeTab === 'drivers' ? 'var(--primary)' : 'var(--text-muted)', fontWeight: activeTab === 'drivers' ? 600 : 400, cursor: 'pointer', fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}
          onClick={() => setActiveTab('drivers')}
        >
          <Users size={18} /> {customTitles?.driversTabTitle || 'ניהול נהגים והסמכות'}
        </button>
        <button 
          style={{ padding: '0.5rem 1rem', background: 'none', border: 'none', borderBottom: activeTab === 'settings' ? '2px solid var(--primary)' : '2px solid transparent', color: activeTab === 'settings' ? 'var(--primary)' : 'var(--text-muted)', fontWeight: activeTab === 'settings' ? 600 : 400, cursor: 'pointer', fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}
          onClick={() => setActiveTab('settings')}
        >
          <Settings size={18} /> {customTitles?.categoriesTabTitle || 'ניהול קטגוריות ורשימות'}
        </button>
      </div>

      {activeTab === 'schedule' && <ManagerSchedule />}
      {activeTab === 'drivers' && <ManagerDrivers />}
      
      {activeTab === 'settings' && (
        <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <div style={{ backgroundColor: 'var(--primary-light)', padding: '1rem', borderRadius: 'var(--radius-md)', borderRight: '4px solid var(--primary)' }}>
            <h3 style={{ margin: 0, color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <List size={20} /> מרכז ניהול קטגוריות ורשימות נפתחות (מפקד)
            </h3>
            <p style={{ margin: '0.5rem 0 0 0', color: 'var(--text-main)', fontSize: '0.875rem' }}>
              מכאן תוכל לשלוט בכל הרשימות הנפתחות במערכת (סוגי רכבים, משימות, אילוצים ויעדים). השינויים מתעדכנים מיידית בכל מסכי המערכת!
            </p>
          </div>

          <div className="grid grid-cols-2" style={{ gap: '1.5rem' }}>
            
            {/* 1. Vehicle Models & Types */}
            <div className="card">
              <h3 style={{ marginBottom: '1rem', color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Car size={20} /> 1. סוגי רכבים ודגמים בסוללה
              </h3>
              <form onSubmit={handleAddVehicleType} className="flex gap-2" style={{ marginBottom: '1rem' }}>
                <input 
                  type="text" 
                  className="input-field" 
                  style={{ flex: 1 }} 
                  placeholder="סוג/דגם רכב חדש..." 
                  value={newVehicleType}
                  onChange={(e) => setNewVehicleType(e.target.value)}
                />
                <button type="submit" className="btn btn-primary" disabled={!newVehicleType.trim()}>
                  <Plus size={16} /> הוסף
                </button>
              </form>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', maxHeight: '180px', overflowY: 'auto' }}>
                {vehicleTypes.map((type) => (
                  <span key={type} className="badge badge-neutral" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', padding: '0.4rem 0.6rem' }}>
                    {type}
                    <X size={14} style={{ cursor: 'pointer', color: 'var(--danger)' }} onClick={() => handleDeleteVehicleType(type)} title="מחק סוג רכב" />
                  </span>
                ))}
              </div>
            </div>

            {/* 2. Schedule Task Types */}
            <div className="card">
              <h3 style={{ marginBottom: '1rem', color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <List size={20} /> 2. סוגי משימות בסידור העבודה
              </h3>
              <form onSubmit={handleAddTaskType} className="flex gap-2" style={{ marginBottom: '1rem' }}>
                <input 
                  type="text" 
                  className="input-field" 
                  style={{ flex: 1 }} 
                  placeholder="סוג משימה חדש..." 
                  value={newTaskTypeInput}
                  onChange={(e) => setNewTaskTypeInput(e.target.value)}
                />
                <button type="submit" className="btn btn-primary" disabled={!newTaskTypeInput.trim()}>
                  <Plus size={16} /> הוסף
                </button>
              </form>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', maxHeight: '180px', overflowY: 'auto' }}>
                {taskTypesList.map((type) => (
                  <span key={type} className="badge badge-neutral" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', padding: '0.4rem 0.6rem' }}>
                    {type}
                    {type !== 'אחר' && <X size={14} style={{ cursor: 'pointer', color: 'var(--danger)' }} onClick={() => handleDeleteTaskType(type)} title="מחק סוג משימה" />}
                  </span>
                ))}
              </div>
            </div>

            {/* 3. Driver Constraints (No Miluim!) */}
            <div className="card">
              <h3 style={{ marginBottom: '1rem', color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <ShieldAlert size={20} /> 3. סוגי אילוצי נהגים (ללא מילואים)
              </h3>
              <form onSubmit={handleAddConstraintType} className="flex gap-2" style={{ marginBottom: '1rem' }}>
                <input 
                  type="text" 
                  className="input-field" 
                  style={{ flex: 1 }} 
                  placeholder="סוג אילוץ חדש..." 
                  value={newConstraintTypeInput}
                  onChange={(e) => setNewConstraintTypeInput(e.target.value)}
                />
                <button type="submit" className="btn btn-primary" disabled={!newConstraintTypeInput.trim()}>
                  <Plus size={16} /> הוסף
                </button>
              </form>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', maxHeight: '180px', overflowY: 'auto' }}>
                {constraintTypesList.map((type) => (
                  <span key={type} className="badge badge-neutral" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', padding: '0.4rem 0.6rem' }}>
                    {type}
                    {type !== 'אחר' && <X size={14} style={{ cursor: 'pointer', color: 'var(--danger)' }} onClick={() => handleDeleteConstraintType(type)} title="מחק סוג אילוץ" />}
                  </span>
                ))}
              </div>
            </div>

            {/* 4. Common Destinations */}
            <div className="card">
              <h3 style={{ marginBottom: '1rem', color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <MapPin size={20} /> 4. יעדים ומיקומים נפוצים
              </h3>
              <form onSubmit={handleAddDestination} className="flex gap-2" style={{ marginBottom: '1rem' }}>
                <input 
                  type="text" 
                  className="input-field" 
                  style={{ flex: 1 }} 
                  placeholder="יעד/מיקום חדש..." 
                  value={newDestinationInput}
                  onChange={(e) => setNewDestinationInput(e.target.value)}
                />
                <button type="submit" className="btn btn-primary" disabled={!newDestinationInput.trim()}>
                  <Plus size={16} /> הוסף
                </button>
              </form>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', maxHeight: '180px', overflowY: 'auto' }}>
                {destinationsList.map((dest) => (
                  <span key={dest} className="badge badge-neutral" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', padding: '0.4rem 0.6rem' }}>
                    {dest}
                    {dest !== 'אחר' && <X size={14} style={{ cursor: 'pointer', color: 'var(--danger)' }} onClick={() => handleDeleteDestination(dest)} title="מחק יעד" />}
                  </span>
                ))}
              </div>
            </div>

          </div>
        </div>
      )}

      {activeTab === 'overview' && (
        <>
          {/* Stats Cards */}
          <div className="grid grid-cols-3" style={{ marginBottom: '2rem' }}>
            <div className="card">
              <div className="flex items-center gap-4">
                <div style={{ padding: '1rem', backgroundColor: 'var(--primary-light)', borderRadius: 'var(--radius-full)', color: 'var(--primary)' }}>
                  <Car size={24} />
                </div>
                <div>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>סה"כ ציוד ורכבים בצי</p>
                  <h3>{computedVehicles.length}</h3>
                  <p style={{ color: 'var(--success)', fontSize: '0.875rem', fontWeight: 600, marginTop: '0.25rem' }}>
                    {usableVehiclesCount}/{computedVehicles.length} שמישים {approachingCount > 0 ? `(מתוכם ${approachingCount} מתקרבים לטיפול)` : ''}
                  </p>
                </div>
              </div>
            </div>
            
            <div className="card">
              <div className="flex items-center gap-4">
                <div style={{ padding: '1rem', backgroundColor: 'rgba(245, 158, 11, 0.1)', borderRadius: 'var(--radius-full)', color: 'var(--warning)' }}>
                  <AlertCircle size={24} />
                </div>
                <div>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>התראות פעילות</p>
                  <h3>{alerts.length}</h3>
                </div>
              </div>
            </div>
            
            <div className="card">
              <div className="flex items-center gap-4">
                <div style={{ padding: '1rem', backgroundColor: 'rgba(16, 185, 129, 0.1)', borderRadius: 'var(--radius-full)', color: 'var(--success)' }}>
                  <CheckCircle size={24} />
                </div>
                <div>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>בקשות ממתינות לאישור</p>
                  <h3>{requests.filter(r => r.status === 'ממתין לאישור').length + pendingCertRequests.length}</h3>
                </div>
              </div>
            </div>
          </div>

          {/* Pending Driver Certifications Approval Section */}
          {pendingCertRequests.length > 0 && (
            <div className="card animate-fade-in" style={{ marginBottom: '2rem', borderRight: '4px solid var(--primary)', backgroundColor: 'var(--primary-light)' }}>
              <h3 style={{ margin: '0 0 1rem 0', color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Award size={20} /> בקשות הסמכת רכב ממתינות לאישור מנהל ({pendingCertRequests.length})
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem' }}>
                {pendingCertRequests.map(req => (
                  <div key={req.id} style={{ padding: '0.75rem 1rem', backgroundColor: 'var(--card)', borderRadius: 'var(--radius-md)', border: '1px solid var(--text-muted)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontWeight: 600, color: 'var(--text-main)' }}>{req.driverName}</div>
                      <div style={{ fontSize: '0.875rem', color: 'var(--primary)', marginTop: '0.2rem' }}>
                        הסמכה מבוקשת: <strong>{req.vehicle_type}</strong>
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                        מקור: {req.source} | תאריך: {req.requested_date}
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '0.4rem' }}>
                      <button 
                        className="btn btn-primary" 
                        style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem' }} 
                        onClick={() => handleApproveCertRequest(req)}
                      >
                        ✓ אשר
                      </button>
                      <button 
                        className="btn btn-outline" 
                        style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem', color: 'var(--danger)', borderColor: 'var(--danger)' }} 
                        onClick={() => handleRejectCertRequest(req.id)}
                      >
                        ❌ דחה
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-2">
            {/* Alerts List */}
            <div className="card">
              <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <AlertCircle size={20} color="var(--warning)" />
                {customTitles?.alertsBoardTitle || 'לוח התראות ודגשים'}
                {isDeveloper && (
                  <button 
                    onClick={() => {
                      const nt = prompt('ערוך כותרת לוח התראות:', customTitles?.alertsBoardTitle);
                      if (nt !== null) updateTitle('alertsBoardTitle', nt);
                    }} 
                    style={{ background: 'none', border: 'none', cursor: 'pointer', opacity: 0.6 }}
                  >
                    ✏️
                  </button>
                )}
              </h3>
              {alerts.length === 0 ? (
                <p style={{ color: 'var(--text-muted)' }}>אין התראות כרגע.</p>
              ) : (
                <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
                  <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    {alerts.map(a => {
                      const isRead = readAlertIds.includes(a.id);
                      return (
                        <li 
                          key={a.id} 
                          style={{ 
                            padding: '0.75rem', 
                            backgroundColor: isRead ? 'rgba(156, 163, 175, 0.12)' : (a.type === 'danger' ? 'rgba(239, 68, 68, 0.1)' : 'var(--surface)'), 
                            border: isRead ? '1px solid #9ca3af' : `1px solid var(--${a.type})`, 
                            borderRadius: 'var(--radius-md)', 
                            display: 'flex', 
                            gap: '0.5rem', 
                            alignItems: 'center', 
                            justify: 'space-between',
                            opacity: isRead ? 0.7 : 1,
                            transition: 'all 0.2s ease'
                          }}
                        >
                          <div className="flex gap-2 items-center" style={{ flex: 1 }}>
                            <AlertCircle size={16} color={isRead ? '#9ca3af' : `var(--${a.type})`} style={{ flexShrink: 0 }} />
                            <span style={{ 
                              color: isRead ? 'var(--text-muted)' : (a.type === 'danger' ? 'var(--danger)' : 'var(--text-main)'), 
                              lineHeight: '1.4',
                              textDecoration: isRead ? 'line-through' : 'none'
                            }}>
                              {a.text}
                            </span>
                          </div>

                          <div className="flex gap-2 items-center" style={{ flexShrink: 0, flexWrap: 'wrap' }}>
                            {!isRead && (
                              <button 
                                className="btn btn-outline" 
                                style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem', color: 'var(--primary)', borderColor: 'var(--primary)' }}
                                onClick={() => handleOpenMaintenanceTaskFromAlert(a)}
                                title="צור משימת טיפול לרכב"
                              >
                                <Wrench size={12} /> קבע טיפול
                              </button>
                            )}

                            {a.phone && !isRead && (
                              <a href={`tel:${a.phone}`} className="btn btn-primary" style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem' }}>
                                <PhoneCall size={12} /> מוסך
                              </a>
                            )}
                            <button 
                              className="btn btn-outline" 
                              style={{ 
                                padding: '0.25rem 0.5rem', 
                                fontSize: '0.75rem',
                                color: isRead ? 'var(--success)' : 'var(--text-muted)',
                                borderColor: isRead ? 'var(--success)' : 'var(--text-muted)'
                              }}
                              onClick={() => toggleReadAlert(a.id)}
                            >
                              {isRead ? '✓ נקרא' : 'סמן כנקרא'}
                            </button>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
            </div>

            {/* Vehicles Table */}
            <div className="card">
              <div className="flex justify-between items-center" style={{ marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Car size={20} color="var(--primary)" />
                  תמונת מצב רכבים
                </h3>
                
                {(tableFilters.plate_number || tableFilters.type || tableFilters.current_mileage || tableFilters.dynamicStatus) && (
                  <button 
                    className="btn btn-outline" 
                    style={{ padding: '0.2rem 0.6rem', fontSize: '0.75rem', color: 'var(--danger)', borderColor: 'var(--danger)' }}
                    onClick={() => setTableFilters({ plate_number: '', type: '', current_mileage: '', dynamicStatus: '' })}
                  >
                    <X size={12} /> איפוס מסננים
                  </button>
                )}
              </div>

              {isVehicleListEditMode && (
                <div className="animate-fade-in" style={{ backgroundColor: 'rgba(217, 119, 6, 0.12)', border: '1px solid var(--warning)', color: 'var(--warning)', padding: '0.75rem 1rem', borderRadius: 'var(--radius-md)', marginBottom: '1rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Edit2 size={18} /> מצב עריכה פעיל — לחץ על שורת רכב בטבלה כדי לערוך את פרטיו
                </div>
              )}

              <div style={{ overflowX: 'auto', maxHeight: '450px' }}>
                <table style={{ width: '100%', textAlign: 'right', borderCollapse: 'collapse' }}>
                  <thead style={{ position: 'sticky', top: 0, backgroundColor: 'var(--card)', zIndex: 10 }}>
                    {/* Sortable Header */}
                    <tr style={{ borderBottom: '1px solid var(--text-muted)', color: 'var(--primary)', backgroundColor: 'var(--primary-light)' }}>
                      <th 
                        style={{ padding: '0.6rem 0.5rem', cursor: 'pointer', userSelect: 'none' }}
                        onClick={() => handleSort('plate_number')}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                          מספר / זיהוי
                          {sortConfig.key === 'plate_number' ? (sortConfig.direction === 'asc' ? <ArrowUp size={14} /> : <ArrowDown size={14} />) : <ArrowUpDown size={14} style={{ opacity: 0.4 }} />}
                        </div>
                      </th>
                      <th 
                        style={{ padding: '0.6rem 0.5rem', cursor: 'pointer', userSelect: 'none' }}
                        onClick={() => handleSort('type')}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                          סוג
                          {sortConfig.key === 'type' ? (sortConfig.direction === 'asc' ? <ArrowUp size={14} /> : <ArrowDown size={14} />) : <ArrowUpDown size={14} style={{ opacity: 0.4 }} />}
                        </div>
                      </th>
                      <th 
                        style={{ padding: '0.6rem 0.5rem', cursor: 'pointer', userSelect: 'none' }}
                        onClick={() => handleSort('current_mileage')}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                          מד נוכחי
                          {sortConfig.key === 'current_mileage' ? (sortConfig.direction === 'asc' ? <ArrowUp size={14} /> : <ArrowDown size={14} />) : <ArrowUpDown size={14} style={{ opacity: 0.4 }} />}
                        </div>
                      </th>
                      <th 
                        style={{ padding: '0.6rem 0.5rem', cursor: 'pointer', userSelect: 'none' }}
                        onClick={() => handleSort('dynamicStatus')}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                          סטטוס שמישות
                          {sortConfig.key === 'dynamicStatus' ? (sortConfig.direction === 'asc' ? <ArrowUp size={14} /> : <ArrowDown size={14} />) : <ArrowUpDown size={14} style={{ opacity: 0.4 }} />}
                        </div>
                      </th>
                    </tr>

                    {/* Column Filters Row */}
                    <tr style={{ borderBottom: '2px solid var(--primary-light)', backgroundColor: 'var(--surface)' }}>
                      <th style={{ padding: '0.3rem 0.5rem' }}>
                        <input 
                          type="text" 
                          className="input-field" 
                          style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }} 
                          placeholder="סינון לפי רישוי..." 
                          value={tableFilters.plate_number}
                          onChange={e => setTableFilters({...tableFilters, plate_number: e.target.value})}
                        />
                      </th>
                      <th style={{ padding: '0.3rem 0.5rem' }}>
                        <select 
                          className="input-field" 
                          style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }} 
                          value={tableFilters.type}
                          onChange={e => setTableFilters({...tableFilters, type: e.target.value})}
                        >
                          <option value="">כל הסוגים</option>
                          <option value="מלגזה">מלגזה</option>
                          {vehicleTypes.map(vt => (
                            <option key={vt} value={vt}>{vt}</option>
                          ))}
                        </select>
                      </th>
                      <th style={{ padding: '0.3rem 0.5rem' }}>
                        <input 
                          type="number" 
                          className="input-field" 
                          style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }} 
                          placeholder="מד מ-..." 
                          value={tableFilters.current_mileage}
                          onChange={e => setTableFilters({...tableFilters, current_mileage: e.target.value})}
                        />
                      </th>
                      <th style={{ padding: '0.3rem 0.5rem' }}>
                        <select 
                          className="input-field" 
                          style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }} 
                          value={tableFilters.dynamicStatus}
                          onChange={e => setTableFilters({...tableFilters, dynamicStatus: e.target.value})}
                        >
                          <option value="">כל הסטטוסים</option>
                          <option value="שמיש">כל השמישים</option>
                          <option value="פעיל">פעיל ושמיש בלבד</option>
                          <option value="מתקרב">מתקרב לטיפול</option>
                          <option value="outdated">🟠 לא עודכן ק"מ מעל שבוע</option>
                          <option value="מושבת">מושבת במוסך</option>
                        </select>
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredAndSortedVehicles.map(v => (
                      <tr 
                        key={v.id} 
                        onClick={() => isVehicleListEditMode && openEditVehicleModal(v)}
                        style={{ 
                          borderBottom: '1px solid var(--primary-light)', 
                          backgroundColor: isVehicleListEditMode ? 'rgba(217, 119, 6, 0.08)' : (v.isMileageOutdated ? 'rgba(245, 158, 11, 0.08)' : 'transparent'),
                          cursor: isVehicleListEditMode ? 'pointer' : 'default',
                          transition: 'all 0.15s ease'
                        }}
                        className={isVehicleListEditMode ? 'hover:bg-amber-500/20' : ''}
                        title={isVehicleListEditMode ? `לחץ כדי לערוך את הרכב ${v.plate_number}` : ''}
                      >
                        <td style={{ padding: '0.75rem 0.5rem', fontWeight: 600 }}>
                          {v.plate_number}
                          {isVehicleListEditMode && (
                            <span style={{ marginRight: '0.5rem', color: 'var(--primary)', fontSize: '0.75rem', fontWeight: 600 }}>
                              ✏️ לחץ לעריכה
                            </span>
                          )}
                        </td>
                        <td style={{ padding: '0.75rem 0.5rem' }}>{v.type}</td>
                        <td style={{ padding: '0.75rem 0.5rem' }}>
                          <div>{v.current_mileage ? v.current_mileage.toLocaleString() : '0'} {v.type.includes('מלגזה') ? 'שעות' : 'ק"מ'}</div>
                          {v.isMileageOutdated && (
                            <span className="badge badge-warning" style={{ backgroundColor: 'rgba(245, 158, 11, 0.15)', color: '#d97706', border: '1px solid #f59e0b', fontSize: '0.7rem', display: 'inline-flex', alignItems: 'center', gap: '0.2rem', marginTop: '0.2rem' }}>
                              🟠 לא עודכן {v.daysSinceMileageUpdate} ימים
                            </span>
                          )}
                        </td>
                        <td style={{ padding: '0.75rem 0.5rem' }}>
                          <span className={`badge ${v.is_disabled ? 'badge-danger' : v.dynamicStatus.includes('מתקרב') ? 'badge-warning' : 'badge-success'}`}>
                            {v.dynamicStatus}
                          </span>
                        </td>
                      </tr>
                    ))}
                    {filteredAndSortedVehicles.length === 0 && (
                      <tr>
                        <td colSpan="5" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                          לא נמצאו רכבים התואמים את המסננים שנבחרו
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Add/Edit Vehicle Modal */}
      {isVehicleModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="flex justify-between items-center" style={{ marginBottom: '1.5rem' }}>
              <h2 style={{ color: 'var(--primary)', margin: 0 }}>{isEditMode ? 'עריכת רכב/ציוד' : 'הוספת רכב חדש'}</h2>
              <button onClick={closeVehicleModal} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                <X size={24} />
              </button>
            </div>
            
            <form onSubmit={handleSaveVehicle}>
              <div className="input-group">
                <label className="input-label">מספר רישוי / מזהה</label>
                <input required type="text" className="input-field" value={newVehicle.plate_number} onChange={e => setNewVehicle({...newVehicle, plate_number: e.target.value})} placeholder="לדוגמה: 123-45-678" />
              </div>
              <div className="input-group">
                <label className="input-label">סוג כלי / דגם</label>
                <select required className="input-field" value={newVehicle.type} onChange={e => setNewVehicle({...newVehicle, type: e.target.value})}>
                  <option value="">בחר סוג רכב...</option>
                  <option value="מלגזה">מלגזה</option>
                  {vehicleTypes.map(vt => (
                    <option key={vt} value={vt}>{vt}</option>
                  ))}
                  <option value="EXTERNAL_CUSTOM">➕ אחר (הזן סוג/דגם מותאם אישית)...</option>
                </select>

                {newVehicle.type === 'EXTERNAL_CUSTOM' && (
                  <input 
                    required 
                    type="text" 
                    className="input-field animate-fade-in" 
                    style={{ marginTop: '0.5rem' }} 
                    placeholder="הזן סוג רכב מותאם אישית (לדוג' רמסע, D9, אמבולנס...)" 
                    value={customVehicleTypeInput} 
                    onChange={e => setCustomVehicleTypeInput(e.target.value)} 
                  />
                )}
              </div>
              
              <div className="grid-cols-2">
                <div className="input-group">
                  <label className="input-label">תאריך טסט</label>
                  <input type="date" className="input-field" value={newVehicle.test_date} onChange={e => setNewVehicle({...newVehicle, test_date: e.target.value})} />
                </div>
                <div className="input-group">
                  <label className="input-label">טיפול חודשי הבא (תאריך)</label>
                  <input type="date" className="input-field" value={newVehicle.monthly_maintenance_date} onChange={e => setNewVehicle({...newVehicle, monthly_maintenance_date: e.target.value})} />
                </div>
              </div>

              <div className="grid-cols-2">
                <div className="input-group">
                  <label className="input-label">טיפול תקופתי (תאריך)</label>
                  <input type="date" className="input-field" value={newVehicle.periodic_maintenance_date} onChange={e => setNewVehicle({...newVehicle, periodic_maintenance_date: e.target.value})} />
                </div>
                <div className="input-group">
                  <label className="input-label">טיפול תקופתי ({isForklift ? 'שעות מנוע' : 'ק"מ'})</label>
                  <input type="number" className="input-field" value={newVehicle.periodic_maintenance_mileage} onChange={e => setNewVehicle({...newVehicle, periodic_maintenance_mileage: e.target.value})} placeholder={isForklift ? "לדוגמה: 2000" : "לדוגמה: 60000"} />
                </div>
              </div>

              <div className="input-group">
                <label className="input-label">מד נוכחי ({isForklift ? 'שעות מנוע' : 'קילומטראז\''})</label>
                <input required type="number" className="input-field" value={newVehicle.current_mileage} onChange={e => setNewVehicle({...newVehicle, current_mileage: e.target.value})} placeholder={isForklift ? "1500" : "58000"} />
              </div>

              <div style={{ padding: '1rem', border: '1px solid var(--text-muted)', borderRadius: 'var(--radius-md)', marginTop: '1.5rem' }}>
                <div className="input-group" style={{ flexDirection: 'row', alignItems: 'center', gap: '0.5rem', marginBottom: newVehicle.is_disabled ? '1rem' : 0 }}>
                  <input 
                    type="checkbox" 
                    id="is_disabled"
                    checked={newVehicle.is_disabled} 
                    onChange={e => setNewVehicle({...newVehicle, is_disabled: e.target.checked})} 
                    style={{ width: '1.25rem', height: '1.25rem' }}
                  />
                  <label htmlFor="is_disabled" className="input-label" style={{ margin: 0, cursor: 'pointer', color: newVehicle.is_disabled ? 'var(--danger)' : 'var(--text-main)' }}>
                    סמן רכב זה כמושבת / במוסך
                  </label>
                </div>
                
                {newVehicle.is_disabled && (
                  <div className="animate-fade-in">
                    <div className="grid-cols-2">
                      <div className="input-group">
                        <label className="input-label">סיבת השבתה</label>
                        <input type="text" className="input-field" value={newVehicle.disabled_reason} onChange={e => setNewVehicle({...newVehicle, disabled_reason: e.target.value})} placeholder="לדוגמה: במוסך לתיקון מנוע" />
                      </div>
                      <div className="input-group">
                        <label className="input-label">תאריך תחילת השבתה</label>
                        <input type="date" className="input-field" value={newVehicle.disabled_start_date} onChange={e => setNewVehicle({...newVehicle, disabled_start_date: e.target.value})} />
                      </div>
                    </div>
                    <div className="grid-cols-2">
                      <div className="input-group">
                        <label className="input-label">צפי חזרה לפעילות</label>
                        <input type="date" className="input-field" value={newVehicle.disabled_return_date} onChange={e => setNewVehicle({...newVehicle, disabled_return_date: e.target.value})} />
                      </div>
                      <div className="input-group">
                        <label className="input-label">טלפון מוסך / איש קשר</label>
                        <input type="tel" className="input-field" value={newVehicle.garage_phone} onChange={e => setNewVehicle({...newVehicle, garage_phone: e.target.value})} placeholder="050-0000000" />
                      </div>
                    </div>
                  </div>
                )}
              </div>
              
              <div className="flex justify-end gap-2" style={{ marginTop: '2rem' }}>
                <button type="button" className="btn btn-outline" onClick={closeVehicleModal}>ביטול</button>
                <button type="submit" className="btn btn-primary">{isEditMode ? 'שמור שינויים' : 'שמור רכב'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Maintenance Task Creation Modal (Opened from Alerts) */}
      {isMaintenanceTaskModalOpen && (
        <div className="modal-overlay" style={{ zIndex: 70 }}>
          <div className="modal-content" style={{ maxWidth: '650px' }}>
            <div className="flex justify-between items-center" style={{ marginBottom: '1.5rem' }}>
              <h2 style={{ color: 'var(--warning)', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Wrench size={24} /> יצירת משימת טיפול / מוסך לרכב
              </h2>
              <button onClick={() => setIsMaintenanceTaskModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleSaveMaintenanceTask}>
              <div className="input-group" style={{ backgroundColor: 'rgba(245, 158, 11, 0.08)', padding: '0.75rem', borderRadius: 'var(--radius-md)', borderRight: '4px solid var(--warning)' }}>
                <label className="input-label" style={{ color: 'var(--warning)', fontWeight: 600 }}>רכב מיועד לטיפול</label>
                <input 
                  required 
                  type="text" 
                  className="input-field" 
                  value={maintenanceTaskData.plate_number} 
                  onChange={e => setMaintenanceTaskData({...maintenanceTaskData, plate_number: e.target.value})} 
                  placeholder="מספר רישוי"
                />
              </div>

              <div className="grid-cols-2">
                <div className="input-group">
                  <label className="input-label" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    <Wrench size={14} /> שם המוסך / ספק הטיפול
                  </label>
                  <input 
                    required 
                    type="text" 
                    className="input-field" 
                    value={maintenanceTaskData.garage_name} 
                    onChange={e => setMaintenanceTaskData({...maintenanceTaskData, garage_name: e.target.value})} 
                    placeholder="לדוג' מוסך מורשה אופל" 
                  />
                </div>
                <div className="input-group">
                  <label className="input-label" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    <Phone size={14} /> טלפון המוסך
                  </label>
                  <input 
                    type="tel" 
                    className="input-field" 
                    value={maintenanceTaskData.garage_phone} 
                    onChange={e => setMaintenanceTaskData({...maintenanceTaskData, garage_phone: e.target.value})} 
                    placeholder="050-0000000" 
                  />
                </div>
              </div>

              <div className="input-group">
                <label className="input-label" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  <MapPin size={14} /> כתובת המוסך / מיקום
                </label>
                <input 
                  type="text" 
                  className="input-field" 
                  value={maintenanceTaskData.garage_address} 
                  onChange={e => setMaintenanceTaskData({...maintenanceTaskData, garage_address: e.target.value})} 
                  placeholder="לדוגמה: רחוב החרש 12, אזה ת חולון" 
                />
              </div>

              <div className="grid-cols-2">
                <div className="input-group">
                  <label className="input-label">תאריך מיועד לטיפול</label>
                  <input 
                    required 
                    type="date" 
                    className="input-field" 
                    value={maintenanceTaskData.date} 
                    onChange={e => setMaintenanceTaskData({...maintenanceTaskData, date: e.target.value})} 
                  />
                </div>
                <div className="input-group">
                  <label className="input-label">שעת הגעה</label>
                  <input 
                    required 
                    type="time" 
                    className="input-field" 
                    value={maintenanceTaskData.time} 
                    onChange={e => setMaintenanceTaskData({...maintenanceTaskData, time: e.target.value})} 
                  />
                </div>
              </div>

              {/* Upload Receipt / Document Image */}
              <div className="input-group" style={{ border: '1px dashed var(--text-muted)', padding: '1rem', borderRadius: 'var(--radius-md)', marginTop: '1rem', backgroundColor: 'var(--background)' }}>
                <label className="input-label" style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: 'var(--primary)', fontWeight: 600 }}>
                  <Upload size={16} /> העלאת תמונת אישור טיפול / אסמכתא / קבלה
                </label>
                <input 
                  type="file" 
                  accept="image/*,.pdf" 
                  className="input-field" 
                  onChange={handleReceiptImageUpload}
                  style={{ border: 'none', padding: '0.25rem 0' }}
                />
                
                {maintenanceTaskData.imagePreview && (
                  <div style={{ marginTop: '0.75rem', textAlign: 'center' }}>
                    <p style={{ fontSize: '0.75rem', color: 'var(--success)', fontWeight: 600, margin: '0 0 0.5rem 0' }}>
                      ✓ אסמכתא הועלתה בהצלחה
                    </p>
                    <img 
                      src={maintenanceTaskData.imagePreview} 
                      alt="אישור טיפול" 
                      style={{ maxHeight: '120px', borderRadius: 'var(--radius-md)', border: '1px solid var(--text-muted)' }} 
                    />
                  </div>
                )}
              </div>

              <div className="input-group">
                <label className="input-label">פירוט והערות נוספות</label>
                <textarea 
                  className="input-field" 
                  rows="2" 
                  value={maintenanceTaskData.notes} 
                  onChange={e => setMaintenanceTaskData({...maintenanceTaskData, notes: e.target.value})} 
                  placeholder="פירוט הרכיבים להחלפה / בדיקות שבוצעו..." 
                />
              </div>

              <div className="flex justify-end gap-2" style={{ marginTop: '1.5rem' }}>
                <button type="button" className="btn btn-outline" onClick={() => setIsMaintenanceTaskModalOpen(false)}>ביטול</button>
                <button type="submit" className="btn btn-primary" style={{ backgroundColor: 'var(--warning)', borderColor: 'var(--warning)' }}>
                  <FileCheck size={18} /> שמור משימת טיפול
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* VEHICLE MAINTENANCE & INSPECTION PDF REPORT DASHBOARD MODAL */}
      <VehicleMaintenancePdfReportModal 
        isOpen={isPdfReportModalOpen} 
        onClose={() => setIsPdfReportModalOpen(false)} 
        vehicles={vehicles} 
        activeEnvironment={activeEnvironment} 
      />

    </div>
  );
}
