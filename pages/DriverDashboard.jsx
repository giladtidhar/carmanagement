import React, { useState, useMemo } from 'react';
import { Car, Clock, ShieldAlert, CalendarX, Plus, Trash2, X, Award, Calendar, Grid, List, CheckCircle2, AlertCircle, FileCheck, ShieldCheck, Star, Check, ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { mockConstraints, mockConstraintTypes, mockVehicleTypes, mockPendingCertRequests, mockDrivers, mockFeedbacks, getDriverWeightedRating } from '../lib/mockData';
import { getDatesInRange } from '../lib/timeUtils';
import AnalogTimePicker from '../components/AnalogTimePicker';
import BriefingModal from '../components/BriefingModal';
import FeedbackModal from '../components/FeedbackModal';

export default function DriverDashboard() {
  const { currentUser, customTitles, updateTitle, activeEnvironment } = useAuth();
  const isDeveloper = currentUser?.role === 'developer';

  // Modals state
  const [isMileageModalOpen, setIsMileageModalOpen] = useState(false);
  const [isMaintenanceModalOpen, setIsMaintenanceModalOpen] = useState(false);
  const [isConstraintModalOpen, setIsConstraintModalOpen] = useState(false);
  const [isCertModalOpen, setIsCertModalOpen] = useState(false);

  // New Battalion 66 Briefing & Feedback Modals State
  const [isBriefingModalOpen, setIsBriefingModalOpen] = useState(false);
  const [isFeedbackModalOpen, setIsFeedbackModalOpen] = useState(false);
  const [activeTaskForModal, setActiveTaskForModal] = useState(null);
  const [completedTaskIds, setCompletedTaskIds] = useState([]);
  const [startedTaskIds, setStartedTaskIds] = useState([]);

  const [mileage, setMileage] = useState('');
  const [nextMaintenanceDate, setNextMaintenanceDate] = useState('');
  const [customConstraintType, setCustomConstraintType] = useState('');
  
  // Schedule View Mode for Driver: 'calendar' | 'list'
  const [scheduleViewMode, setScheduleViewMode] = useState('calendar');

  // Certifications state
  const driverProfile = mockDrivers.find(d => d.uid === (currentUser?.uid || 'user123')) || mockDrivers[0];
  const [driverCerts, setDriverCerts] = useState(driverProfile.certified_vehicles || []);
  const [pendingCerts, setPendingCerts] = useState(
    mockPendingCertRequests.filter(r => r.driverUid === (currentUser?.uid || 'user123'))
  );
  const [selectedNewCertVehicle, setSelectedNewCertVehicle] = useState('');
  const [certNotes, setCertNotes] = useState('');

  // Approved Feedbacks for Driver (Only show feedbacks approved by Commander!)
  const approvedDriverFeedbacks = useMemo(() => {
    return mockFeedbacks.filter(f => f.driverUid === (currentUser?.uid || 'user123') && f.is_approved_by_commander === true);
  }, [currentUser, completedTaskIds]);

  const driverWeightedRating = useMemo(() => {
    return getDriverWeightedRating(currentUser?.uid || 'user123', true); // isDriverView = true
  }, [currentUser, approvedDriverFeedbacks]);

  // Constraints state
  const [driverConstraints, setDriverConstraints] = useState(
    mockConstraints.filter(c => c.driverUid === (currentUser?.uid || 'user123'))
  );
  
  const [newConstraint, setNewConstraint] = useState({
    from_date: '',
    to_date: '',
    is_all_day: true,
    start_time: '08:00',
    end_time: '17:00',
    type: 'חופשה',
    reason: ''
  });
  
  // Current Assignment example
  const [currentAssignment] = useState({
    vehicle: '123-45-678 (יונדאי איוניק)',
    date: 'היום, 10:00 - 16:00',
    type: 'משימת טיפול תקופתי',
    isMaintenance: true
  });

  // Week days for calendar grid view
  const driverWeekDays = [
    { dayName: 'ראשון', date: '2026-07-26' },
    { dayName: 'שני', date: '2026-07-27' },
    { dayName: 'שלישי', date: '2026-07-28' },
    { dayName: 'רביעי', date: '2026-07-29' },
    { dayName: 'חמישי', date: '2026-07-30' },
    { dayName: 'שישי', date: '2026-07-31' },
    { dayName: 'שבת', date: '2026-08-01' }
  ];

  // Assigned items mock for driver calendar
  const [driverAssignments] = useState([
    { id: 'da1', date: '2026-07-26', time: '08:00-12:00', type: 'הפניה רפואית בבוקר', vehicle: '123-45-678' },
    { id: 'da2', date: '2026-07-26', time: '13:00-15:00', type: 'נהג פינוי למטווחים', vehicle: '123-45-678' },
    { id: 'da3', date: '2026-07-27', time: '08:00-16:00', type: '🚗 נסיעת הסמכה לרכב משאית', vehicle: '153-930 (משאית)', isQualificationDrive: true, vehicleType: 'משאית' },
    { id: 'da4', date: '2026-07-28', time: '08:00-17:00', type: 'סיור גדר', vehicle: '149-699' }
  ]);

  // Driver Assignments List Table Sort & Filter State
  const [driverAssignSortConfig, setDriverAssignSortConfig] = useState({ key: 'date', direction: 'asc' });
  const [driverAssignFilters, setDriverAssignFilters] = useState({ search: '', vehicle: '', taskType: '' });

  const handleDriverAssignSort = (key) => {
    setDriverAssignSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  const filteredAndSortedDriverAssignments = useMemo(() => {
    return driverAssignments
      .filter(a => {
        if (driverAssignFilters.search && !a.date.includes(driverAssignFilters.search) && !a.type.includes(driverAssignFilters.search)) return false;
        if (driverAssignFilters.vehicle && !a.vehicle.includes(driverAssignFilters.vehicle)) return false;
        if (driverAssignFilters.taskType && !a.type.includes(driverAssignFilters.taskType)) return false;
        return true;
      })
      .sort((a, b) => {
        let aVal = a[driverAssignSortConfig.key] || '';
        let bVal = b[driverAssignSortConfig.key] || '';
        if (aVal < bVal) return driverAssignSortConfig.direction === 'asc' ? -1 : 1;
        if (aVal > bVal) return driverAssignSortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      });
  }, [driverAssignments, driverAssignFilters, driverAssignSortConfig]);

  // Driver Constraints Table Sort & Filter State
  const [driverConstSortConfig, setDriverConstSortConfig] = useState({ key: 'date', direction: 'asc' });
  const [driverConstFilters, setDriverConstFilters] = useState({ search: '', type: '' });

  const handleDriverConstSort = (key) => {
    setDriverConstSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  const filteredAndSortedDriverConstraints = useMemo(() => {
    return driverConstraints
      .filter(c => {
        if (driverConstFilters.search && !c.date.includes(driverConstFilters.search) && !(c.reason || '').includes(driverConstFilters.search)) return false;
        if (driverConstFilters.type && c.type !== driverConstFilters.type) return false;
        return true;
      })
      .sort((a, b) => {
        let aVal = a[driverConstSortConfig.key] || '';
        let bVal = b[driverConstSortConfig.key] || '';
        if (aVal < bVal) return driverConstSortConfig.direction === 'asc' ? -1 : 1;
        if (aVal > bVal) return driverConstSortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      });
  }, [driverConstraints, driverConstFilters, driverConstSortConfig]);

  const handleReportMileage = (e) => {
    e.preventDefault();
    alert(`קילומטראז' דווח בהצלחה: ${mileage}`);
    setIsMileageModalOpen(false);
    setMileage('');
  };

  const handleMaintenanceValidation = (e) => {
    e.preventDefault();
    alert(`תאריך טיפול הבא נשלח לאישור מפקד: ${nextMaintenanceDate}`);
    setIsMaintenanceModalOpen(false);
    setNextMaintenanceDate('');
  };

  // Check Monday 13:00 Deadline for Constraints
  const isPastConstraintDeadline = () => {
    const today = new Date();
    const currentDay = today.getDay(); // 0 = Sun, 1 = Mon...
    const currentHour = today.getHours();
    
    if (currentDay > 1 || (currentDay === 1 && currentHour >= 13)) {
      return true;
    }
    return false;
  };

  const handleAddConstraint = (e) => {
    e.preventDefault();
    const dates = getDatesInRange(newConstraint.from_date, newConstraint.to_date || newConstraint.from_date);
    const rawType = newConstraint.type === 'אחר' ? (customConstraintType || 'אחר') : newConstraint.type;
    
    const isLate = isPastConstraintDeadline();
    const finalStatusType = isLate ? `${rawType} (חריג - ממתין לאישור מפקד מיוחד)` : rawType;

    const newItems = dates.map(d => ({
      id: 'c' + Math.random().toString(36).substr(2, 9),
      driverUid: currentUser?.uid || 'user123',
      driverName: currentUser?.name || 'דני נהג',
      date: d,
      from_date: newConstraint.from_date,
      to_date: newConstraint.to_date || newConstraint.from_date,
      is_all_day: newConstraint.is_all_day,
      start_time: newConstraint.is_all_day ? '00:00' : newConstraint.start_time,
      end_time: newConstraint.is_all_day ? '23:59' : newConstraint.end_time,
      type: finalStatusType,
      reason: newConstraint.reason,
      isExceptional: isLate
    }));
    
    mockConstraints.push(...newItems);
    setDriverConstraints([...driverConstraints, ...newItems]);
    setIsConstraintModalOpen(false);

    if (isLate) {
      alert('⚠️ האילוץ הוגש לאחר הדד-ליין (יום שני בשעה 13:00)!\n\nהאילוץ סומן כחריג ונשלח לאישור מפקד מיוחד.');
    } else {
      alert('✅ האילוץ נרשם בהצלחה.');
    }

    setNewConstraint({ from_date: '', to_date: '', is_all_day: true, start_time: '08:00', end_time: '17:00', type: 'חופשה', reason: '' });
    setCustomConstraintType('');
  };

  const handleDeleteConstraint = (id) => {
    const idx = mockConstraints.findIndex(c => c.id === id);
    if (idx > -1) mockConstraints.splice(idx, 1);
    setDriverConstraints(driverConstraints.filter(c => c.id !== id));
  };

  // Submit Completed Qualification Drive for Certification
  const handleRequestCertification = (e) => {
    e.preventDefault();
    if (!selectedNewCertVehicle) return;

    if (driverCerts.includes(selectedNewCertVehicle)) {
      alert('אתה כבר מוסמך לסוג רכב זה!');
      return;
    }

    const newReq = {
      id: 'cert_req' + Math.random().toString(36).substr(2, 9),
      driverUid: currentUser?.uid || 'user123',
      driverName: currentUser?.name || 'דני נהג',
      vehicle_type: selectedNewCertVehicle,
      requested_date: new Date().toISOString().split('T')[0],
      source: 'דיווח ביצוע הסמכה',
      notes: certNotes || 'בוצעה הסמכה בהצלחה',
      status: 'ממתין לאישור מפקד'
    };

    mockPendingCertRequests.push(newReq);
    setPendingCerts([...pendingCerts, newReq]);
    setIsCertModalOpen(false);
    setSelectedNewCertVehicle('');
    setCertNotes('');
    alert(`✅ הדיווח על ביצוע הסמכה לרכב ${selectedNewCertVehicle} נשלח בהצלחה! הבקשה להוספת הרכב במעקב ההסמכות הועברה לאישור מפקד.`);
  };

  // Quick report from qualification drive card
  const handleQuickReportQualification = (vType) => {
    setSelectedNewCertVehicle(vType);
    setIsCertModalOpen(true);
  };

  return (
    <div className="container animate-fade-in">
      <div className="header">
        <div>
          <h1 style={{ color: 'var(--primary)', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            {customTitles?.driverDashboardTitle || 'דשבורד נהג סוללה'} - {currentUser?.name || 'דני נהג'}
            {isDeveloper && (
              <button 
                onClick={() => {
                  const nt = prompt('ערוך כותרת דשבורד נהג:', customTitles?.driverDashboardTitle);
                  if (nt !== null) updateTitle('driverDashboardTitle', nt);
                }} 
                style={{ background: 'none', border: 'none', cursor: 'pointer', opacity: 0.6 }}
              >
                ✏️
              </button>
            )}
          </h1>
          <p style={{ color: 'var(--text-muted)', margin: '0.25rem 0 0 0', fontSize: '0.875rem' }}>
            אזור נהג - ניהול משמרות, לוח שנה שבועי, אילוצים ומעקב הסמכות רכב
          </p>
        </div>
      </div>
      
      {/* Upper Grid: Current Task + Certifications */}
      <div className="grid grid-cols-2" style={{ gap: '1.5rem', marginBottom: '2rem' }}>
        
        {/* Card 1: Current Task & Maintenance */}
        <div className="card">
          <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Car size={20} color="var(--primary)" />
            המשימה הנוכחית שלי
          </h3>
          <div style={{ padding: '1rem', backgroundColor: 'var(--primary-light)', borderRadius: 'var(--radius-md)' }}>
            <p><strong>רכב:</strong> {currentAssignment.vehicle}</p>
            <p><strong>זמנים:</strong> {currentAssignment.date}</p>
            <p><strong>סוג משימה:</strong> {currentAssignment.type}</p>
            <p><strong>🗺️ מסלול (קוד רם):</strong> {currentAssignment.ram_code_route || 'חצרים - 102 - מחנה נתן - 405 - סוללת בז טורף'}</p>
            
            {startedTaskIds.includes('curr') && !completedTaskIds.includes('curr') && (
              <span className="badge badge-success" style={{ marginTop: '0.5rem', display: 'inline-flex', gap: '0.25rem' }}>
                🟢 בתנועה (דגשי גדוד 66 אושרו)
              </span>
            )}
            {completedTaskIds.includes('curr') && (
              <span className="badge badge-primary" style={{ marginTop: '0.5rem', display: 'inline-flex', gap: '0.25rem' }}>
                ✅ המשימה הושלמה ונשלח משוב
              </span>
            )}
          </div>
          
          <div style={{ marginTop: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button 
                type="button"
                className="btn btn-primary" 
                style={{ flex: 1, backgroundColor: 'var(--primary)', gap: '0.35rem' }} 
                onClick={() => { setActiveTaskForModal({ id: 'curr', ...currentAssignment }); setIsBriefingModalOpen(true); }}
              >
                <ShieldCheck size={16} /> ▶️ התחל משימה (דגשי גדוד 66)
              </button>
              <button 
                type="button"
                className="btn btn-outline" 
                style={{ flex: 1, borderColor: '#F59E0B', color: '#F59E0B', gap: '0.35rem' }} 
                onClick={() => { setActiveTaskForModal({ id: 'curr', driverUid: currentUser?.uid || 'user123', driverName: currentUser?.name || 'דני נהג', ...currentAssignment }); setIsFeedbackModalOpen(true); }}
              >
                <Star size={16} /> 🏁 סיום משימה ומשוב
              </button>
            </div>

            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button className="btn btn-outline" style={{ flex: 1, fontSize: '0.8rem' }} onClick={() => setIsMileageModalOpen(true)}>
                דיווח קילומטראז'
              </button>
              {currentAssignment.isMaintenance && (
                <button className="btn btn-outline" style={{ borderColor: 'var(--warning)', color: 'var(--warning)', flex: 1, fontSize: '0.8rem' }} onClick={() => setIsMaintenanceModalOpen(true)}>
                  תאריך טיפול הבא
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Card 2: Driver Certifications Tracking */}
        <div className="card">
          <div className="flex justify-between items-center" style={{ marginBottom: '1rem' }}>
            <div>
              <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Award size={20} color="var(--primary)" />
                מעקב הסמכות הרכב שלי
              </h3>
              <p style={{ margin: '0.2rem 0 0 0', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                לאחר ביצוע הסמכה, מדווחים כאן להוספת הרכב להסמכות (באישור מפקד)
              </p>
            </div>
            <button className="btn btn-outline" style={{ padding: '0.35rem 0.75rem', fontSize: '0.75rem' }} onClick={() => setIsCertModalOpen(true)}>
              <FileCheck size={14} /> דיווח ביצוע הסמכה
            </button>
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', margin: '0 0 0.5rem 0' }}>סוגי רכבים מאושרים במעקב:</p>
            <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
              {driverCerts.map(c => (
                <span key={c} className="badge badge-success" style={{ gap: '0.2rem' }}>
                  <CheckCircle2 size={12} /> {c}
                </span>
              ))}
            </div>
          </div>

          {pendingCerts.length > 0 && (
            <div style={{ padding: '0.75rem', backgroundColor: 'rgba(245, 158, 11, 0.08)', borderRadius: 'var(--radius-md)', border: '1px solid var(--warning)' }}>
              <p style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--warning)', margin: '0 0 0.25rem 0', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <Clock size={12} /> דיווחי הסמכות שממתינים לאישור מפקד להוספה להסמכות:
              </p>
              <div style={{ display: 'flex', gap: '0.3rem', flexWrap: 'wrap' }}>
                {pendingCerts.map(pc => (
                  <span key={pc.id} className="badge badge-warning" style={{ fontSize: '0.75rem' }}>
                    {pc.vehicle_type} - ⏳ ממתין לאישור מפקד
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

      </div>

      {/* Driver Weekly Schedule: Calendar vs List View */}
      <div className="card" style={{ marginBottom: '2rem' }}>
        <div className="flex justify-between items-center" style={{ marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Clock size={20} color="var(--primary)" />
              לוח עבודה שבועי קדימה
            </h3>
            <p style={{ margin: '0.25rem 0 0 0', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
              צפה בשיבוצים ובמשימות שלך בתצוגת לוח שנה או ברשימה
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', backgroundColor: 'var(--background)', padding: '0.25rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--text-muted)' }}>
            <button 
              className={`btn ${scheduleViewMode === 'calendar' ? 'btn-primary' : 'btn-outline'}`} 
              style={{ padding: '0.35rem 0.75rem', fontSize: '0.875rem', border: 'none' }}
              onClick={() => setScheduleViewMode('calendar')}
            >
              <Grid size={16} /> לוח שנה (Grid)
            </button>
            <button 
              className={`btn ${scheduleViewMode === 'list' ? 'btn-primary' : 'btn-outline'}`} 
              style={{ padding: '0.35rem 0.75rem', fontSize: '0.875rem', border: 'none' }}
              onClick={() => setScheduleViewMode('list')}
            >
              <List size={16} /> תצוגת רשימה
            </button>
          </div>
        </div>

        {/* CALENDAR GRID VIEW */}
        {scheduleViewMode === 'calendar' ? (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'center', minWidth: '750px' }}>
              <thead>
                <tr style={{ backgroundColor: 'var(--primary-light)', color: 'var(--primary)' }}>
                  {driverWeekDays.map(wd => (
                    <th key={wd.date} style={{ padding: '0.75rem 0.5rem', border: '1px solid rgba(0,0,0,0.08)', width: '14.28%' }}>
                      <div style={{ fontWeight: 700 }}>{wd.dayName}</div>
                      <div style={{ fontSize: '0.75rem', fontWeight: 400 }}>{wd.date.split('-').slice(1).reverse().join('/')}</div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  {driverWeekDays.map(wd => {
                    const dayAssigns = driverAssignments.filter(a => a.date === wd.date);
                    const dayConsts = driverConstraints.filter(c => c.date === wd.date);

                    return (
                      <td key={wd.date} style={{ padding: '0.5rem', border: '1px solid rgba(0,0,0,0.08)', verticalAlign: 'top', minHeight: '120px', backgroundColor: 'var(--surface)' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', minHeight: '100px' }}>
                          
                          {/* Constraints */}
                          {dayConsts.map(c => (
                            <div key={c.id} className="badge badge-danger" style={{ padding: '0.4rem 0.3rem', fontSize: '0.7rem', whiteSpace: 'normal', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                              <span>🚫 {c.type}</span>
                              <span style={{ fontSize: '0.65rem', opacity: 0.9 }}>{c.is_all_day ? 'יום שלם' : `${c.start_time}-${c.end_time}`}</span>
                            </div>
                          ))}

                          {/* Assignments */}
                          {dayAssigns.map(a => (
                            <div key={a.id} className="badge badge-success" style={{ padding: '0.4rem 0.3rem', fontSize: '0.7rem', whiteSpace: 'normal', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                              <span style={{ fontWeight: 700 }}>🚗 {a.vehicle}</span>
                              <span>{a.type}</span>
                              <span style={{ fontSize: '0.65rem' }}>⏰ {a.time}</span>
                              {a.isQualificationDrive && (
                                <button 
                                  className="btn btn-outline" 
                                  style={{ padding: '0.1rem 0.3rem', fontSize: '0.65rem', marginTop: '0.2rem', color: 'var(--primary)', borderColor: 'var(--primary)', backgroundColor: 'var(--card)' }}
                                  onClick={() => handleQuickReportQualification(a.vehicleType)}
                                  title="לחץ לדיווח ביצוע הנסיעה להוספת הרכב במעקב ההסמכות"
                                >
                                  🎓 דווח ביצוע למפקד
                                </button>
                              )}
                            </div>
                          ))}

                          {dayAssigns.length === 0 && dayConsts.length === 0 && (
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 'auto', marginBottom: 'auto' }}>
                              חופשי / זמין
                            </span>
                          )}

                        </div>
                      </td>
                    );
                  })}
                </tr>
              </tbody>
            </table>
          </div>
        ) : (
          /* LIST VIEW */
          <div style={{ overflowX: 'auto' }}>
            {(driverAssignFilters.search || driverAssignFilters.vehicle || driverAssignFilters.taskType) && (
              <div style={{ marginBottom: '0.5rem', display: 'flex', justifyContent: 'flex-end' }}>
                <button 
                  className="btn btn-outline" 
                  style={{ padding: '0.2rem 0.6rem', fontSize: '0.75rem', color: 'var(--danger)', borderColor: 'var(--danger)' }}
                  onClick={() => setDriverAssignFilters({ search: '', vehicle: '', taskType: '' })}
                >
                  <X size={12} /> איפוס מסננים
                </button>
              </div>
            )}
            <table style={{ width: '100%', textAlign: 'right', borderCollapse: 'collapse' }}>
              <thead>
                {/* Sort Header */}
                <tr style={{ borderBottom: '1px solid var(--text-muted)', color: 'var(--primary)', backgroundColor: 'var(--primary-light)' }}>
                  <th style={{ padding: '0.5rem' }}>יום</th>
                  <th style={{ padding: '0.5rem', cursor: 'pointer', userSelect: 'none' }} onClick={() => handleDriverAssignSort('date')}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      תאריך
                      {driverAssignSortConfig.key === 'date' ? (driverAssignSortConfig.direction === 'asc' ? <ArrowUp size={14} /> : <ArrowDown size={14} />) : <ArrowUpDown size={14} style={{ opacity: 0.4 }} />}
                    </div>
                  </th>
                  <th style={{ padding: '0.5rem' }}>שעות</th>
                  <th style={{ padding: '0.5rem', cursor: 'pointer', userSelect: 'none' }} onClick={() => handleDriverAssignSort('vehicle')}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      רכב משובץ
                      {driverAssignSortConfig.key === 'vehicle' ? (driverAssignSortConfig.direction === 'asc' ? <ArrowUp size={14} /> : <ArrowDown size={14} />) : <ArrowUpDown size={14} style={{ opacity: 0.4 }} />}
                    </div>
                  </th>
                  <th style={{ padding: '0.5rem', cursor: 'pointer', userSelect: 'none' }} onClick={() => handleDriverAssignSort('type')}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      סוג משימה
                      {driverAssignSortConfig.key === 'type' ? (driverAssignSortConfig.direction === 'asc' ? <ArrowUp size={14} /> : <ArrowDown size={14} />) : <ArrowUpDown size={14} style={{ opacity: 0.4 }} />}
                    </div>
                  </th>
                  <th style={{ padding: '0.5rem' }}>פעולות הסמכה</th>
                </tr>

                {/* Filter Row */}
                <tr style={{ borderBottom: '2px solid var(--primary-light)', backgroundColor: 'var(--surface)' }}>
                  <th style={{ padding: '0.3rem 0.5rem' }}></th>
                  <th style={{ padding: '0.3rem 0.5rem' }}>
                    <input 
                      type="text" 
                      className="input-field" 
                      style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }} 
                      placeholder="חפש תאריך..." 
                      value={driverAssignFilters.search}
                      onChange={e => setDriverAssignFilters({...driverAssignFilters, search: e.target.value})}
                    />
                  </th>
                  <th style={{ padding: '0.3rem 0.5rem' }}></th>
                  <th style={{ padding: '0.3rem 0.5rem' }}>
                    <input 
                      type="text" 
                      className="input-field" 
                      style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }} 
                      placeholder="חפש רכב..." 
                      value={driverAssignFilters.vehicle}
                      onChange={e => setDriverAssignFilters({...driverAssignFilters, vehicle: e.target.value})}
                    />
                  </th>
                  <th style={{ padding: '0.3rem 0.5rem' }}>
                    <input 
                      type="text" 
                      className="input-field" 
                      style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }} 
                      placeholder="חפש משימה..." 
                      value={driverAssignFilters.taskType}
                      onChange={e => setDriverAssignFilters({...driverAssignFilters, taskType: e.target.value})}
                    />
                  </th>
                  <th style={{ padding: '0.3rem 0.5rem' }}></th>
                </tr>
              </thead>
              <tbody>
                {filteredAndSortedDriverAssignments.map(a => (
                  <tr key={a.id} style={{ borderBottom: '1px solid var(--text-muted)' }}>
                    <td style={{ padding: '0.75rem 0.5rem', fontWeight: 600 }}>
                      {driverWeekDays.find(wd => wd.date === a.date)?.dayName || 'יום'}
                    </td>
                    <td style={{ padding: '0.75rem 0.5rem' }}>{a.date.split('-').reverse().join('/')}</td>
                    <td style={{ padding: '0.75rem 0.5rem' }}>{a.time}</td>
                    <td style={{ padding: '0.75rem 0.5rem', fontWeight: 600 }}>{a.vehicle}</td>
                    <td style={{ padding: '0.75rem 0.5rem' }}>
                      <span className="badge badge-success">{a.type}</span>
                    </td>
                    <td style={{ padding: '0.75rem 0.5rem' }}>
                      {a.isQualificationDrive ? (
                        <button 
                          className="btn btn-outline" 
                          style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem', color: 'var(--primary)', borderColor: 'var(--primary)' }}
                          onClick={() => handleQuickReportQualification(a.vehicleType)}
                        >
                          🎓 דווח ביצוע למפקד
                        </button>
                      ) : '-'}
                    </td>
                  </tr>
                ))}
                {filteredAndSortedDriverAssignments.length === 0 && (
                  <tr>
                    <td colSpan="6" style={{ padding: '1.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                      לא נמצאו משימות התואמות את הסינון
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Personal Constraints Section with Monday 13:00 Deadline Notice */}
      <div className="card" style={{ marginTop: '2rem' }}>
        <div className="flex justify-between items-center" style={{ marginBottom: '1rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', margin: 0 }}>
              <CalendarX size={20} color="var(--danger)" />
              האילוצים האישיים שלי (ימי אי-זמינות / חופשות)
            </h3>
            <p style={{ margin: '0.25rem 0 0 0', color: 'var(--danger)', fontSize: '0.8rem', fontWeight: 600 }}>
              ⏰ דד-ליין שבועי להזנת אילוצים: יום שני בשעה 13:00! אילוץ לאחר מועד זה יוגש כחריג וידרוש אישור מפקד מיוחד.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            {(driverConstFilters.search || driverConstFilters.type) && (
              <button 
                className="btn btn-outline" 
                style={{ padding: '0.2rem 0.6rem', fontSize: '0.75rem', color: 'var(--danger)', borderColor: 'var(--danger)' }}
                onClick={() => setDriverConstFilters({ search: '', type: '' })}
              >
                <X size={12} /> איפוס מסננים
              </button>
            )}
            <button className="btn btn-outline" style={{ padding: '0.4rem 0.8rem', fontSize: '0.875rem' }} onClick={() => setIsConstraintModalOpen(true)}>
              <Plus size={16} /> הוסף אילוץ חדש
            </button>
          </div>
        </div>

        {driverConstraints.length === 0 ? (
          <p style={{ color: 'var(--text-muted)' }}>לא הוגדרו אילוצים אישיים לשבוע הקרוב.</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', textAlign: 'right', borderCollapse: 'collapse' }}>
              <thead>
                {/* Sort Header */}
                <tr style={{ borderBottom: '1px solid var(--text-muted)', color: 'var(--primary)', backgroundColor: 'var(--primary-light)' }}>
                  <th style={{ padding: '0.5rem', cursor: 'pointer', userSelect: 'none' }} onClick={() => handleDriverConstSort('date')}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      תאריך
                      {driverConstSortConfig.key === 'date' ? (driverConstSortConfig.direction === 'asc' ? <ArrowUp size={14} /> : <ArrowDown size={14} />) : <ArrowUpDown size={14} style={{ opacity: 0.4 }} />}
                    </div>
                  </th>
                  <th style={{ padding: '0.5rem' }}>שעות</th>
                  <th style={{ padding: '0.5rem', cursor: 'pointer', userSelect: 'none' }} onClick={() => handleDriverConstSort('type')}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      סוג אילוץ
                      {driverConstSortConfig.key === 'type' ? (driverConstSortConfig.direction === 'asc' ? <ArrowUp size={14} /> : <ArrowDown size={14} />) : <ArrowUpDown size={14} style={{ opacity: 0.4 }} />}
                    </div>
                  </th>
                  <th style={{ padding: '0.5rem', cursor: 'pointer', userSelect: 'none' }} onClick={() => handleDriverConstSort('reason')}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      סיבה / פירוט
                      {driverConstSortConfig.key === 'reason' ? (driverConstSortConfig.direction === 'asc' ? <ArrowUp size={14} /> : <ArrowDown size={14} />) : <ArrowUpDown size={14} style={{ opacity: 0.4 }} />}
                    </div>
                  </th>
                  <th style={{ padding: '0.5rem' }}>פעולות</th>
                </tr>

                {/* Filter Row */}
                <tr style={{ borderBottom: '2px solid var(--primary-light)', backgroundColor: 'var(--surface)' }}>
                  <th style={{ padding: '0.3rem 0.5rem' }}>
                    <input 
                      type="text" 
                      className="input-field" 
                      style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }} 
                      placeholder="חפש תאריך/סיבה..." 
                      value={driverConstFilters.search}
                      onChange={e => setDriverConstFilters({...driverConstFilters, search: e.target.value})}
                    />
                  </th>
                  <th style={{ padding: '0.3rem 0.5rem' }}></th>
                  <th style={{ padding: '0.3rem 0.5rem' }}>
                    <select 
                      className="input-field" 
                      style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }} 
                      value={driverConstFilters.type}
                      onChange={e => setDriverConstFilters({...driverConstFilters, type: e.target.value})}
                    >
                      <option value="">כל הסוגים</option>
                      {mockConstraintTypes.map(ct => (
                        <option key={ct} value={ct}>{ct}</option>
                      ))}
                    </select>
                  </th>
                  <th style={{ padding: '0.3rem 0.5rem' }}></th>
                  <th style={{ padding: '0.3rem 0.5rem' }}></th>
                </tr>
              </thead>
              <tbody>
                {filteredAndSortedDriverConstraints.map(c => (
                  <tr key={c.id} style={{ borderBottom: '1px solid var(--text-muted)' }}>
                    <td style={{ padding: '0.75rem 0.5rem', fontWeight: 500 }}>{c.date}</td>
                    <td style={{ padding: '0.75rem 0.5rem' }}>
                      {c.is_all_day ? (
                        <span className="badge badge-neutral">יום שלם</span>
                      ) : (
                        <span>{c.start_time} - {c.end_time}</span>
                      )}
                    </td>
                    <td style={{ padding: '0.75rem 0.5rem' }}>
                      <span className={`badge ${c.isExceptional ? 'badge-warning' : 'badge-danger'}`}>
                        {c.type}
                      </span>
                    </td>
                    <td style={{ padding: '0.75rem 0.5rem' }}>{c.reason || '-'}</td>
                    <td style={{ padding: '0.75rem 0.5rem' }}>
                      <button 
                        className="btn btn-outline" 
                        style={{ padding: '0.25rem 0.5rem', color: 'var(--danger)', borderColor: 'var(--danger)', fontSize: '0.75rem' }}
                        onClick={() => handleDeleteConstraint(c.id)}
                        title="בטל אילוץ"
                      >
                        <Trash2 size={14} /> בטל
                      </button>
                    </td>
                  </tr>
                ))}
                {filteredAndSortedDriverConstraints.length === 0 && (
                  <tr>
                    <td colSpan="5" style={{ padding: '1.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                      לא נמצאו אילוצים התואמים את הסינון שנבחר
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* DRIVER APPROVED FEEDBACKS SECTION */}
      <div className="card" style={{ marginBottom: '2rem' }}>
        <div className="flex justify-between items-center" style={{ marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
          <div>
            <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Star size={20} color="#F59E0B" />
              משובים ודירוג ביצועים מאושרים
            </h3>
            <p style={{ margin: '0.2rem 0 0 0', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              🔒 משובים מוצגים בלוח זה רק לאחר שנסקרו ואושרו על ידי המפקד
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', backgroundColor: 'var(--primary-light)', padding: '0.4rem 0.85rem', borderRadius: 'var(--radius-md)', border: '1px solid rgba(0,0,0,0.06)' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--primary)' }}>
              ממוצע דירוג מאושר: <strong>{driverWeightedRating.avgScore} ⭐</strong> ({driverWeightedRating.count} משובים מאושרים)
            </span>
          </div>
        </div>

        {approvedDriverFeedbacks.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--text-muted)', backgroundColor: 'var(--background)', borderRadius: 'var(--radius-md)' }}>
            אין עדיין משובים מאושרים להצגה. (משובים שיוגשו יופיעו כאן לאחר אישור המפקד).
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
            {approvedDriverFeedbacks.map(fb => (
              <div key={fb.id} style={{ padding: '0.85rem 1rem', backgroundColor: 'var(--background)', borderRadius: 'var(--radius-md)', border: '1px solid var(--text-muted)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                  <span style={{ fontWeight: 700, color: 'var(--primary)', fontSize: '0.9rem' }}>{fb.taskType}</span>
                  <span style={{ fontSize: '0.8rem', color: '#F59E0B', fontWeight: 700 }}>
                    {'★'.repeat(fb.overallRating || 5)} ({fb.overallRating}/5)
                  </span>
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '0.4rem' }}>
                  מאת: {fb.submittedBy} | תאריך: {fb.date}
                </div>
                {fb.comments && (
                  <div style={{ fontSize: '0.82rem', fontStyle: 'italic', color: 'var(--text-main)', backgroundColor: 'var(--surface)', padding: '0.4rem 0.6rem', borderRadius: '4px' }}>
                    "{fb.comments}"
                  </div>
                )}
                <div style={{ marginTop: '0.45rem', fontSize: '0.75rem', color: 'var(--success)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
                  <CheckCircle2 size={13} /> אושר לצפייה ע"י המפקד
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Report Completed Qualification Drive for Certification Modal */}
      {isCertModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '500px' }}>
            <div className="flex justify-between items-center" style={{ marginBottom: '1.5rem' }}>
              <h2 style={{ color: 'var(--primary)', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Award size={24} /> דיווח ביצוע הסמכה
              </h2>
              <button onClick={() => setIsCertModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleRequestCertification}>
              <div className="input-group">
                <label className="input-label">בחר את סוג/דגם הרכב בו בוצעה ההסמכה</label>
                <select 
                  required 
                  className="input-field" 
                  value={selectedNewCertVehicle} 
                  onChange={e => setSelectedNewCertVehicle(e.target.value)}
                >
                  <option value="">בחר סוג רכב...</option>
                  {mockVehicleTypes.map(vt => (
                    <option key={vt} value={vt} disabled={driverCerts.includes(vt)}>
                      {vt} {driverCerts.includes(vt) ? '(כבר מוסמך במעקב)' : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div className="input-group">
                <label className="input-label">הערות / פרטי ביצוע ההסמכה</label>
                <input 
                  type="text" 
                  className="input-field" 
                  placeholder="לדוג' בוצעה הסמכה בהצלחה מול המפקד/בוחן" 
                  value={certNotes}
                  onChange={e => setCertNotes(e.target.value)}
                />
              </div>

              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                * לאחר דיווח הביצוע, הבקשה תועבר לאישור המפקד. עם אישור המפקד, הרכב יתווסף לרשימת ההסמכות שלך במעקב.
              </p>

              <div className="flex justify-end gap-2" style={{ marginTop: '1.5rem' }}>
                <button type="button" className="btn btn-outline" onClick={() => setIsCertModalOpen(false)}>ביטול</button>
                <button type="submit" className="btn btn-primary">שלח דיווח לאישור מפקד</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Mileage Modal */}
      {isMileageModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="flex justify-between items-center" style={{ marginBottom: '1.5rem' }}>
              <h2 style={{ color: 'var(--primary)', margin: 0 }}>דיווח קילומטראז'</h2>
              <button onClick={() => setIsMileageModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleReportMileage}>
              <div className="input-group">
                <label className="input-label">אנא הזן קילומטראז' נוכחי לרכב {currentAssignment.vehicle.split(' ')[0]}</label>
                <input required type="number" className="input-field" value={mileage} onChange={e => setMileage(e.target.value)} placeholder="לדוגמה: 65000" />
              </div>
              <div className="flex justify-end gap-2" style={{ marginTop: '2rem' }}>
                <button type="button" className="btn btn-outline" onClick={() => setIsMileageModalOpen(false)}>ביטול</button>
                <button type="submit" className="btn btn-primary">שלח דיווח</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Maintenance Modal */}
      {isMaintenanceModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="flex justify-between items-center" style={{ marginBottom: '1.5rem' }}>
              <h2 style={{ color: 'var(--warning)', margin: 0 }}>עדכון תאריך טיפול הבא</h2>
              <button onClick={() => setIsMaintenanceModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleMaintenanceValidation}>
              <div className="input-group">
                <label className="input-label">תאריך טיפול / טסט הבא</label>
                <input required type="date" className="input-field" value={nextMaintenanceDate} onChange={e => setNextMaintenanceDate(e.target.value)} />
              </div>
              <div className="flex justify-end gap-2" style={{ marginTop: '2rem' }}>
                <button type="button" className="btn btn-outline" onClick={() => setIsMaintenanceModalOpen(false)}>ביטול</button>
                <button type="submit" className="btn btn-primary" style={{ backgroundColor: 'var(--warning)', borderColor: 'var(--warning)' }}>שלח לאישור מפקד</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Constraint Modal */}
      {isConstraintModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="flex justify-between items-center" style={{ marginBottom: '1.5rem' }}>
              <h2 style={{ color: 'var(--danger)', margin: 0 }}>הוספת אילוץ אישי</h2>
              <button onClick={() => setIsConstraintModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleAddConstraint}>
              <div className="grid-cols-2">
                <div className="input-group">
                  <label className="input-label">מתאריך</label>
                  <input required type="date" className="input-field" value={newConstraint.from_date} onChange={e => setNewConstraint({...newConstraint, from_date: e.target.value, to_date: newConstraint.to_date || e.target.value})} />
                </div>
                <div className="input-group">
                  <label className="input-label">עד תאריך</label>
                  <input type="date" className="input-field" value={newConstraint.to_date} onChange={e => setNewConstraint({...newConstraint, to_date: e.target.value})} placeholder="אותו יום בברירת מחדל" />
                </div>
              </div>

              {/* All day toggle */}
              <div className="input-group" style={{ flexDirection: 'row', alignItems: 'center', gap: '0.5rem', margin: '0.5rem 0 1rem 0' }}>
                <input 
                  type="checkbox" 
                  id="driver_is_all_day"
                  checked={newConstraint.is_all_day} 
                  onChange={e => setNewConstraint({...newConstraint, is_all_day: e.target.checked})} 
                  style={{ width: '1.25rem', height: '1.25rem' }}
                />
                <label htmlFor="driver_is_all_day" className="input-label" style={{ margin: 0, cursor: 'pointer', fontWeight: 600 }}>
                  אילוץ ליום שלם (00:00 - 23:59)
                </label>
              </div>

              {!newConstraint.is_all_day && (
                <div className="grid-cols-2">
                  <AnalogTimePicker 
                    label="משעה" 
                    value={newConstraint.start_time || '08:00'} 
                    onChange={val => setNewConstraint({...newConstraint, start_time: val})} 
                  />
                  <AnalogTimePicker 
                    label="עד שעה" 
                    value={newConstraint.end_time || '17:00'} 
                    onChange={val => setNewConstraint({...newConstraint, end_time: val})} 
                  />
                </div>
              )}

              <div className="input-group">
                <label className="input-label">סוג האילוץ</label>
                <select className="input-field" value={newConstraint.type} onChange={e => setNewConstraint({...newConstraint, type: e.target.value})}>
                  {mockConstraintTypes.map(ct => (
                    <option key={ct} value={ct}>{ct}</option>
                  ))}
                </select>
                {newConstraint.type === 'אחר' && (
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
                <input type="text" className="input-field" value={newConstraint.reason} onChange={e => setNewConstraint({...newConstraint, reason: e.target.value})} placeholder="לדוג' הפניה רפואית בבוקר" />
              </div>

              <div className="flex justify-end gap-2" style={{ marginTop: '2rem' }}>
                <button type="button" className="btn btn-outline" onClick={() => setIsConstraintModalOpen(false)}>ביטול</button>
                <button type="submit" className="btn btn-primary" style={{ backgroundColor: 'var(--danger)' }}>שמור אילוץ</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* BATTALION 66 BRIEFING MODAL */}
      <BriefingModal 
        isOpen={isBriefingModalOpen} 
        onClose={() => setIsBriefingModalOpen(false)} 
        onConfirm={() => {
          if (activeTaskForModal) {
            setStartedTaskIds(prev => [...prev, activeTaskForModal.id]);
          }
          setIsBriefingModalOpen(false);
          alert('🟢 דגשי גדוד 66 אושרו בהצלחה! המשימה עברה לסטטוס: בתנועה.');
        }} 
        taskDetails={activeTaskForModal}
      />

      {/* POST-DRIVE FEEDBACK MODAL */}
      <FeedbackModal 
        isOpen={isFeedbackModalOpen} 
        onClose={() => setIsFeedbackModalOpen(false)} 
        onSubmit={(feedbackObj) => {
          mockFeedbacks.push(feedbackObj);
          if (activeTaskForModal) {
            setCompletedTaskIds(prev => [...prev, activeTaskForModal.id]);
          }
          alert('⭐ תודה רבה! המשוב שלך נשלח בהצלחה ועודכן בדשבורד המפקד.');
        }} 
        taskDetails={activeTaskForModal}
        userRole="driver"
      />

    </div>
  );
}
