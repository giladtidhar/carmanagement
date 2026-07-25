import React, { useState, useMemo, useEffect } from 'react';
import { mockVehicles, mockDrivers, mockRequests, mockTemplates, mockVehicleTypes, mockConstraints, mockTaskTypes, mockConstraintTypes, mockPendingCertRequests } from '../lib/mockData';
import { saveStoredRequests, saveStoredConstraints } from '../lib/storage';
import { getDatesInRange, doTimesOverlap } from '../lib/timeUtils';
import { requestNotificationPermission, sendNotification } from '../lib/notifications';
import { useAuth } from '../context/AuthContext';
import { Calendar as CalendarIcon, User, Car, Plus, FileText, Repeat, X, Trash2, Edit2, AlertTriangle, ShieldAlert, Grid, List, Clock, ShieldCheck, Award, Send, Users, Layers, Scissors, ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';
import AnalogTimePicker from './AnalogTimePicker';

export default function ManagerSchedule() {
  const { customTitles, updateTitle, currentUser } = useAuth();
  const isDeveloper = currentUser?.role === 'developer';
  const [viewMode, setViewMode] = useState('matrix'); // 'list' | 'matrix'
  const [matrixGroupMode, setMatrixGroupMode] = useState('drivers'); // 'drivers' | 'tasks'
  const [driversList, setDriversList] = useState(mockDrivers);
  const [requestsList, setRequestsList] = useState(mockRequests);

  useEffect(() => {
    saveStoredRequests(requestsList);
  }, [requestsList]);

  // Quick Split Existing Task Modal State
  const [isSplitModalOpen, setIsSplitModalOpen] = useState(false);
  const [taskToSplit, setTaskToSplit] = useState(null);
  const [splitModalData, setSplitModalData] = useState({
    splitTime: '12:00',
    driverUidB: '',
    vehicleIdB: '',
    customDriverNameB: '',
    customVehiclePlateB: ''
  });

  const handleOpenSplitModal = (task) => {
    setTaskToSplit(task);
    let sTime = '12:00';
    if (task.start_time && task.end_time) {
      const startH = parseInt(task.start_time.split(':')[0] || '8', 10);
      const endH = parseInt(task.end_time.split(':')[0] || '16', 10);
      const midH = Math.floor((startH + endH) / 2);
      sTime = String(midH).padStart(2, '0') + ':00';
    }
    const currentVeh = mockVehicles.find(v => v.plate_number === task.vehiclePlate);
    setSplitModalData({
      splitTime: sTime,
      driverUidB: '',
      vehicleIdB: currentVeh ? currentVeh.id : '',
      customDriverNameB: '',
      customVehiclePlateB: ''
    });
    setIsSplitModalOpen(true);
  };

  const handleConfirmSplitModal = (e) => {
    e.preventDefault();
    if (!taskToSplit) return;

    let driverNameB = '';
    let driverUidB = '';
    if (splitModalData.driverUidB === 'EXTERNAL_DRIVER_CUSTOM') {
      driverUidB = 'ext_' + Math.random().toString(36).substr(2, 7);
      driverNameB = (splitModalData.customDriverNameB || 'נהג משלים') + ' (חיצוני)';
    } else {
      const dObj = driversList.find(d => d.uid === splitModalData.driverUidB);
      if (!dObj) {
        alert('יש לבחור נהג שני לשיבוץ הפיצול');
        return;
      }
      driverUidB = dObj.uid;
      driverNameB = dObj.name;
    }

    let vehiclePlateB = taskToSplit.vehiclePlate;
    let isExternalVehicleB = taskToSplit.isExternalVehicle;
    if (splitModalData.vehicleIdB === 'EXTERNAL_CUSTOM') {
      vehiclePlateB = splitModalData.customVehiclePlateB || 'רכב חיצוני';
      isExternalVehicleB = true;
    } else if (splitModalData.vehicleIdB) {
      const vObj = mockVehicles.find(v => v.id === splitModalData.vehicleIdB);
      if (vObj) {
        vehiclePlateB = vObj.plate_number;
        isExternalVehicleB = false;
      }
    }

    const part1 = {
      ...taskToSplit,
      end_time: splitModalData.splitTime,
      is_all_day: false,
      isSplit: true,
      splitPart: 'חלק 1/2 (נהג ראשון)'
    };

    const part2 = {
      ...taskToSplit,
      id: 's_split_' + Math.random().toString(36).substr(2, 9),
      driverUid: driverUidB,
      driverName: driverNameB,
      vehiclePlate: vehiclePlateB,
      isExternalVehicle: isExternalVehicleB,
      start_time: splitModalData.splitTime,
      is_all_day: false,
      isSplit: true,
      splitPart: 'חלק 2/2 (נהג שני)'
    };

    setScheduleItems(prev => prev.filter(s => s.id !== taskToSplit.id).concat([part1, part2]));
    setIsSplitModalOpen(false);
    setTaskToSplit(null);
    alert(`✂️ המשימה פוצלה בהצלחה בין ${taskToSplit.driverName} לבין ${driverNameB} בשעה ${splitModalData.splitTime}!`);
  };
  
  const [scheduleItems, setScheduleItems] = useState([
    {
      id: 's1',
      date: '2026-07-26', 
      from_date: '2026-07-26',
      to_date: '2026-07-26',
      is_all_day: false,
      start_time: '13:00',
      end_time: '15:00',
      driverUid: 'user123',
      driverName: 'דני נהג',
      vehiclePlate: '123-45-678',
      type: 'נהג פינוי למטווחים',
      isExternalVehicle: false
    },
    {
      id: 's2',
      date: '2026-07-26', 
      from_date: '2026-07-26',
      to_date: '2026-07-28',
      is_all_day: true,
      start_time: '00:00',
      end_time: '23:59',
      driverUid: 'user101',
      driverName: 'משה מזרחי',
      vehiclePlate: '153-930',
      type: 'נהג פינוי (רב-יומי)',
      isExternalVehicle: false
    },
    {
      id: 's3',
      date: '2026-07-27', 
      from_date: '2026-07-26',
      to_date: '2026-07-28',
      is_all_day: true,
      start_time: '00:00',
      end_time: '23:59',
      driverUid: 'user101',
      driverName: 'משה מזרחי',
      vehiclePlate: '153-930',
      type: 'נהג פינוי (רב-יומי)',
      isExternalVehicle: false
    },
    {
      id: 's4',
      date: '2026-07-28', 
      from_date: '2026-07-26',
      to_date: '2026-07-28',
      is_all_day: true,
      start_time: '00:00',
      end_time: '23:59',
      driverUid: 'user101',
      driverName: 'משה מזרחי',
      vehiclePlate: '153-930',
      type: 'נהג פינוי (רב-יומי)',
      isExternalVehicle: false
    },
    {
      id: 'm1_auto',
      date: '2026-07-26', 
      from_date: '2026-07-26',
      to_date: '2026-07-26',
      is_all_day: false,
      start_time: '08:00',
      end_time: '12:00',
      driverUid: 'user456',
      driverName: 'יוסי כהן',
      vehiclePlate: '238-140',
      type: '📋 בחינה חודשית לרכב (בתאריך מדויק)',
      isExternalVehicle: false
    }
  ]);
  
  const [constraints, setConstraints] = useState(mockConstraints);
  const [pendingReqs, setPendingReqs] = useState(mockRequests.filter(r => r.status === 'ממתין לאישור'));
  const [templates, setTemplates] = useState(mockTemplates);
  
  // Centralized Schedule Table Sort & Filter State
  const [schedSortConfig, setSchedSortConfig] = useState({ key: 'date', direction: 'asc' });
  const [schedFilters, setSchedFilters] = useState({
    search: '',
    driver: '',
    vehicle: '',
    taskType: ''
  });

  const handleSchedSort = (key) => {
    setSchedSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  const filteredAndSortedScheduleItems = useMemo(() => {
    return scheduleItems
      .filter(item => {
        if (schedFilters.search) {
          const s = schedFilters.search.toLowerCase();
          const matchDate = item.date && item.date.toLowerCase().includes(s);
          const matchDriver = item.driverName && item.driverName.toLowerCase().includes(s);
          const matchVehicle = item.vehiclePlate && item.vehiclePlate.toLowerCase().includes(s);
          const matchType = item.type && item.type.toLowerCase().includes(s);
          if (!matchDate && !matchDriver && !matchVehicle && !matchType) return false;
        }
        if (schedFilters.driver && !item.driverName.includes(schedFilters.driver)) return false;
        if (schedFilters.vehicle && !item.vehiclePlate.includes(schedFilters.vehicle)) return false;
        if (schedFilters.taskType && item.type !== schedFilters.taskType) return false;
        return true;
      })
      .sort((a, b) => {
        let aVal = a[schedSortConfig.key] || '';
        let bVal = b[schedSortConfig.key] || '';
        if (aVal < bVal) return schedSortConfig.direction === 'asc' ? -1 : 1;
        if (aVal > bVal) return schedSortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      });
  }, [scheduleItems, schedFilters, schedSortConfig]);

  // Assignment Modal & Alert States
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [isConflictAlertOpen, setIsConflictAlertOpen] = useState(false);
  const [alertType, setAlertType] = useState('constraint'); // 'constraint' | 'cert'
  const [alertMessageData, setAlertMessageData] = useState(null);
  const [pendingAssignmentsList, setPendingAssignmentsList] = useState([]);

  // Custom dropdown states for "אחר"
  const [customTaskType, setCustomTaskType] = useState('');
  const [customConstraintType, setCustomConstraintType] = useState('');
  const [isPublished, setIsPublished] = useState(false);

  // Cancel Constraint with Reason Modal State
  const [isCancelConstraintModalOpen, setIsCancelConstraintModalOpen] = useState(false);
  const [constraintToCancel, setConstraintToCancel] = useState(null);
  const [cancelConstraintReason, setCancelConstraintReason] = useState('');

  const handleOpenCancelConstraintModal = (constraintObj) => {
    setConstraintToCancel(constraintObj);
    setCancelConstraintReason('');
    setIsCancelConstraintModalOpen(true);
  };

  const handleConfirmCancelConstraint = async (e) => {
    e.preventDefault();
    if (!constraintToCancel) return;

    const id = constraintToCancel.id;
    setConstraints(constraints.filter(c => c.id !== id));
    const idx = mockConstraints.findIndex(c => c.id === id);
    if (idx > -1) mockConstraints.splice(idx, 1);

    await requestNotificationPermission();
    sendNotification(`🚫 האילוץ שלך ל-${constraintToCancel.date} בוטל ע"י המפקד`, {
      body: `סיבת הביטול: ${cancelConstraintReason || 'צרכים מבצעיים'}`
    });

    alert(`✅ האילוץ של הנהג ${constraintToCancel.driverName} בוטל בהצלחה.\n\nהודעת התראה נשלחה לטלפון של הנהג כולל סיבת הביטול: "${cancelConstraintReason || 'צרכים מבצעיים'}"`);

    setIsCancelConstraintModalOpen(false);
    setConstraintToCancel(null);
    setCancelConstraintReason('');
  };

  const handlePublishSchedule = async () => {
    setIsPublished(true);
    await requestNotificationPermission();
    sendNotification('📋 סידור העבודה השבועי אושר ופורסם!', {
      body: 'תוכנית העבודה השבועית אושרה סופית על ידי המפקד. לחץ לצפייה בשיבוצים שלך.'
    });
    alert('🚀 סידור העבודה אושר סופית והופץ בהצלחה!\n\nהודעות התראה נשלחו לטלפונים של כל הנהגים המשובצים במערכת.');
  };

  // Constraint Creation Modal for Manager
  const [isAddConstraintModalOpen, setIsAddConstraintModalOpen] = useState(false);
  const [newConstraintData, setNewConstraintData] = useState({
    driverUid: '',
    from_date: '',
    to_date: '',
    is_all_day: true,
    start_time: '08:00',
    end_time: '17:00',
    type: 'חופשה',
    reason: ''
  });

  // Days of current week for Matrix View
  const weekDays = [
    { dayName: 'ראשון', date: '2026-07-26' },
    { dayName: 'שני', date: '2026-07-27' },
    { dayName: 'שלישי', date: '2026-07-28' },
    { dayName: 'רביעי', date: '2026-07-29' },
    { dayName: 'חמישי', date: '2026-07-30' },
    { dayName: 'שישי', date: '2026-07-31' },
    { dayName: 'שבת', date: '2026-08-01' }
  ];

  // Templates Modal State
  const [isTemplatesModalOpen, setIsTemplatesModalOpen] = useState(false);
  const [isEditingTemplate, setIsEditingTemplate] = useState(false);
  const [editingTemplateData, setEditingTemplateData] = useState(null);

  // Vehicle Conflict Resolution Modal State
  const [isVehicleConflictModalOpen, setIsVehicleConflictModalOpen] = useState(false);
  const [vehicleConflictData, setVehicleConflictData] = useState(null);

  // Cancel Task with Reason Confirmation Modal State
  const [isCancelTaskModalOpen, setIsCancelTaskModalOpen] = useState(false);
  const [taskToCancel, setTaskToCancel] = useState(null);
  const [cancelTaskReason, setCancelTaskReason] = useState('');

  const handleOpenCancelTaskModal = (task) => {
    setTaskToCancel(task);
    setCancelTaskReason('');
    setIsCancelTaskModalOpen(true);
  };

  const handleConfirmCancelTask = async (e) => {
    e.preventDefault();
    if (!taskToCancel) return;

    const id = taskToCancel.id;
    setScheduleItems(prev => prev.filter(s => s.id !== id));
    setPendingReqs(prev => prev.filter(r => r.id !== id));

    await requestNotificationPermission();
    sendNotification(`🚫 המשימה (${taskToCancel.type}) בוטלה`, {
      body: `נימוק לביטול: ${cancelTaskReason}`
    });

    alert(`✅ המשימה "${taskToCancel.type}" בוטלה בהצלחה.\n\nנימוק לביטול: "${cancelTaskReason}"`);

    setIsCancelTaskModalOpen(false);
    setTaskToCancel(null);
    setCancelTaskReason('');
  };

  const [newAssignment, setNewAssignment] = useState({
    from_date: '',
    to_date: '',
    is_all_day: false,
    start_time: '08:00',
    end_time: '17:00',
    driverUid: '',
    customDriverName: '',
    vehicleId: '',
    customVehiclePlate: '',
    type: 'משימה רגילה',
    originalReqId: '',
    originalVehicleType: '',
    isModified: false,
    modificationReason: '',
    restrictedDateMin: '',
    restrictedDateMax: '',
    isRestrictedToRequestDates: false
  });

  const handleAssignUnassignedRequest = (req) => {
    const minD = req.date;
    const maxD = req.end_date || req.date;
    setNewAssignment({
      from_date: minD,
      to_date: maxD,
      is_all_day: false,
      start_time: req.time || '08:00',
      end_time: req.end_time || '17:00',
      driverUid: '',
      customDriverName: '',
      vehicleId: '',
      customVehiclePlate: '',
      type: `בקשה: ${req.requester_name} - ${req.destination || 'נסיעה'}`,
      originalReqId: req.id,
      originalVehicleType: req.vehicle_type || '',
      isModified: false,
      modificationReason: '',
      restrictedDateMin: minD,
      restrictedDateMax: maxD,
      isRestrictedToRequestDates: true
    });
    setIsAssignModalOpen(true);
  };

  const handleCreateAssignment = (e) => {
    e.preventDefault();

    // Enforce strict date range restriction to requested dates
    if (newAssignment.isRestrictedToRequestDates && newAssignment.restrictedDateMin && newAssignment.restrictedDateMax) {
      if (newAssignment.from_date < newAssignment.restrictedDateMin || newAssignment.to_date > newAssignment.restrictedDateMax) {
        alert(`⛔ שגיאה: משימה זו נדרשה לתאריכים ${newAssignment.restrictedDateMin} עד ${newAssignment.restrictedDateMax} בלבד!\n\nלא ניתן לשבץ בימים מחוץ לטווח הימים המבוקש.`);
        return;
      }
    }

    let driverUid = '';
    let driverName = '';
    let isExternalDriver = false;

    if (newAssignment.driverUid === 'EXTERNAL_DRIVER_CUSTOM') {
      driverUid = 'ext_' + Math.random().toString(36).substr(2, 7);
      driverName = (newAssignment.customDriverName || 'נהג חיצוני') + ' (חיצוני)';
      isExternalDriver = true;
    } else {
      const driver = driversList.find(d => d.uid === newAssignment.driverUid);
      if (!driver) return;
      driverUid = driver.uid;
      driverName = driver.name;
    }

    let vehiclePlate = '';
    let vehicleType = '';
    let isExternalVehicle = false;

    if (newAssignment.vehicleId === 'EXTERNAL_CUSTOM') {
      vehiclePlate = newAssignment.customVehiclePlate || 'רכב חיצוני / מושאל';
      vehicleType = 'חיצוני';
      isExternalVehicle = true;
    } else {
      const vehicle = mockVehicles.find(v => v.id === newAssignment.vehicleId);
      if (!vehicle) return;
      vehiclePlate = vehicle.plate_number;
      vehicleType = vehicle.type;
    }

    const isModified = Boolean(
      newAssignment.isModified ||
      (newAssignment.originalVehicleType && vehicleType && !vehicleType.toLowerCase().includes(newAssignment.originalVehicleType.toLowerCase())) ||
      newAssignment.modificationReason
    );

    // Check certification restriction if registered driver and not external vehicle
    if (!isExternalDriver && !isExternalVehicle && vehicleType) {
      const driverObj = driversList.find(d => d.uid === driverUid);
      if (driverObj) {
        const isCertified = driverObj.certified_vehicles?.some(cv => 
          cv.toLowerCase() === vehicleType.toLowerCase() || 
          vehicleType.toLowerCase().includes(cv.toLowerCase())
        );

        if (!isCertified) {
          setAlertType('cert');
          setAlertMessageData({
            driverName: driverName,
            vehicleType: vehicleType,
            certifiedList: driverObj.certified_vehicles || []
          });
          
          const dates = getDatesInRange(newAssignment.from_date, newAssignment.to_date || newAssignment.from_date);
          const createdItems = dates.map(d => ({
            id: 's' + Math.random().toString(36).substr(2, 9),
            date: d,
            from_date: newAssignment.from_date,
            to_date: newAssignment.to_date || newAssignment.from_date,
            is_all_day: newAssignment.is_all_day,
            start_time: newAssignment.is_all_day ? '00:00' : newAssignment.start_time,
            end_time: newAssignment.is_all_day ? '23:59' : newAssignment.end_time,
            driverUid: driverUid,
            driverName: driverName,
            vehiclePlate: vehiclePlate,
            type: newAssignment.type,
            isExternalVehicle: isExternalVehicle,
            isModified: isModified,
            originalVehicleType: newAssignment.originalVehicleType,
            modificationReason: newAssignment.modificationReason
          }));
          
          setPendingAssignmentsList(createdItems);
          setIsConflictAlertOpen(true);
          return;
        }
      }
    }

    const dates = getDatesInRange(newAssignment.from_date, newAssignment.to_date || newAssignment.from_date);

    const createdItems = dates.map(d => ({
      id: 's' + Math.random().toString(36).substr(2, 9),
      date: d,
      from_date: newAssignment.from_date,
      to_date: newAssignment.to_date || newAssignment.from_date,
      is_all_day: newAssignment.is_all_day,
      start_time: newAssignment.is_all_day ? '00:00' : newAssignment.start_time,
      end_time: newAssignment.is_all_day ? '23:59' : newAssignment.end_time,
      driverUid: driverUid,
      driverName: driverName,
      vehiclePlate: vehiclePlate,
      type: newAssignment.type,
      isExternalVehicle: isExternalVehicle,
      isModified: isModified,
      originalVehicleType: newAssignment.originalVehicleType,
      modificationReason: newAssignment.modificationReason
    }));

    // Check HOURLY Conflict against constraints for ANY date in range!
    if (!isExternalDriver) {
      let foundConflict = null;
      for (const item of createdItems) {
        const conflict = constraints.find(c => {
          if (c.driverUid !== driverUid || c.date !== item.date) return false;
          return doTimesOverlap(
            item.start_time, item.end_time, item.is_all_day,
            c.start_time || '00:00', c.end_time || '23:59', c.is_all_day
          );
        });

        if (conflict) {
          foundConflict = conflict;
          break;
        }
      }
      
      if (foundConflict) {
        setAlertType('constraint');
        setAlertMessageData(foundConflict);
        setPendingAssignmentsList(createdItems);
        setIsConflictAlertOpen(true);
        return;
      }
    }

    // Check VEHICLE HOURLY Conflict against existing scheduleItems for ANY date in range!
    if (vehiclePlate && vehiclePlate !== 'ללא רכב' && vehiclePlate !== 'רכב חיצוני / מושאל') {
      let foundVehicleConflictTask = null;
      for (const item of createdItems) {
        const conflictTask = scheduleItems.find(s => {
          if (s.vehiclePlate !== item.vehiclePlate || s.date !== item.date) return false;
          return doTimesOverlap(
            item.start_time, item.end_time, item.is_all_day,
            s.start_time || '00:00', s.end_time || '23:59', s.is_all_day
          );
        });

        if (conflictTask) {
          foundVehicleConflictTask = conflictTask;
          break;
        }
      }

      if (foundVehicleConflictTask) {
        setVehicleConflictData({
          conflictingTask: foundVehicleConflictTask,
          createdItems: createdItems,
          vehiclePlate: vehiclePlate
        });
        setIsVehicleConflictModalOpen(true);
        return;
      }
    }

    commitAssignments(createdItems);
  };

  // Resolution Handlers for Vehicle Conflicts
  const handlePrioritizeNewTask = () => {
    if (!vehicleConflictData) return;
    const { conflictingTask, createdItems, vehiclePlate } = vehicleConflictData;

    const updatedSchedule = scheduleItems.map(s => {
      if (s.id === conflictingTask.id) {
        return { ...s, vehiclePlate: 'ללא רכב (תועדף למשימה אחרת)' };
      }
      return s;
    });

    setScheduleItems(updatedSchedule);
    commitAssignments(createdItems);
    setIsVehicleConflictModalOpen(false);
    setIsAssignModalOpen(false);
    alert(`⭐ הרכב ${vehiclePlate} שובץ למשימה החדשה והורד מהמשימה הקיימת.`);
  };

  const handlePrioritizeExistingTask = () => {
    if (!vehicleConflictData) return;
    const { createdItems, vehiclePlate } = vehicleConflictData;

    const modifiedItems = createdItems.map(item => ({
      ...item,
      vehiclePlate: 'ללא רכב (תעדוף משימה קיימת)'
    }));

    commitAssignments(modifiedItems);
    setIsVehicleConflictModalOpen(false);
    setIsAssignModalOpen(false);
    alert(`📌 הרכב ${vehiclePlate} נשמר למשימה הקיימת. המשימה החדשה שובצה ללא רכב.`);
  };

  const handleAllowNonConflictingOverlap = () => {
    if (!vehicleConflictData) return;
    const { createdItems, vehiclePlate } = vehicleConflictData;

    commitAssignments(createdItems);
    setIsVehicleConflictModalOpen(false);
    setIsAssignModalOpen(false);
    alert(`🤝 השיבוץ הכפול לרכב ${vehiclePlate} סומן כאי-מתנגש ואושר ע"י המפקד.`);
  };

  const commitAssignments = (itemsList) => {
    setScheduleItems(prev => [...prev, ...itemsList]);

    // Clear resolved unassigned request if assignment originated from it
    if (newAssignment.originalReqId) {
      setPendingReqs(prev => prev.filter(r => r.id !== newAssignment.originalReqId));
    }

    // Automatically create pending certification request for Qualification Drives
    itemsList.forEach(item => {
      if (item.type && item.type.includes('הסמכ')) {
        const vehicleObj = mockVehicles.find(v => v.plate_number === item.vehiclePlate);
        const vehicleType = vehicleObj ? vehicleObj.type : 'רכב מנסיעת הסמכה';
        
        const autoCertReq = {
          id: 'cert_req' + Math.random().toString(36).substr(2, 9),
          driverUid: item.driverUid,
          driverName: item.driverName,
          vehicle_type: vehicleType,
          requested_date: item.date,
          source: 'נסיעת הסמכה אוטומטית',
          status: 'ממתין לאישור מנהל'
        };
        mockPendingCertRequests.push(autoCertReq);
      }
    });

    setIsAssignModalOpen(false);
    setIsConflictAlertOpen(false);
    setPendingAssignmentsList([]);
    setAlertMessageData(null);
    setNewAssignment({ 
      from_date: '', to_date: '', is_all_day: false, start_time: '08:00', end_time: '17:00', 
      driverUid: '', customDriverName: '', vehicleId: '', customVehiclePlate: '', type: 'משימה רגילה',
      originalReqId: '', originalVehicleType: '', isModified: false, modificationReason: '',
      restrictedDateMin: '', restrictedDateMax: '', isRestrictedToRequestDates: false
    });
  };

  const allTaskTypes = useMemo(() => {
    const fromSchedule = scheduleItems.map(s => s.type);
    const combined = Array.from(new Set([...fromSchedule, ...mockTaskTypes])).filter(t => t !== 'אחר');
    return combined;
  }, [scheduleItems]);

  const handleQuickAssignClick = (driverUid, date) => {
    setNewAssignment({
      ...newAssignment,
      driverUid,
      from_date: date,
      to_date: date,
      restrictedDateMin: date,
      restrictedDateMax: date,
      isRestrictedToRequestDates: true
    });
    setIsAssignModalOpen(true);
  };

  const handleQuickTaskAssignClick = (taskType, date) => {
    setNewAssignment({
      ...newAssignment,
      type: taskType,
      from_date: date,
      to_date: date,
      restrictedDateMin: date,
      restrictedDateMax: date,
      isRestrictedToRequestDates: true
    });
    setIsAssignModalOpen(true);
  };

  const handleCreateConstraint = (e) => {
    e.preventDefault();
    const driver = driversList.find(d => d.uid === newConstraintData.driverUid);
    if (!driver) return;

    const dates = getDatesInRange(newConstraintData.from_date, newConstraintData.to_date || newConstraintData.from_date);

    const newItems = dates.map(d => ({
      id: 'c' + Math.random().toString(36).substr(2, 9),
      driverUid: driver.uid,
      driverName: driver.name,
      date: d,
      from_date: newConstraintData.from_date,
      to_date: newConstraintData.to_date || newConstraintData.from_date,
      is_all_day: newConstraintData.is_all_day,
      start_time: newConstraintData.is_all_day ? '00:00' : newConstraintData.start_time,
      end_time: newConstraintData.is_all_day ? '23:59' : newConstraintData.end_time,
      type: newConstraintData.type,
      reason: newConstraintData.reason
    }));

    setConstraints([...constraints, ...newItems]);
    mockConstraints.push(...newItems);
    setIsAddConstraintModalOpen(false);
    setNewConstraintData({ driverUid: '', from_date: '', to_date: '', is_all_day: true, start_time: '08:00', end_time: '17:00', type: 'חופשה', reason: '' });
  };

  const handleDeleteConstraint = (id) => {
    setConstraints(constraints.filter(c => c.id !== id));
    const idx = mockConstraints.findIndex(c => c.id === id);
    if (idx > -1) mockConstraints.splice(idx, 1);
  };

  const handleActivateTemplate = (tpl) => {
    const newReq = {
      id: 'req' + Math.random().toString(36).substr(2, 9),
      requested_by: 'system',
      requester_name: `דרישה קבועה: ${tpl.title}`,
      date: 'גמיש השבוע',
      time: '-',
      vehicle_type: tpl.vehicle_type,
      needs_driver: tpl.needs_driver,
      status: 'ממתין לאישור'
    };
    setPendingReqs([...pendingReqs, newReq]);
  };

  const handleSaveTemplate = (e) => {
    e.preventDefault();
    if (editingTemplateData.id) {
      setTemplates(templates.map(t => t.id === editingTemplateData.id ? editingTemplateData : t));
    } else {
      setTemplates([...templates, { ...editingTemplateData, id: 'tpl' + Math.random().toString(36).substr(2, 9) }]);
    }
    setIsEditingTemplate(false);
    setEditingTemplateData(null);
  };

  const handleDeleteTemplate = (id) => {
    setTemplates(templates.filter(t => t.id !== id));
  };

  const openNewTemplateForm = () => {
    setEditingTemplateData({
      title: '',
      vehicle_type: '',
      needs_driver: false,
      frequency: '',
      location: ''
    });
    setIsEditingTemplate(true);
  };

  return (
    <div className="animate-fade-in">
      <div className="flex justify-between items-center" style={{ marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.5rem', margin: 0 }}>
            <CalendarIcon size={24} color="var(--primary)" />
            סידור עבודה שבועי ואילוצים
          </h2>
          <p style={{ margin: '0.25rem 0 0 0', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            תצוגת גאנט שבועית, הזנת אילוצים, שיבוץ רכבים ונהגים חיצוניים
          </p>
        </div>

        <div className="flex gap-2" style={{ flexWrap: 'wrap' }}>
          {/* View Mode Switcher */}
          <div style={{ display: 'inline-flex', backgroundColor: 'var(--surface)', padding: '0.25rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--text-muted)' }}>
            <button 
              className={`btn ${viewMode === 'matrix' ? 'btn-primary' : 'btn-outline'}`}
              style={{ padding: '0.35rem 0.75rem', fontSize: '0.875rem', border: 'none' }}
              onClick={() => setViewMode('matrix')}
            >
              <Grid size={16} /> מטריצת נהגים
            </button>
            <button 
              className={`btn ${viewMode === 'list' ? 'btn-primary' : 'btn-outline'}`}
              style={{ padding: '0.35rem 0.75rem', fontSize: '0.875rem', border: 'none' }}
              onClick={() => setViewMode('list')}
            >
              <List size={16} /> תצוגת רשימה
            </button>
          </div>

          <button className="btn btn-outline" style={{ borderColor: 'var(--danger)', color: 'var(--danger)' }} onClick={() => setIsAddConstraintModalOpen(true)}>
            <ShieldAlert size={18} />
            הזנת אילוץ לנהג
          </button>

          <button className="btn btn-outline" onClick={() => setIsTemplatesModalOpen(true)}>
            <Repeat size={18} />
            דרישות קבועות
          </button>
          
          <button className="btn btn-primary" onClick={() => setIsAssignModalOpen(true)}>
            <Plus size={18} />
            שיבוץ חדש 
          </button>

          <button 
            className="btn btn-primary" 
            style={{ backgroundColor: isPublished ? 'var(--success)' : 'var(--primary)', borderColor: isPublished ? 'var(--success)' : 'var(--primary)', fontWeight: 600 }} 
            onClick={handlePublishSchedule}
            title="שולח התראה לנהגים המשובצים בטלפון"
          >
            <Send size={18} />
            {isPublished ? '✓ סידור העבודה פורסם' : '🚀 אישור סופי והפצת סידור לנהגים'}
          </button>
        </div>
      </div>

      {/* UNASSIGNED TASKS & REQUESTS PANEL (ABOVE SCHEDULE MATRIX) */}
      <div className="card" style={{ marginBottom: '1.5rem', backgroundColor: 'var(--surface)', border: '1px solid var(--primary-light)' }}>
        <div className="flex justify-between items-center" style={{ marginBottom: '1rem' }}>
          <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--primary)' }}>
            <FileText size={20} />
            משימות ובקשות שלא שובצו (ממתינות לשיבוץ נהג ורכב)
            <span className="badge badge-warning" style={{ fontSize: '0.8rem', padding: '0.2rem 0.6rem' }}>
              {pendingReqs.length} ממתינות
            </span>
          </h3>
        </div>

        {pendingReqs.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: '0.875rem' }}>
            ✓ כל הבקשות והמשימות שובצו בהצלחה לסידור העבודה!
          </p>
        ) : (
          <div className="grid grid-cols-3" style={{ gap: '1rem' }}>
            {pendingReqs.map(req => (
              <div 
                key={req.id} 
                style={{ 
                  padding: '0.85rem', 
                  borderRadius: 'var(--radius-md)', 
                  border: '1px solid var(--text-muted)', 
                  backgroundColor: 'var(--card)',
                  display: 'flex',
                  flexDirection: 'column',
                  justify: 'space-between'
                }}
              >
                <div>
                  <div className="flex justify-between items-center" style={{ marginBottom: '0.5rem' }}>
                    <h4 style={{ margin: 0, color: 'var(--primary)', fontSize: '0.95rem' }}>{req.requester_name}</h4>
                    <span className="badge badge-warning" style={{ fontSize: '0.7rem' }}>טרם שובץ</span>
                  </div>

                  <p style={{ margin: '0.2rem 0', fontSize: '0.8rem' }}>
                    <strong>📅 תאריך וזמן:</strong> {req.date} ({req.time || '08:00'} - {req.end_time || '17:00'})
                  </p>
                  <p style={{ margin: '0.2rem 0', fontSize: '0.8rem' }}>
                    <strong>🚗 רכב מבוקש:</strong> {req.vehicle_type || 'רכב פרטי'}
                  </p>
                  {req.destination && (
                    <p style={{ margin: '0.2rem 0', fontSize: '0.8rem' }}>
                      <strong>📍 יעד:</strong> {req.destination}
                    </p>
                  )}
                </div>

                <div className="flex gap-2" style={{ marginTop: '0.75rem' }}>
                  <button 
                    className="btn btn-primary" 
                    style={{ flex: 1, fontSize: '0.75rem', padding: '0.35rem' }} 
                    onClick={() => handleAssignUnassignedRequest(req)}
                  >
                    <User size={14} /> שבץ משימה זו (בחר נהג)
                  </button>
                  <button 
                    className="btn btn-outline" 
                    style={{ color: 'var(--danger)', borderColor: 'var(--danger)', padding: '0.35rem' }} 
                    onClick={() => setPendingReqs(pendingReqs.filter(r => r.id !== req.id))}
                    title="ביטול בקשה"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* MATRIX / GANTT VIEW */}
      {viewMode === 'matrix' && (
        <div className="card" style={{ marginBottom: '2rem' }}>
          <div className="flex justify-between items-center" style={{ marginBottom: '1rem', flexWrap: 'wrap', gap: '1rem' }}>
            <div className="flex items-center gap-3">
              <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Grid size={20} color="var(--primary)" />
                {customTitles?.weeklyMatrixTitle || 'מטריצה שבועית'}
                {isDeveloper && (
                  <button 
                    onClick={() => {
                      const nt = prompt('ערוך כותרת מטריצה שבועית:', customTitles?.weeklyMatrixTitle);
                      if (nt !== null) updateTitle('weeklyMatrixTitle', nt);
                    }} 
                    style={{ background: 'none', border: 'none', cursor: 'pointer', opacity: 0.6 }}
                  >
                    ✏️
                  </button>
                )}
              </h3>

              {/* Group By Toggle: Drivers vs Tasks */}
              <div style={{ display: 'inline-flex', backgroundColor: 'var(--background)', padding: '0.2rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--text-muted)' }}>
                <button 
                  className={`btn ${matrixGroupMode === 'drivers' ? 'btn-primary' : 'btn-outline'}`}
                  style={{ padding: '0.25rem 0.6rem', fontSize: '0.75rem', border: 'none' }}
                  onClick={() => setMatrixGroupMode('drivers')}
                >
                  <Users size={14} /> לפי נהגים
                </button>
                <button 
                  className={`btn ${matrixGroupMode === 'tasks' ? 'btn-primary' : 'btn-outline'}`}
                  style={{ padding: '0.25rem 0.6rem', fontSize: '0.75rem', border: 'none' }}
                  onClick={() => setMatrixGroupMode('tasks')}
                >
                  <Layers size={14} /> לפי משימות
                </button>
              </div>
            </div>

            <div className="flex gap-3" style={{ fontSize: '0.875rem' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <span style={{ width: '12px', height: '12px', backgroundColor: 'rgba(16, 185, 129, 0.2)', border: '1px solid var(--success)', borderRadius: '3px' }}></span> משובץ
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <span style={{ width: '12px', height: '12px', backgroundColor: 'rgba(239, 68, 68, 0.2)', border: '1px solid var(--danger)', borderRadius: '3px' }}></span> אילוץ / חופשה
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <span style={{ width: '12px', height: '12px', backgroundColor: 'var(--surface)', border: '1px dashed var(--text-muted)', borderRadius: '3px' }}></span> זמין
              </span>
            </div>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'center', minWidth: '850px' }}>
              <thead>
                <tr style={{ backgroundColor: 'var(--primary-light)', color: 'var(--primary)' }}>
                  <th style={{ padding: '0.75rem', textAlign: 'right', minWidth: '180px' }}>
                    {matrixGroupMode === 'drivers' ? 'נהג והסמכות' : 'תקן / סוג משימה'}
                  </th>
                  {weekDays.map(wd => (
                    <th key={wd.date} style={{ padding: '0.75rem', borderRight: '1px solid rgba(0,0,0,0.05)' }}>
                      <div>{wd.dayName}</div>
                      <div style={{ fontSize: '0.75rem', fontWeight: 400 }}>{wd.date.split('-').slice(1).reverse().join('/')}</div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {/* 1. DRIVERS MATRIX VIEW */}
                {matrixGroupMode === 'drivers' && driversList.map(driver => (
                  <tr key={driver.uid} style={{ borderBottom: '1px solid var(--text-muted)' }}>
                    <td style={{ padding: '0.75rem', textAlign: 'right', fontWeight: 600, backgroundColor: 'rgba(0,0,0,0.02)' }}>
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span>{driver.name}</span>
                        {driver.is_mission_commander && (
                          <span style={{ fontSize: '0.7rem', color: 'var(--success)', fontWeight: 600 }}>
                            ⭐ מפקד {driver.commander_cert_expiration ? `(${driver.commander_cert_expiration.split('-').reverse().join('/')})` : ''}
                          </span>
                        )}
                        {driver.is_dispatch_commander && (
                          <span style={{ fontSize: '0.7rem', color: 'var(--primary)', fontWeight: 600 }}>
                            🚀 משלח {driver.dispatch_cert_expiration ? `(${driver.dispatch_cert_expiration.split('-').reverse().join('/')})` : ''}
                          </span>
                        )}
                        <div style={{ display: 'flex', gap: '0.2rem', flexWrap: 'wrap', marginTop: '0.3rem' }}>
                          {driver.certified_vehicles?.map(cv => (
                            <span key={cv} className="badge badge-neutral" style={{ fontSize: '0.65rem', padding: '0.1rem 0.3rem' }}>{cv}</span>
                          ))}
                        </div>
                      </div>
                    </td>

                    {weekDays.map(wd => {
                      const dayAssignments = scheduleItems.filter(s => s.driverUid === driver.uid && s.date === wd.date);
                      const dayConstraints = constraints.filter(c => c.driverUid === driver.uid && c.date === wd.date);
                      const hasItems = dayAssignments.length > 0 || dayConstraints.length > 0;

                      return (
                        <td key={wd.date} style={{ padding: '0.4rem', borderRight: '1px solid rgba(0,0,0,0.05)', verticalAlign: 'top', minHeight: '80px' }}>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', height: '100%' }}>
                            
                            {/* Constraints Badges */}
                            {dayConstraints.map(c => (
                              <div key={c.id} className="badge badge-danger flex-col justify-between" style={{ padding: '0.35rem 0.25rem', whiteSpace: 'normal', fontSize: '0.75rem' }}>
                                <div style={{ fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.2rem' }}>
                                  <Clock size={11} />
                                  {c.is_all_day ? 'יום שלם' : `${c.start_time}-${c.end_time}`}
                                </div>
                                <div style={{ fontSize: '0.7rem' }}>🚫 {c.type}: {c.reason || 'אי-זמינות'}</div>
                                <button 
                                  onClick={() => handleOpenCancelConstraintModal(c)}
                                  style={{ background: 'none', border: 'none', color: 'var(--danger)', fontSize: '0.65rem', cursor: 'pointer', textDecoration: 'underline', marginTop: '0.2rem' }}
                                >
                                  בטל אילוץ
                                </button>
                              </div>
                            ))}

                            {/* Assignments Badges */}
                            {dayAssignments.map(a => (
                              <div key={a.id} className="badge badge-success flex-col justify-between" style={{ padding: '0.35rem 0.25rem', whiteSpace: 'normal', fontSize: '0.75rem' }}>
                                <div style={{ fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.2rem' }}>
                                  <Clock size={11} />
                                  {a.is_all_day ? 'יום שלם' : `${a.start_time}-${a.end_time}`}
                                </div>
                                <div style={{ fontWeight: 600 }}>
                                  {a.isExternalVehicle ? '🚚 (חיצוני) ' : ''}{a.vehiclePlate}
                                </div>
                                <div style={{ fontSize: '0.7rem' }}>{a.type}</div>
                                {(a.isModified || a.modificationReason) && (
                                  <div style={{ fontSize: '0.65rem', backgroundColor: 'rgba(245, 158, 11, 0.2)', color: 'var(--warning)', borderRadius: '3px', padding: '0.15rem 0.2rem', marginTop: '0.2rem', fontWeight: 600 }} title={a.modificationReason}>
                                    ⚠️ שונו פרטים: {a.modificationReason || 'מסיבה מבצעית'}
                                  </div>
                                )}
                                <button 
                                  onClick={() => handleOpenSplitModal(a)} 
                                  style={{ background: 'none', border: 'none', color: 'var(--primary)', fontSize: '0.65rem', cursor: 'pointer', textDecoration: 'underline', marginTop: '0.25rem', fontWeight: 600 }}
                                >
                                  ✂️ פצל משימה
                                </button>
                              </div>
                            ))}

                            {/* Add Button */}
                            <button 
                              className="btn btn-outline" 
                              style={{ width: '100%', border: '1px dashed var(--text-muted)', fontSize: '0.7rem', padding: '0.2rem', marginTop: 'auto', opacity: hasItems ? 0.8 : 0.6 }}
                              onClick={() => handleQuickAssignClick(driver.uid, wd.date)}
                            >
                              + שבץ
                            </button>

                          </div>
                        </td>
                      );
                    })}
                  </tr>
                ))}

                {/* 2. TASKS MATRIX VIEW (GROUPED BY TASK TYPE ON SAME ROW!) */}
                {matrixGroupMode === 'tasks' && allTaskTypes.map(tType => (
                  <tr key={tType} style={{ borderBottom: '1px solid var(--text-muted)' }}>
                    <td style={{ padding: '0.75rem', textAlign: 'right', fontWeight: 600, backgroundColor: 'rgba(0,0,0,0.02)', verticalAlign: 'middle' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span className="badge badge-primary" style={{ fontSize: '0.85rem' }}>{tType}</span>
                      </div>
                    </td>

                    {weekDays.map(wd => {
                      const taskAssignments = scheduleItems.filter(s => s.type === tType && s.date === wd.date);
                      const hasItems = taskAssignments.length > 0;

                      return (
                        <td key={wd.date} style={{ padding: '0.4rem', borderRight: '1px solid rgba(0,0,0,0.05)', verticalAlign: 'top', minHeight: '80px' }}>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', height: '100%' }}>
                            
                            {taskAssignments.map(a => (
                              <div key={a.id} className="badge badge-success flex-col justify-between" style={{ padding: '0.35rem 0.25rem', whiteSpace: 'normal', fontSize: '0.75rem' }}>
                                <div style={{ fontWeight: 700, fontSize: '0.8rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.2rem' }}>
                                  <User size={12} /> {a.driverName}
                                </div>
                                <div style={{ fontWeight: 600, fontSize: '0.7rem' }}>
                                  🚗 {a.isExternalVehicle ? '🚚 (חיצוני) ' : ''}{a.vehiclePlate}
                                </div>
                                <div style={{ fontSize: '0.65rem', opacity: 0.9 }}>
                                  ⏰ {a.is_all_day ? 'יום שלם' : `${a.start_time}-${a.end_time}`}
                                </div>
                                {(a.isModified || a.modificationReason) && (
                                  <div style={{ fontSize: '0.65rem', backgroundColor: 'rgba(245, 158, 11, 0.2)', color: 'var(--warning)', borderRadius: '3px', padding: '0.15rem 0.2rem', marginTop: '0.2rem', fontWeight: 600 }} title={a.modificationReason}>
                                    ⚠️ שונו פרטים: {a.modificationReason || 'מסיבה מבצעית'}
                                  </div>
                                )}
                                <button 
                                  onClick={() => handleOpenSplitModal(a)} 
                                  style={{ background: 'none', border: 'none', color: 'var(--primary)', fontSize: '0.65rem', cursor: 'pointer', textDecoration: 'underline', marginTop: '0.25rem', fontWeight: 600 }}
                                >
                                  ✂️ פצל משימה
                                </button>
                              </div>
                            ))}

                            <button 
                              className="btn btn-outline" 
                              style={{ width: '100%', border: '1px dashed var(--text-muted)', fontSize: '0.7rem', padding: '0.2rem', marginTop: 'auto', opacity: hasItems ? 0.8 : 0.6 }}
                              onClick={() => handleQuickTaskAssignClick(tType, wd.date)}
                            >
                              + שבץ למשימה זו
                            </button>

                          </div>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* LIST VIEW & UNASSIGNED REQUESTS */}
      <div className="grid grid-cols-3">
        {/* Weekly Calendar View (List) */}
        <div className="card" style={{ gridColumn: viewMode === 'list' ? 'span 2' : 'span 3' }}>
          <div className="flex justify-between items-center" style={{ marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.5rem' }}>
            <h3 style={{ margin: 0 }}>לוז שיבוצים מרוכז</h3>
            {(schedFilters.search || schedFilters.driver || schedFilters.vehicle || schedFilters.taskType) && (
              <button 
                className="btn btn-outline" 
                style={{ padding: '0.2rem 0.6rem', fontSize: '0.75rem', color: 'var(--danger)', borderColor: 'var(--danger)' }}
                onClick={() => setSchedFilters({ search: '', driver: '', vehicle: '', taskType: '' })}
              >
                <X size={12} /> איפוס מסננים
              </button>
            )}
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', textAlign: 'right', borderCollapse: 'collapse' }}>
              <thead>
                {/* Sort Header */}
                <tr style={{ borderBottom: '1px solid var(--text-muted)', color: 'var(--primary)', backgroundColor: 'var(--primary-light)' }}>
                  <th style={{ padding: '0.6rem 0.5rem', cursor: 'pointer', userSelect: 'none' }} onClick={() => handleSchedSort('date')}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      תאריך
                      {schedSortConfig.key === 'date' ? (schedSortConfig.direction === 'asc' ? <ArrowUp size={14} /> : <ArrowDown size={14} />) : <ArrowUpDown size={14} style={{ opacity: 0.4 }} />}
                    </div>
                  </th>
                  <th style={{ padding: '0.6rem 0.5rem' }}>שעות</th>
                  <th style={{ padding: '0.6rem 0.5rem', cursor: 'pointer', userSelect: 'none' }} onClick={() => handleSchedSort('driverName')}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      נהג משובץ
                      {schedSortConfig.key === 'driverName' ? (schedSortConfig.direction === 'asc' ? <ArrowUp size={14} /> : <ArrowDown size={14} />) : <ArrowUpDown size={14} style={{ opacity: 0.4 }} />}
                    </div>
                  </th>
                  <th style={{ padding: '0.6rem 0.5rem', cursor: 'pointer', userSelect: 'none' }} onClick={() => handleSchedSort('vehiclePlate')}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      רכב
                      {schedSortConfig.key === 'vehiclePlate' ? (schedSortConfig.direction === 'asc' ? <ArrowUp size={14} /> : <ArrowDown size={14} />) : <ArrowUpDown size={14} style={{ opacity: 0.4 }} />}
                    </div>
                  </th>
                  <th style={{ padding: '0.6rem 0.5rem', cursor: 'pointer', userSelect: 'none' }} onClick={() => handleSchedSort('type')}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      סוג משימה
                      {schedSortConfig.key === 'type' ? (schedSortConfig.direction === 'asc' ? <ArrowUp size={14} /> : <ArrowDown size={14} />) : <ArrowUpDown size={14} style={{ opacity: 0.4 }} />}
                    </div>
                  </th>
                  <th style={{ padding: '0.6rem 0.5rem' }}>פעולות</th>
                </tr>

                {/* Filter Row */}
                <tr style={{ borderBottom: '2px solid var(--primary-light)', backgroundColor: 'var(--surface)' }}>
                  <th style={{ padding: '0.3rem 0.5rem' }}>
                    <input 
                      type="text" 
                      className="input-field" 
                      style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }} 
                      placeholder="חפש תאריך..." 
                      value={schedFilters.search}
                      onChange={e => setSchedFilters({...schedFilters, search: e.target.value})}
                    />
                  </th>
                  <th style={{ padding: '0.3rem 0.5rem' }}></th>
                  <th style={{ padding: '0.3rem 0.5rem' }}>
                    <input 
                      type="text" 
                      className="input-field" 
                      style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }} 
                      placeholder="שם נהג..." 
                      value={schedFilters.driver}
                      onChange={e => setSchedFilters({...schedFilters, driver: e.target.value})}
                    />
                  </th>
                  <th style={{ padding: '0.3rem 0.5rem' }}>
                    <input 
                      type="text" 
                      className="input-field" 
                      style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }} 
                      placeholder="מס' רכב..." 
                      value={schedFilters.vehicle}
                      onChange={e => setSchedFilters({...schedFilters, vehicle: e.target.value})}
                    />
                  </th>
                  <th style={{ padding: '0.3rem 0.5rem' }}>
                    <select 
                      className="input-field" 
                      style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }} 
                      value={schedFilters.taskType}
                      onChange={e => setSchedFilters({...schedFilters, taskType: e.target.value})}
                    >
                      <option value="">כל המשימות</option>
                      {mockTaskTypes.map(t => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                  </th>
                  <th style={{ padding: '0.3rem 0.5rem' }}></th>
                </tr>
              </thead>
              <tbody>
                {filteredAndSortedScheduleItems.map(item => (
                  <tr key={item.id} style={{ borderBottom: '1px solid var(--text-muted)' }}>
                    <td style={{ padding: '1rem 0.5rem', fontWeight: 500 }}>{item.date}</td>
                    <td style={{ padding: '1rem 0.5rem' }}>
                      {item.is_all_day ? <span className="badge badge-neutral">יום שלם</span> : `${item.start_time} - ${item.end_time}`}
                    </td>
                    <td style={{ padding: '1rem 0.5rem' }}>
                      <span className="badge badge-neutral" style={{ display: 'inline-flex', gap: '0.25rem' }}>
                        <User size={14} /> {item.driverName}
                      </span>
                    </td>
                    <td style={{ padding: '1rem 0.5rem' }}>
                      <span className="badge badge-neutral" style={{ display: 'inline-flex', gap: '0.25rem' }}>
                        <Car size={14} /> {item.isExternalVehicle ? '🚚 ' : ''}{item.vehiclePlate}
                      </span>
                    </td>
                    <td style={{ padding: '1rem 0.5rem' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                        <span className={`badge ${item.type.includes('טיפול') ? 'badge-warning' : 'badge-success'}`}>
                          {item.type}
                        </span>
                        {(item.isModified || item.modificationReason) && (
                          <span className="badge badge-warning" style={{ fontSize: '0.7rem' }}>
                            ⚠️ שונו פרטים: {item.modificationReason || 'הותאם ע"י המפקד'}
                          </span>
                        )}
                      </div>
                    </td>
                    <td style={{ padding: '1rem 0.5rem' }}>
                      <div className="flex gap-1">
                        <button 
                          className="btn btn-outline" 
                          style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem', borderColor: 'var(--primary)', color: 'var(--primary)' }}
                          onClick={() => handleOpenSplitModal(item)}
                          title="פיצול משימה זו בין שני נהגים"
                        >
                          <Scissors size={13} /> פצל
                        </button>
                        <button 
                          className="btn btn-outline" 
                          style={{ padding: '0.25rem 0.5rem', color: 'var(--danger)', borderColor: 'var(--danger)', fontSize: '0.75rem' }}
                          onClick={() => handleOpenCancelTaskModal(item)}
                        >
                          <Trash2 size={14} /> בטל
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredAndSortedScheduleItems.length === 0 && (
                  <tr>
                    <td colSpan="6" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                      לא נמצאו שיבוצים התואמים את הסינון שנבחר
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Unassigned Requests */}
        {viewMode === 'list' && (
          <div className="card">
            <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <FileText size={20} color="var(--primary)" />
              בקשות ממתינות לשיבוץ
            </h3>
            {pendingReqs.length === 0 ? (
              <p style={{ color: 'var(--text-muted)' }}>כל הבקשות שובצו!</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {pendingReqs.map(req => (
                  <div key={req.id} style={{ padding: '1rem', border: '1px solid var(--primary-light)', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--background)' }}>
                    <h4 style={{ margin: 0, color: 'var(--primary)' }}>{req.requester_name}</h4>
                    <p style={{ margin: '0.25rem 0', fontSize: '0.875rem' }}>תאריך: {req.date} {req.time}</p>
                    <p style={{ margin: '0.25rem 0', fontSize: '0.875rem' }}>רכב מבוקש: {req.vehicle_type}</p>
                    <p style={{ margin: '0.25rem 0', fontSize: '0.875rem', fontWeight: 600, color: 'var(--primary)' }}>
                      🗺️ מסלול (קוד רם): {req.ram_code_route || req.destination || '-'}
                    </p>
                    <p style={{ margin: '0.25rem 0', fontSize: '0.875rem', fontWeight: req.needs_driver ? 600 : 400 }}>
                      צריך נהג: {req.needs_driver ? 'כן' : 'לא'}
                    </p>
                    <div className="flex gap-2" style={{ marginTop: '1rem' }}>
                      <button className="btn btn-outline" style={{ flex: 1, fontSize: '0.875rem', padding: '0.5rem' }} onClick={() => setIsAssignModalOpen(true)}>
                        שבץ
                      </button>
                      <button className="btn btn-outline" style={{ color: 'var(--danger)', borderColor: 'var(--danger)', padding: '0.5rem' }} onClick={() => setPendingReqs(pendingReqs.filter(r => r.id !== req.id))}>
                        מחק
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* CONFLICT & CERTIFICATION ALERT MODAL */}
      {isConflictAlertOpen && alertMessageData && (
        <div className="modal-overlay" style={{ zIndex: 60 }}>
          <div className="modal-content" style={{ border: '2px solid var(--danger)' }}>
            <div className="flex items-center gap-3" style={{ color: 'var(--danger)', marginBottom: '1rem' }}>
              <AlertTriangle size={32} />
              <h2 style={{ margin: 0, color: 'var(--danger)' }}>
                {alertType === 'cert' ? '⚠️ התראת חוסר הסמכה לרכב!' : '⚠️ התראת חפיפת שעות / אילוץ!'}
              </h2>
            </div>
            
            {alertType === 'cert' ? (
              <>
                <p style={{ fontSize: '1rem', lineHeight: 1.6 }}>
                  הנהג <strong>{alertMessageData.driverName}</strong> אינו רשום כמוסמך לנהוג בסוג רכב: <strong>{alertMessageData.vehicleType}</strong>.
                </p>
                <div style={{ padding: '1rem', backgroundColor: 'rgba(239, 68, 68, 0.1)', borderRadius: 'var(--radius-md)', margin: '1rem 0', borderRight: '4px solid var(--danger)' }}>
                  <p style={{ margin: 0, fontWeight: 600, color: 'var(--danger)' }}>
                    הסמכות רשומות לנהג זה:
                  </p>
                  <p style={{ margin: '0.25rem 0 0 0', color: 'var(--text-main)' }}>
                    {alertMessageData.certifiedList.length > 0 ? alertMessageData.certifiedList.join(', ') : 'אין הסמכות מוגדרות'}
                  </p>
                </div>
              </>
            ) : (
              <>
                <p style={{ fontSize: '1rem', lineHeight: 1.6 }}>
                  הנהג <strong>{alertMessageData.driverName}</strong> הזין אילוץ החופף בשעות השיבוץ בתאריך <strong>{alertMessageData.date}</strong>:
                </p>

                <div style={{ padding: '1rem', backgroundColor: 'rgba(239, 68, 68, 0.1)', borderRadius: 'var(--radius-md)', margin: '1rem 0', borderRight: '4px solid var(--danger)' }}>
                  <p style={{ margin: 0, fontWeight: 600, color: 'var(--danger)' }}>
                    סוג אילוץ: {alertMessageData.type} ({alertMessageData.is_all_day ? 'יום שלם' : `${alertMessageData.start_time} - ${alertMessageData.end_time}`})
                  </p>
                  <p style={{ margin: '0.25rem 0 0 0', color: 'var(--text-main)' }}>
                    סיבה: {alertMessageData.reason || 'אי-זמינות אישית'}
                  </p>
                </div>
              </>
            )}

            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
              האם ברצונך לבצע שיבוץ חריג בכל זאת?
            </p>

            <div className="flex justify-end gap-2" style={{ marginTop: '1.5rem' }}>
              <button className="btn btn-outline" onClick={() => { setIsConflictAlertOpen(false); setPendingAssignmentsList([]); }}>
                ביטול שיבוץ
              </button>
              <button className="btn btn-primary" style={{ backgroundColor: 'var(--danger)' }} onClick={() => commitAssignments(pendingAssignmentsList)}>
                אשר שיבוץ חריג בכל זאת
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ASSIGNMENT CREATION MODAL */}
      {isAssignModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="flex justify-between items-center" style={{ marginBottom: '1.5rem' }}>
              <h2 style={{ color: 'var(--primary)', margin: 0 }}>יצירת שיבוץ למשימה</h2>
              <button onClick={() => setIsAssignModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleCreateAssignment}>
              <div className="input-group">
                <label className="input-label">סוג המשימה</label>
                <select className="input-field" value={newAssignment.type} onChange={e => setNewAssignment({...newAssignment, type: e.target.value})}>
                  {mockTaskTypes.map(t => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
                {newAssignment.type === 'אחר' && (
                  <input 
                    type="text" 
                    className="input-field animate-fade-in" 
                    style={{ marginTop: '0.5rem' }} 
                    placeholder="הזן סוג משימה ידנית..." 
                    value={customTaskType} 
                    onChange={e => setCustomTaskType(e.target.value)} 
                  />
                )}
              </div>

              {newAssignment.isRestrictedToRequestDates && newAssignment.restrictedDateMin && (
                <div className="animate-fade-in" style={{ padding: '0.65rem 0.85rem', backgroundColor: 'rgba(59, 130, 246, 0.1)', borderRight: '4px solid var(--primary)', borderRadius: 'var(--radius-md)', marginBottom: '1rem', fontSize: '0.85rem' }}>
                  <p style={{ margin: 0, fontWeight: 700, color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    🔒 השיבוץ הוגבל לתאריכי הדרישה בלבד ({newAssignment.restrictedDateMin === newAssignment.restrictedDateMax ? newAssignment.restrictedDateMin : `${newAssignment.restrictedDateMin} עד ${newAssignment.restrictedDateMax}`})
                  </p>
                  <p style={{ margin: '0.2rem 0 0 0', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    * ניתן לשבץ נהג ורכב אך ורק בימים שבהם נדרשה המשימה (ללא ימים חורגים).
                  </p>
                </div>
              )}

              <div className="grid-cols-2">
                <div className="input-group">
                  <label className="input-label">מתאריך</label>
                  <input 
                    required 
                    type="date" 
                    className="input-field" 
                    value={newAssignment.from_date} 
                    min={newAssignment.restrictedDateMin || undefined}
                    max={newAssignment.restrictedDateMax || undefined}
                    onChange={e => setNewAssignment({...newAssignment, from_date: e.target.value, to_date: newAssignment.to_date || e.target.value})} 
                  />
                </div>
                <div className="input-group">
                  <label className="input-label">עד תאריך (לטווח ימים)</label>
                  <input 
                    type="date" 
                    className="input-field" 
                    value={newAssignment.to_date} 
                    min={newAssignment.from_date || newAssignment.restrictedDateMin || undefined}
                    max={newAssignment.restrictedDateMax || undefined}
                    onChange={e => setNewAssignment({...newAssignment, to_date: e.target.value})} 
                    placeholder="אותו יום בברירת מחדל" 
                  />
                </div>
              </div>

              {/* All day toggle */}
              <div className="input-group" style={{ flexDirection: 'row', alignItems: 'center', gap: '0.5rem', margin: '0.5rem 0 1rem 0' }}>
                <input 
                  type="checkbox" 
                  id="assign_is_all_day"
                  checked={newAssignment.is_all_day} 
                  onChange={e => setNewAssignment({...newAssignment, is_all_day: e.target.checked})} 
                  style={{ width: '1.25rem', height: '1.25rem' }}
                />
                <label htmlFor="assign_is_all_day" className="input-label" style={{ margin: 0, cursor: 'pointer', fontWeight: 600 }}>
                  שיבוץ ליום שלם (00:00 - 23:59)
                </label>
              </div>

              {!newAssignment.is_all_day && (
                <div className="grid-cols-2">
                  <AnalogTimePicker 
                    label="משעה" 
                    value={newAssignment.start_time} 
                    onChange={val => setNewAssignment({...newAssignment, start_time: val})} 
                  />
                  <AnalogTimePicker 
                    label="עד שעה" 
                    value={newAssignment.end_time} 
                    onChange={val => setNewAssignment({...newAssignment, end_time: val})} 
                  />
                </div>
              )}

              {/* Driver Selection & Custom External Input */}
              <div className="input-group">
                <label className="input-label">בחר נהג</label>
                <select required className="input-field" value={newAssignment.driverUid} onChange={e => setNewAssignment({...newAssignment, driverUid: e.target.value})}>
                  <option value="">- בחר נהג -</option>
                  <optgroup label="נהגי הסוללה">
                    {driversList.map(d => {
                      const hasConstraint = constraints.some(c => c.driverUid === d.uid && (c.date === newAssignment.from_date || c.date === newAssignment.to_date));
                      const sType = d.service_type || 'סדיר';
                      return (
                        <option key={d.uid} value={d.uid}>
                          {d.name} ({sType}) {d.is_mission_commander ? '⭐ [מפקד]' : ''} {hasConstraint ? '⚠️ [רשום אילוץ!]' : ''}
                        </option>
                      );
                    })}
                  </optgroup>
                  <optgroup label="נהג חיצוני">
                    <option value="EXTERNAL_DRIVER_CUSTOM">➕ הזן נהג חיצוני (חד פעמי / ידנית)...</option>
                  </optgroup>
                </select>
              </div>

              {newAssignment.driverUid === 'EXTERNAL_DRIVER_CUSTOM' && (
                <div className="input-group animate-fade-in" style={{ backgroundColor: 'rgba(16, 185, 129, 0.05)', padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--success)', marginBottom: '1rem' }}>
                  <label className="input-label" style={{ color: 'var(--success)' }}>שם נהג חיצוני / אורח חד פעמי</label>
                  <input 
                    required 
                    type="text" 
                    className="input-field" 
                    value={newAssignment.customDriverName} 
                    onChange={e => setNewAssignment({...newAssignment, customDriverName: e.target.value})} 
                    placeholder="לדוג' ישראל לוי - נהג חיצוני 8200" 
                  />
                </div>
              )}

              {/* Vehicle Selection & Custom External Input */}
              <div className="input-group">
                <label className="input-label">בחר רכב</label>
                <select required className="input-field" value={newAssignment.vehicleId} onChange={e => setNewAssignment({...newAssignment, vehicleId: e.target.value})}>
                  <option value="">- בחר רכב -</option>
                  <optgroup label="רכבי הסוללה">
                    {mockVehicles.map(v => (
                      <option key={v.id} value={v.id}>{v.plate_number} | {v.type} {v.is_disabled ? '(⚠️ במוסך)' : ''}</option>
                    ))}
                  </optgroup>
                  <optgroup label="אפשרויות נוספות">
                    <option value="EXTERNAL_CUSTOM">➕ הזן רכב חיצוני / מושאל (ידנית)...</option>
                  </optgroup>
                </select>
              </div>

              {newAssignment.vehicleId === 'EXTERNAL_CUSTOM' && (
                <div className="input-group animate-fade-in" style={{ backgroundColor: 'rgba(59, 130, 246, 0.05)', padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--primary-light)' }}>
                  <label className="input-label" style={{ color: 'var(--primary)' }}>פרטי רכב חיצוני / מושאל</label>
                  <input 
                    required 
                    type="text" 
                    className="input-field" 
                    value={newAssignment.customVehiclePlate} 
                    onChange={e => setNewAssignment({...newAssignment, customVehiclePlate: e.target.value})} 
                    placeholder="לדוג' רכב שכור 99-888-77 / רכב יחידה 404" 
                  />
                </div>
              )}

              {/* Requested Vehicle Original Notice & Modification Reason Input */}
              {newAssignment.originalVehicleType && (
                <div style={{ padding: '0.75rem', backgroundColor: 'rgba(245, 158, 11, 0.08)', borderRadius: 'var(--radius-md)', border: '1px solid var(--warning)', marginBottom: '1rem', marginTop: '0.5rem' }}>
                  <p style={{ margin: 0, fontSize: '0.85rem', fontWeight: 600, color: 'var(--warning)', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                    <AlertTriangle size={15} /> הרכב המבוקש המקורי בבקשה: <strong>{newAssignment.originalVehicleType}</strong>
                  </p>
                  <p style={{ margin: '0.2rem 0 0 0', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    אם הקצתה רכב שונה מהמבוקש (למשל ברלינגו במקום אופל), נא לפרט את סיבת השינוי להלן.
                  </p>
                </div>
              )}

              <div className="input-group" style={{ marginBottom: '1rem' }}>
                <label className="input-label" style={{ fontWeight: 600 }}>
                  סיבת השינוי בפרטי המשימה (במידה ושונו פרטים / הוקצה רכב שונה)
                </label>
                <input 
                  type="text" 
                  className="input-field" 
                  placeholder="לדוג' האופל המבוקשת תפוסה/בטיפול והוקצה ברלינגו חלופי / הנהג אינו מוסמך" 
                  value={newAssignment.modificationReason} 
                  onChange={e => setNewAssignment({...newAssignment, modificationReason: e.target.value})} 
                />
              </div>

              <div className="flex justify-end gap-2" style={{ marginTop: '2rem' }}>
                <button type="button" className="btn btn-outline" onClick={() => setIsAssignModalOpen(false)}>ביטול</button>
                <button type="submit" className="btn btn-primary">שמור שיבוץ</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MANAGER ADD CONSTRAINT MODAL */}
      {isAddConstraintModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="flex justify-between items-center" style={{ marginBottom: '1.5rem' }}>
              <h2 style={{ color: 'var(--danger)', margin: 0 }}>הזנת אילוץ אישי לנהג (ע"י מנהל)</h2>
              <button onClick={() => setIsAddConstraintModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                <X size={24} />
              </button>
            </div>
            
            <form onSubmit={handleCreateConstraint}>
              <div className="input-group">
                <label className="input-label">בחר נהג</label>
                <select required className="input-field" value={newConstraintData.driverUid} onChange={e => setNewConstraintData({...newConstraintData, driverUid: e.target.value})}>
                  <option value="">- בחר נהג מהרשימה -</option>
                  {driversList.map(d => (
                    <option key={d.uid} value={d.uid}>{d.name}</option>
                  ))}
                </select>
              </div>

              <div className="grid-cols-2">
                <div className="input-group">
                  <label className="input-label">מתאריך</label>
                  <input required type="date" className="input-field" value={newConstraintData.from_date} onChange={e => setNewConstraintData({...newConstraintData, from_date: e.target.value, to_date: newConstraintData.to_date || e.target.value})} />
                </div>
                <div className="input-group">
                  <label className="input-label">עד תאריך (לטווח ימים)</label>
                  <input type="date" className="input-field" value={newConstraintData.to_date} onChange={e => setNewConstraintData({...newConstraintData, to_date: e.target.value})} placeholder="אותו יום בברירת מחדל" />
                </div>
              </div>

              {/* All day toggle */}
              <div className="input-group" style={{ flexDirection: 'row', alignItems: 'center', gap: '0.5rem', margin: '0.5rem 0 1rem 0' }}>
                <input 
                  type="checkbox" 
                  id="mgr_is_all_day"
                  checked={newConstraintData.is_all_day} 
                  onChange={e => setNewConstraintData({...newConstraintData, is_all_day: e.target.checked})} 
                  style={{ width: '1.25rem', height: '1.25rem' }}
                />
                <label htmlFor="mgr_is_all_day" className="input-label" style={{ margin: 0, cursor: 'pointer', fontWeight: 600 }}>
                  אילוץ ליום שלם (00:00 - 23:59)
                </label>
              </div>

              {!newConstraintData.is_all_day && (
                <div className="grid-cols-2">
                  <AnalogTimePicker 
                    label="משעה" 
                    value={newConstraintData.start_time} 
                    onChange={val => setNewConstraintData({...newConstraintData, start_time: val})} 
                  />
                  <AnalogTimePicker 
                    label="עד שעה" 
                    value={newConstraintData.end_time} 
                    onChange={val => setNewConstraintData({...newConstraintData, end_time: val})} 
                  />
                </div>
              )}

              <div className="input-group">
                <label className="input-label">סוג האילוץ</label>
                <select className="input-field" value={newConstraintData.type} onChange={e => setNewConstraintData({...newConstraintData, type: e.target.value})}>
                  {mockConstraintTypes.map(ct => (
                    <option key={ct} value={ct}>{ct}</option>
                  ))}
                </select>
                {newConstraintData.type === 'אחר' && (
                  <input 
                    type="text" 
                    className="input-field animate-fade-in" 
                    style={{ marginTop: '0.5rem' }} 
                    placeholder="הזן סוג אילוץ ידנית..." 
                    value={customConstraintType} 
                    onChange={e => setCustomConstraintType(e.target.value)} 
                  />
                )}
              </div>

              <div className="input-group">
                <label className="input-label">סיבה / פירוט נוסף</label>
                <input type="text" className="input-field" value={newConstraintData.reason} onChange={e => setNewConstraintData({...newConstraintData, reason: e.target.value})} placeholder="לדוג' יום עיון / הפניה" />
              </div>

              <div className="flex justify-end gap-2" style={{ marginTop: '2rem' }}>
                <button type="button" className="btn btn-outline" onClick={() => setIsAddConstraintModalOpen(false)}>ביטול</button>
                <button type="submit" className="btn btn-primary" style={{ backgroundColor: 'var(--danger)' }}>שמור אילוץ</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* TEMPLATES MODAL */}
      {isTemplatesModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '600px' }}>
            <div className="flex justify-between items-center" style={{ marginBottom: '1.5rem' }}>
              <h2 style={{ color: 'var(--primary)', margin: 0 }}>ניהול דרישות קבועות</h2>
              <button onClick={() => { setIsTemplatesModalOpen(false); setIsEditingTemplate(false); }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                <X size={24} />
              </button>
            </div>
            
            {!isEditingTemplate ? (
              <>
                <div className="flex justify-between items-center" style={{ marginBottom: '1.5rem' }}>
                  <p style={{ margin: 0, color: 'var(--text-muted)' }}>
                    כאן תוכל להגדיר תבניות קבועות (כמו נהגי פינוי, משימות אחזקה).
                  </p>
                  <button className="btn btn-primary" style={{ padding: '0.5rem 1rem' }} onClick={openNewTemplateForm}>
                    <Plus size={16} /> תבנית חדשה
                  </button>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {templates.length === 0 && <p style={{ color: 'var(--text-muted)' }}>אין תבניות קבועות כרגע.</p>}
                  {templates.map(tpl => (
                    <div key={tpl.id} style={{ padding: '1rem', border: '1px solid var(--text-muted)', borderRadius: 'var(--radius-md)' }}>
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 style={{ margin: '0 0 0.5rem 0', color: 'var(--text-main)' }}>{tpl.title}</h4>
                          <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                            תדירות: {tpl.frequency} | מיקום: {tpl.location} | {tpl.vehicle_type}
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <button 
                            className="btn btn-outline" 
                            style={{ padding: '0.5rem', fontSize: '0.875rem', color: 'var(--text-muted)' }} 
                            onClick={() => { setEditingTemplateData(tpl); setIsEditingTemplate(true); }}
                            title="ערוך תבנית"
                          >
                            <Edit2 size={16} />
                          </button>
                          <button 
                            className="btn btn-outline" 
                            style={{ padding: '0.5rem', fontSize: '0.875rem', color: 'var(--danger)', borderColor: 'var(--danger)' }} 
                            onClick={() => handleDeleteTemplate(tpl.id)}
                            title="מחק תבנית"
                          >
                            <Trash2 size={16} />
                          </button>
                          <button className="btn btn-outline" style={{ padding: '0.5rem', fontSize: '0.875rem' }} onClick={() => { handleActivateTemplate(tpl); setIsTemplatesModalOpen(false); }}>
                            הפעל לשבוע זה
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <form onSubmit={handleSaveTemplate}>
                <h3 style={{ marginBottom: '1rem' }}>{editingTemplateData.id ? 'עריכת תבנית' : 'יצירת תבנית חדשה'}</h3>
                
                <div className="input-group">
                  <label className="input-label">שם המשימה/תבנית</label>
                  <input required type="text" className="input-field" value={editingTemplateData.title} onChange={e => setEditingTemplateData({...editingTemplateData, title: e.target.value})} placeholder="לדוג' נהג פינוי אתר א'" />
                </div>
                
                <div className="grid-cols-2">
                  <div className="input-group">
                    <label className="input-label">תדירות/ימים</label>
                    <input required type="text" className="input-field" value={editingTemplateData.frequency} onChange={e => setEditingTemplateData({...editingTemplateData, frequency: e.target.value})} placeholder="לדוג' כל השבוע / שני-שלישי" />
                  </div>
                  <div className="input-group">
                    <label className="input-label">מיקום/יעד</label>
                    <input type="text" className="input-field" value={editingTemplateData.location} onChange={e => setEditingTemplateData({...editingTemplateData, location: e.target.value})} placeholder="לדוג' אתר 213" />
                  </div>
                </div>

                <div className="input-group">
                  <label className="input-label">סוג רכב מבוקש</label>
                  <select required className="input-field" value={editingTemplateData.vehicle_type} onChange={e => setEditingTemplateData({...editingTemplateData, vehicle_type: e.target.value})}>
                    <option value="">בחר סוג רכב</option>
                    {mockVehicleTypes.map(vt => (
                      <option key={vt} value={vt}>{vt}</option>
                    ))}
                  </select>
                </div>

                <div className="input-group" style={{ flexDirection: 'row', alignItems: 'center', gap: '0.5rem', marginTop: '1rem' }}>
                  <input 
                    type="checkbox" 
                    id="tpl_needs_driver"
                    checked={editingTemplateData.needs_driver} 
                    onChange={e => setEditingTemplateData({...editingTemplateData, needs_driver: e.target.checked})} 
                    style={{ width: '1.25rem', height: '1.25rem' }}
                  />
                  <label htmlFor="tpl_needs_driver" className="input-label" style={{ margin: 0, cursor: 'pointer' }}>
                    נדרש להקצות גם נהג לתבנית זו
                  </label>
                </div>

                <div className="flex justify-end gap-2" style={{ marginTop: '2rem' }}>
                  <button type="button" className="btn btn-outline" onClick={() => setIsEditingTemplate(false)}>ביטול</button>
                  <button type="submit" className="btn btn-primary">שמור תבנית</button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* CANCEL CONSTRAINT WITH REASON MODAL */}
      {isCancelConstraintModalOpen && constraintToCancel && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '450px' }}>
            <div className="flex justify-between items-center" style={{ marginBottom: '1.5rem' }}>
              <h2 style={{ color: 'var(--danger)', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <ShieldAlert size={22} /> ביטול אילוץ נהג ע"י המפקד
              </h2>
              <button onClick={() => setIsCancelConstraintModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleConfirmCancelConstraint}>
              <div style={{ padding: '0.75rem', backgroundColor: 'rgba(239, 68, 68, 0.08)', borderRadius: 'var(--radius-md)', border: '1px solid var(--danger)', marginBottom: '1rem' }}>
                <p style={{ margin: 0, fontSize: '0.875rem', fontWeight: 600 }}>
                  נהג: {constraintToCancel.driverName}
                </p>
                <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.8rem', color: 'var(--text-main)' }}>
                  תאריך האילוץ: {constraintToCancel.date} | סוג: {constraintToCancel.type}
                </p>
              </div>

              <div className="input-group">
                <label className="input-label" style={{ fontWeight: 600 }}>סיבת הביטול (תישלח לנהג בהתראה לטלפון)</label>
                <input 
                  required 
                  type="text" 
                  className="input-field" 
                  placeholder="לדוג' צרכים מבצעיים דחופים / משימת חירום" 
                  value={cancelConstraintReason} 
                  onChange={e => setCancelConstraintReason(e.target.value)} 
                />
              </div>

              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                * עם ביטול האילוץ, תקפוץ לנהג התראה ישירות לטלפון עם סיבת הביטול שהזנת.
              </p>

              <div className="flex justify-end gap-2" style={{ marginTop: '1.5rem' }}>
                <button type="button" className="btn btn-outline" onClick={() => setIsCancelConstraintModalOpen(false)}>ביטול</button>
                <button type="submit" className="btn btn-primary" style={{ backgroundColor: 'var(--danger)', borderColor: 'var(--danger)' }}>
                  אשר ביטול אילוץ והפץ התראה
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* QUICK TASK SPLIT MODAL */}
      {isSplitModalOpen && taskToSplit && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '520px' }}>
            <div className="flex justify-between items-center" style={{ marginBottom: '1.5rem' }}>
              <h2 style={{ color: 'var(--primary)', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Scissors size={22} /> פיצול משימה בין שני נהגים
              </h2>
              <button onClick={() => setIsSplitModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleConfirmSplitModal}>
              <div style={{ padding: '0.85rem', backgroundColor: 'var(--primary-light)', borderRadius: 'var(--radius-md)', marginBottom: '1.25rem' }}>
                <p style={{ margin: 0, fontWeight: 700, color: 'var(--primary)' }}>
                  משימה: {taskToSplit.type}
                </p>
                <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.85rem', color: 'var(--text-main)' }}>
                  <strong>נהג נוכחי (חלק א'):</strong> {taskToSplit.driverName} | <strong>רכב:</strong> {taskToSplit.vehiclePlate}
                </p>
                <p style={{ margin: '0.2rem 0 0 0', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  <strong>זמנים מקוריים:</strong> {taskToSplit.is_all_day ? 'יום שלם' : `${taskToSplit.start_time} - ${taskToSplit.end_time}`}
                </p>
              </div>

              {/* Split Time Selection */}
              <div style={{ marginBottom: '1.25rem' }}>
                <AnalogTimePicker 
                  label="שעת פיצול המשמרת (החלפה בין הנהגים)"
                  value={splitModalData.splitTime}
                  onChange={val => setSplitModalData({...splitModalData, splitTime: val})}
                />
              </div>

              <div style={{ borderTop: '1px solid var(--text-muted)', paddingTop: '1rem', marginTop: '1rem' }}>
                <h4 style={{ margin: '0 0 0.75rem 0', color: 'var(--primary)' }}>פרטי הנהג השני (חלק ב' - לאחר שעת הפיצול)</h4>
                
                <div className="input-group">
                  <label className="input-label">בחר נהג שני</label>
                  <select 
                    required 
                    className="input-field" 
                    value={splitModalData.driverUidB} 
                    onChange={e => setSplitModalData({...splitModalData, driverUidB: e.target.value})}
                  >
                    <option value="">- בחר נהג שני -</option>
                    <optgroup label="נהגי הסוללה">
                      {driversList.filter(d => d.uid !== taskToSplit.driverUid).map(d => (
                        <option key={d.uid} value={d.uid}>{d.name} {d.is_mission_commander ? '(מפקד משימה)' : ''}</option>
                      ))}
                    </optgroup>
                    <optgroup label="נהג חיצוני">
                      <option value="EXTERNAL_DRIVER_CUSTOM">➕ נהג חיצוני (חד פעמי / ידנית)...</option>
                    </optgroup>
                  </select>
                </div>

                {splitModalData.driverUidB === 'EXTERNAL_DRIVER_CUSTOM' && (
                  <div className="input-group animate-fade-in" style={{ backgroundColor: 'rgba(16, 185, 129, 0.05)', padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--success)', marginBottom: '1rem' }}>
                    <label className="input-label" style={{ color: 'var(--success)' }}>שם נהג שני חיצוני</label>
                    <input 
                      required 
                      type="text" 
                      className="input-field" 
                      value={splitModalData.customDriverNameB} 
                      onChange={e => setSplitModalData({...splitModalData, customDriverNameB: e.target.value})} 
                      placeholder="שם הנהג החיצוני..." 
                    />
                  </div>
                )}

                <div className="input-group">
                  <label className="input-label">בחר רכב לנהג השני (ברירת מחדל: אותו רכב)</label>
                  <select 
                    className="input-field" 
                    value={splitModalData.vehicleIdB} 
                    onChange={e => setSplitModalData({...splitModalData, vehicleIdB: e.target.value})}
                  >
                    <option value="">אותו רכב ({taskToSplit.vehiclePlate})</option>
                    <optgroup label="רכבי הסוללה">
                      {mockVehicles.map(v => (
                        <option key={v.id} value={v.id}>{v.plate_number} | {v.type}</option>
                      ))}
                    </optgroup>
                    <optgroup label="אפשרויות נוספות">
                      <option value="EXTERNAL_CUSTOM">➕ רכב חיצוני / מושאל...</option>
                    </optgroup>
                  </select>
                </div>

                {splitModalData.vehicleIdB === 'EXTERNAL_CUSTOM' && (
                  <div className="input-group animate-fade-in" style={{ backgroundColor: 'rgba(59, 130, 246, 0.05)', padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--primary-light)' }}>
                    <label className="input-label" style={{ color: 'var(--primary)' }}>פרטי רכב חיצוני שני</label>
                    <input 
                      required 
                      type="text" 
                      className="input-field" 
                      value={splitModalData.customVehiclePlateB} 
                      onChange={e => setSplitModalData({...splitModalData, customVehiclePlateB: e.target.value})} 
                      placeholder="לדוג' רכב שכור / חלופי" 
                    />
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2" style={{ marginTop: '1.5rem' }}>
                <button type="button" className="btn btn-outline" onClick={() => setIsSplitModalOpen(false)}>ביטול</button>
                <button type="submit" className="btn btn-primary">
                  <Scissors size={16} /> אשר פיצול משימה
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* VEHICLE CONFLICT RESOLUTION MODAL */}
      {isVehicleConflictModalOpen && vehicleConflictData && (
        <div className="modal-overlay" style={{ zIndex: 120 }}>
          <div className="modal-content animate-fade-in" style={{ maxWidth: '620px', borderTop: '5px solid var(--warning)' }}>
            
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', borderBottom: '1px solid var(--text-muted)', paddingBottom: '0.75rem' }}>
              <h2 style={{ margin: 0, color: 'var(--warning)', fontSize: '1.35rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <AlertTriangle size={24} color="var(--warning)" /> התנגשות בשיבוץ רכב ({vehicleConflictData.vehiclePlate})
              </h2>
              <button onClick={() => setIsVehicleConflictModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                <X size={24} />
              </button>
            </div>

            <div style={{ padding: '0.75rem', backgroundColor: 'rgba(245, 158, 11, 0.1)', borderRadius: 'var(--radius-md)', marginBottom: '1.25rem', border: '1px solid var(--warning)' }}>
              <p style={{ margin: 0, fontWeight: 700, color: 'var(--text-main)', fontSize: '0.9rem' }}>
                ⚠️ הרכב <u>{vehicleConflictData.vehiclePlate}</u> כבר משובץ למשימה חופפת באותו הזמן.
              </p>
              <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                בחר כיצד ברצונך לתעדף את הרכב בין שתי המשימות, או אשר שיבוץ כפול במידה והמשימות אינן מתנגשות.
              </p>
            </div>

            {/* Side-by-Side Tasks Details */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
              
              {/* Conflicting Existing Task */}
              <div style={{ padding: '0.85rem', backgroundColor: 'var(--surface)', border: '1px solid var(--danger)', borderRadius: 'var(--radius-md)' }}>
                <h4 style={{ margin: '0 0 0.5rem 0', color: 'var(--danger)', fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  📌 1. משימה קיימת במערכת
                </h4>
                <p style={{ margin: '0.2rem 0', fontSize: '0.85rem' }}><strong>סוג:</strong> {vehicleConflictData.conflictingTask.type}</p>
                <p style={{ margin: '0.2rem 0', fontSize: '0.85rem' }}><strong>נהג:</strong> {vehicleConflictData.conflictingTask.driverName}</p>
                <p style={{ margin: '0.2rem 0', fontSize: '0.85rem' }}><strong>זמן:</strong> {vehicleConflictData.conflictingTask.date} ({vehicleConflictData.conflictingTask.start_time} - {vehicleConflictData.conflictingTask.end_time})</p>
              </div>

              {/* New Task to be Assigned */}
              <div style={{ padding: '0.85rem', backgroundColor: 'var(--primary-light)', border: '1px solid var(--primary)', borderRadius: 'var(--radius-md)' }}>
                <h4 style={{ margin: '0 0 0.5rem 0', color: 'var(--primary)', fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  ⭐ 2. משימה חדשה לשיבוץ
                </h4>
                <p style={{ margin: '0.2rem 0', fontSize: '0.85rem' }}><strong>סוג:</strong> {vehicleConflictData.createdItems[0]?.type}</p>
                <p style={{ margin: '0.2rem 0', fontSize: '0.85rem' }}><strong>נהג:</strong> {vehicleConflictData.createdItems[0]?.driverName}</p>
                <p style={{ margin: '0.2rem 0', fontSize: '0.85rem' }}><strong>זמן:</strong> {vehicleConflictData.createdItems[0]?.date} ({vehicleConflictData.createdItems[0]?.start_time} - {vehicleConflictData.createdItems[0]?.end_time})</p>
              </div>

            </div>

            {/* 3 Resolution Options */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              
              <button 
                type="button"
                className="btn btn-primary" 
                style={{ width: '100%', justifyContent: 'flex-start', padding: '0.85rem 1rem', textAlign: 'right', gap: '0.6rem' }}
                onClick={handlePrioritizeNewTask}
              >
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>⭐ 1. תעדף את המשימה החדשה</div>
                  <div style={{ fontSize: '0.8rem', opacity: 0.9 }}>שבץ את הרכב למשימה החדשה, והסר אותו מהמשימה הקיימת (תהיה ללא רכב).</div>
                </div>
              </button>

              <button 
                type="button"
                className="btn btn-outline" 
                style={{ width: '100%', justifyContent: 'flex-start', padding: '0.85rem 1rem', textAlign: 'right', gap: '0.6rem' }}
                onClick={handlePrioritizeExistingTask}
              >
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--text-main)' }}>📌 2. תעדף את המשימה הקיימת</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>שמור את הרכב למשימה הקיימת, ושבץ את המשימה החדשה ללא רכב.</div>
                </div>
              </button>

              <button 
                type="button"
                className="btn btn-outline" 
                style={{ width: '100%', justifyContent: 'flex-start', padding: '0.85rem 1rem', textAlign: 'right', gap: '0.6rem', borderColor: 'var(--success)', color: 'var(--success)' }}
                onClick={handleAllowNonConflictingOverlap}
              >
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>🤝 3. המשימות אינן מתנגשות (אשר שיבוץ חופף)</div>
                  <div style={{ fontSize: '0.8rem', opacity: 0.95 }}>הרשאה כפולה: אשר לשני הנהגים להשתמש ברכב באותן השעות (לדוג' נסיעה משותפת/סבב).</div>
                </div>
              </button>

            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1.25rem' }}>
              <button className="btn btn-outline" onClick={() => setIsVehicleConflictModalOpen(false)}>ביטול שיבוץ</button>
            </div>

          </div>
        </div>
      )}

      {/* CANCEL TASK WITH REASON CONFIRMATION MODAL */}
      {isCancelTaskModalOpen && taskToCancel && (
        <div className="modal-overlay" style={{ zIndex: 125 }}>
          <div className="modal-content animate-fade-in" style={{ maxWidth: '520px', borderTop: '5px solid var(--danger)' }}>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', borderBottom: '1px solid var(--text-muted)', paddingBottom: '0.75rem' }}>
              <h2 style={{ margin: 0, color: 'var(--danger)', fontSize: '1.3rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Trash2 size={24} color="var(--danger)" /> אישור ביטול / מחיקת משימה
              </h2>
              <button onClick={() => setIsCancelTaskModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                <X size={24} />
              </button>
            </div>

            <p style={{ margin: '0 0 1rem 0', fontWeight: 600, color: 'var(--text-main)' }}>
              האם אתה בטוח שברצונך לבטל ולהסיר את המשימה הבאה מסידור העבודה?
            </p>

            <div style={{ padding: '0.85rem', backgroundColor: 'rgba(239, 68, 68, 0.08)', borderRadius: 'var(--radius-md)', marginBottom: '1.25rem', border: '1px solid rgba(239, 68, 68, 0.3)' }}>
              <p style={{ margin: '0.2rem 0', fontSize: '0.85rem' }}><strong>סוג משימה:</strong> {taskToCancel.type}</p>
              <p style={{ margin: '0.2rem 0', fontSize: '0.85rem' }}><strong>נהג:</strong> {taskToCancel.driverName || 'טרם שובץ'}</p>
              <p style={{ margin: '0.2rem 0', fontSize: '0.85rem' }}><strong>רכב:</strong> {taskToCancel.vehiclePlate || 'טרם שובץ'}</p>
              <p style={{ margin: '0.2rem 0', fontSize: '0.85rem' }}><strong>זמן:</strong> {taskToCancel.date} ({taskToCancel.start_time || '00:00'} - {taskToCancel.end_time || '23:59'})</p>
            </div>

            <form onSubmit={handleConfirmCancelTask}>
              <div className="input-group">
                <label className="input-label" style={{ fontWeight: 700, color: 'var(--danger)' }}>
                  נימוק / סיבת הביטול (חובה)*
                </label>
                <textarea
                  required
                  rows={3}
                  className="input-field"
                  value={cancelTaskReason}
                  onChange={e => setCancelTaskReason(e.target.value)}
                  placeholder="פרט כאן מדוע המשימה מבוטלת (לדוגמה: שינוי תכנון מבצעי, חוסר ברכב שמיש, ביטול ע&quot;י הדורש...)"
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
                <button type="button" className="btn btn-outline" onClick={() => setIsCancelTaskModalOpen(false)}>
                  ביטול (חזור)
                </button>
                <button type="submit" className="btn btn-primary" style={{ backgroundColor: 'var(--danger)' }}>
                  <Trash2 size={16} /> אישור מחיקת המשימה
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
}
