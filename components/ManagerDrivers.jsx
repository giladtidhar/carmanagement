import React, { useState, useMemo, useEffect } from 'react';
import { mockDrivers, mockVehicleTypes, mockFeedbacks, getDriverWeightedRating } from '../lib/mockData';
import { saveStoredDrivers, saveStoredFeedbacks } from '../lib/storage';
import { useAuth } from '../context/AuthContext';
import { Users, Award, Shield, Plus, Phone, Check, X, Edit2, Trash2, Calendar, Send, Star, MessageSquare, ArrowUpDown, ArrowUp, ArrowDown, UserCheck, Clock, UserX } from 'lucide-react';

export default function ManagerDrivers() {
  const { pendingRegistrations, approveRegistration, rejectRegistration } = useAuth();
  const [drivers, setDrivers] = useState(mockDrivers);
  const [feedbacksList, setFeedbacksList] = useState(mockFeedbacks);

  useEffect(() => {
    saveStoredDrivers(drivers);
  }, [drivers]);

  useEffect(() => {
    saveStoredFeedbacks(feedbacksList);
  }, [feedbacksList]);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isNewDriverModalOpen, setIsNewDriverModalOpen] = useState(false);

  // Driver Feedbacks Report Modal State
  const [isFeedbacksModalOpen, setIsFeedbacksModalOpen] = useState(false);
  const [selectedDriverForFeedbacks, setSelectedDriverForFeedbacks] = useState(null);

  const [selectedDriver, setSelectedDriver] = useState(null);
  const [selectedCerts, setSelectedCerts] = useState([]);

  const pendingFeedbacks = useMemo(() => {
    return feedbacksList.filter(f => f.is_approved_by_commander === false || f.status === 'ממתין לאישור מפקד');
  }, [feedbacksList]);

  const handleApproveFeedback = (fbId) => {
    const target = mockFeedbacks.find(f => f.id === fbId);
    if (target) {
      target.is_approved_by_commander = true;
      target.status = 'מאושר';
    }
    setFeedbacksList([...mockFeedbacks]);
    alert('✅ המשוב אושר בהצלחה! המשוב יופיע כעת בלוח המשובים של הנהג.');
  };

  const handleRejectFeedback = (fbId) => {
    const idx = mockFeedbacks.findIndex(f => f.id === fbId);
    if (idx > -1) mockFeedbacks.splice(idx, 1);
    setFeedbacksList([...mockFeedbacks]);
    alert('❌ המשוב נדחה.');
  };

  // Driver List Edit Mode State (Top List Level Edit Mode)
  const [isDriverListEditMode, setIsDriverListEditMode] = useState(false);
  
  // Certifications & Unified Expiration State for Edit
  const [isCommander, setIsCommander] = useState(false);
  const [isDispatchCommander, setIsDispatchCommander] = useState(false);
  const [certExpDate, setCertExpDate] = useState('');
  const [editServiceType, setEditServiceType] = useState('סדיר');

  // Custom Vehicle Certifications State
  const [extraVehicleTypes, setExtraVehicleTypes] = useState(['רמסע', 'D9', 'אמבולנס']);
  const [customCertText, setCustomCertText] = useState('');

  // Table Sort & Filter State
  const [driverSortConfig, setDriverSortConfig] = useState({ key: 'name', direction: 'asc' });
  const [driverFilters, setDriverFilters] = useState({
    search: '',
    service_type: '',
    is_mission_commander: '',
    is_dispatch_commander: '',
    certified_vehicle: ''
  });

  // New Driver Form State
  const [newDriverData, setNewDriverData] = useState({
    name: '',
    phone: '',
    service_type: 'סדיר',
    is_mission_commander: false,
    is_dispatch_commander: false,
    cert_expiration: '',
    certified_vehicles: []
  });

  const handleOpenEdit = (driver) => {
    setSelectedDriver(driver);
    setSelectedCerts(driver.certified_vehicles || []);
    setIsCommander(driver.is_mission_commander || false);
    setIsDispatchCommander(driver.is_dispatch_commander || false);
    setCertExpDate(driver.commander_cert_expiration || driver.dispatch_cert_expiration || '');
    setEditServiceType(driver.service_type || 'סדיר');
    setCustomCertText('');
    setIsEditModalOpen(true);
  };

  const handleToggleCert = (vt) => {
    if (selectedCerts.includes(vt)) {
      setSelectedCerts(selectedCerts.filter(c => c !== vt));
    } else {
      setSelectedCerts([...selectedCerts, vt]);
    }
  };

  const handleAddCustomCertToEdit = () => {
    const trimmed = customCertText.trim();
    if (!trimmed) return;
    if (!selectedCerts.includes(trimmed)) {
      setSelectedCerts([...selectedCerts, trimmed]);
    }
    if (!extraVehicleTypes.includes(trimmed)) {
      setExtraVehicleTypes([...extraVehicleTypes, trimmed]);
    }
    setCustomCertText('');
  };

  const handleToggleNewDriverCert = (vt) => {
    const current = newDriverData.certified_vehicles || [];
    if (current.includes(vt)) {
      setNewDriverData({ ...newDriverData, certified_vehicles: current.filter(c => c !== vt) });
    } else {
      setNewDriverData({ ...newDriverData, certified_vehicles: [...current, vt] });
    }
  };

  const handleAddCustomCertToNewDriver = () => {
    const trimmed = customCertText.trim();
    if (!trimmed) return;
    const current = newDriverData.certified_vehicles || [];
    if (!current.includes(trimmed)) {
      setNewDriverData({ ...newDriverData, certified_vehicles: [...current, trimmed] });
    }
    if (!extraVehicleTypes.includes(trimmed)) {
      setExtraVehicleTypes([...extraVehicleTypes, trimmed]);
    }
    setCustomCertText('');
  };

  const handleSaveEdit = (e) => {
    e.preventDefault();
    const updated = drivers.map(d => {
      if (d.uid === selectedDriver.uid) {
        return {
          ...d,
          service_type: editServiceType,
          certified_vehicles: selectedCerts,
          is_mission_commander: isCommander,
          commander_cert_expiration: isCommander ? certExpDate : '',
          is_dispatch_commander: isDispatchCommander,
          dispatch_cert_expiration: isDispatchCommander ? certExpDate : ''
        };
      }
      return d;
    });

    setDrivers(updated);
    // Sync with mockDrivers
    mockDrivers.forEach(md => {
      if (md.uid === selectedDriver.uid) {
        md.service_type = editServiceType;
        md.certified_vehicles = selectedCerts;
        md.is_mission_commander = isCommander;
        md.commander_cert_expiration = isCommander ? certExpDate : '';
        md.is_dispatch_commander = isDispatchCommander;
        md.dispatch_cert_expiration = isDispatchCommander ? certExpDate : '';
      }
    });

    setIsEditModalOpen(false);
  };

  const handleCreateNewDriver = (e) => {
    e.preventDefault();
    const sharedExp = newDriverData.cert_expiration;
    const created = {
      uid: 'user' + Math.random().toString(36).substr(2, 9),
      name: newDriverData.name,
      phone: newDriverData.phone,
      service_type: newDriverData.service_type || 'סדיר',
      is_mission_commander: newDriverData.is_mission_commander,
      commander_cert_expiration: newDriverData.is_mission_commander ? sharedExp : '',
      is_dispatch_commander: newDriverData.is_dispatch_commander,
      dispatch_cert_expiration: newDriverData.is_dispatch_commander ? sharedExp : '',
      certified_vehicles: newDriverData.certified_vehicles,
      status: 'פעיל',
      requires_confirmation: true
    };

    setDrivers([...drivers, created]);
    mockDrivers.push(created);
    setIsNewDriverModalOpen(false);
    alert(`🎉 חשבון עבור הנהג ${newDriverData.name} נפתח והופעל אוטומטית! הנהג לא נדרש להגיש בקשה - רק לאשר את הפרטים בעת התחברותו הראשונה.`);
    setNewDriverData({ name: '', phone: '', service_type: 'סדיר', is_mission_commander: false, is_dispatch_commander: false, cert_expiration: '', certified_vehicles: [] });
  };

  const handleDriverSort = (key) => {
    setDriverSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  const filteredAndSortedDrivers = useMemo(() => {
    return drivers
      .filter(d => {
        if (driverFilters.search) {
          const s = driverFilters.search.toLowerCase();
          const matchName = d.name.toLowerCase().includes(s);
          const matchPhone = d.phone && d.phone.includes(s);
          if (!matchName && !matchPhone) return false;
        }
        if (driverFilters.service_type && (d.service_type || 'סדיר') !== driverFilters.service_type) return false;
        if (driverFilters.is_mission_commander === 'yes' && !d.is_mission_commander) return false;
        if (driverFilters.is_mission_commander === 'no' && d.is_mission_commander) return false;
        if (driverFilters.is_dispatch_commander === 'yes' && !d.is_dispatch_commander) return false;
        if (driverFilters.is_dispatch_commander === 'no' && d.is_dispatch_commander) return false;
        if (driverFilters.certified_vehicle && (!d.certified_vehicles || !d.certified_vehicles.includes(driverFilters.certified_vehicle))) return false;
        return true;
      })
      .sort((a, b) => {
        let aVal = a[driverSortConfig.key];
        let bVal = b[driverSortConfig.key];
        if (driverSortConfig.key === 'rating') {
          aVal = Number(getDriverWeightedRating(a.uid).avgScore);
          bVal = Number(getDriverWeightedRating(b.uid).avgScore);
        } else if (driverSortConfig.key === 'is_mission_commander' || driverSortConfig.key === 'is_dispatch_commander') {
          aVal = aVal ? 1 : 0;
          bVal = bVal ? 1 : 0;
        } else {
          aVal = aVal || '';
          bVal = bVal || '';
        }
        if (aVal < bVal) return driverSortConfig.direction === 'asc' ? -1 : 1;
        if (aVal > bVal) return driverSortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      });
  }, [drivers, driverFilters, driverSortConfig]);

  const handleDeleteDriver = (uid) => {
    setDrivers(drivers.filter(d => d.uid !== uid));
    const idx = mockDrivers.findIndex(d => d.uid === uid);
    if (idx > -1) mockDrivers.splice(idx, 1);
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const [year, month, day] = dateStr.split('-');
    return `${day}/${month}/${year}`;
  };

  return (
    <div className="animate-fade-in">
      <div className="flex justify-between items-center" style={{ marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.5rem', margin: 0 }}>
            <Users size={24} color="var(--primary)" />
            ניהול נהגים והסמכות (מפקד/משלח משימה)
          </h2>
          <p style={{ margin: '0.25rem 0 0 0', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            ניהול נהגי הסוללה, תוקף הסמכות מפקד משימה ומשלח משימה, והסמכות סוגי רכב
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <button 
            className={`btn ${isDriverListEditMode ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setIsDriverListEditMode(!isDriverListEditMode)}
            style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', borderColor: 'var(--primary)', color: isDriverListEditMode ? '#fff' : 'var(--primary)' }}
          >
            <Edit2 size={18} /> {isDriverListEditMode ? 'ביטול מצב עריכה' : '✏️ מצב עריכת נהגים'}
          </button>
          <button className="btn btn-primary" onClick={() => setIsNewDriverModalOpen(true)}>
            <Plus size={18} />
            הוסף נהג חדש לסוללה
          </button>
        </div>
      </div>

      {/* PENDING USER REGISTRATIONS APPROVAL SECTION FOR COMMANDER */}
      {pendingRegistrations && pendingRegistrations.length > 0 && (
        <div className="card animate-fade-in" style={{ marginBottom: '1.5rem', border: '1px solid var(--primary)', backgroundColor: 'var(--primary-light)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ margin: 0, color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.15rem' }}>
              <UserCheck size={22} /> אישור הרשמות משתמשים חדשים ({pendingRegistrations.length} ממתינים לאישור מפקד)
            </h3>
            <span className="badge badge-warning" style={{ fontWeight: 700 }}>
              <Clock size={13} /> דורש אישור מפקד
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
            {pendingRegistrations.map(reg => (
              <div key={reg.id} style={{ padding: '1rem', backgroundColor: 'var(--background)', borderRadius: 'var(--radius-md)', border: '1px solid var(--text-muted)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                  <div>
                    <h4 style={{ margin: 0, color: 'var(--primary)', fontSize: '1rem' }}>{reg.name}</h4>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.3rem', marginTop: '0.2rem' }}>
                      <Phone size={13} /> {reg.phone}
                    </span>
                  </div>
                  <span className={`badge ${reg.service_type === 'מילואים' ? 'badge-primary' : 'badge-neutral'}`} style={{ fontSize: '0.75rem' }}>
                    {reg.service_type === 'מילואים' ? '🔵 מילואים' : '🟢 סדיר'}
                  </span>
                </div>

                <div style={{ fontSize: '0.85rem', color: 'var(--text-main)', marginBottom: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                  <div><strong>תפקיד מבוקש:</strong> {reg.requested_role} {reg.sub_role ? `(${reg.sub_role})` : ''}</div>
                  <div><strong>תאריך בקשה:</strong> {reg.requested_date}</div>
                  {reg.notes && <div style={{ fontSize: '0.8rem', fontStyle: 'italic', color: 'var(--text-muted)' }}>"{reg.notes}"</div>}
                </div>

                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button 
                    className="btn btn-primary" 
                    style={{ flex: 1, padding: '0.45rem', fontSize: '0.85rem', fontWeight: 700, gap: '0.3rem', backgroundColor: 'var(--success)' }}
                    onClick={() => {
                      approveRegistration(reg.id);
                      alert(`✅ ההרשמה של ${reg.name} אושרה בהצלחה! המשתמש נוסף לרשימת המורשים ויכול להתחבר כעת למערכת.`);
                    }}
                  >
                    <Check size={16} /> אשר הרשמה
                  </button>
                  <button 
                    className="btn btn-outline" 
                    style={{ padding: '0.45rem 0.75rem', fontSize: '0.85rem', color: 'var(--danger)', borderColor: 'var(--danger)', gap: '0.3rem' }}
                    onClick={() => {
                      rejectRegistration(reg.id);
                      alert(`❌ בקשת ההרשמה של ${reg.name} נדחתה.`);
                    }}
                  >
                    <UserX size={16} /> דחה
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* PENDING FEEDBACKS APPROVAL SECTION FOR COMMANDER */}
      {pendingFeedbacks && pendingFeedbacks.length > 0 && (
        <div className="card animate-fade-in" style={{ marginBottom: '1.5rem', border: '1px solid var(--primary)', backgroundColor: 'var(--primary-light)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ margin: 0, color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.15rem' }}>
              <MessageSquare size={22} /> אישור משובים חדשים לנהגים ({pendingFeedbacks.length} ממתינים לאישור מפקד)
            </h3>
            <span className="badge badge-warning" style={{ fontWeight: 700 }}>
              <Clock size={13} /> דורש אישור מפקד להצגה לנהג
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '1rem' }}>
            {pendingFeedbacks.map(fb => (
              <div key={fb.id} style={{ padding: '1rem', backgroundColor: 'var(--background)', borderRadius: 'var(--radius-md)', border: '1px solid var(--text-muted)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                  <div>
                    <h4 style={{ margin: 0, color: 'var(--primary)', fontSize: '1rem' }}>נהג: {fb.driverName}</h4>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginTop: '0.2rem' }}>
                      מאת: {fb.submittedBy} ({fb.submitterRole === 'driver' ? 'נהג' : 'דורש שירות'}) | {fb.date}
                    </span>
                  </div>
                  <span className="badge badge-warning" style={{ fontSize: '0.75rem' }}>
                    ⏳ ממתין לאישור
                  </span>
                </div>

                <div style={{ fontSize: '0.85rem', color: 'var(--text-main)', marginBottom: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                  <div><strong>סוג משימה:</strong> {fb.taskType}</div>
                  <div style={{ display: 'flex', gap: '0.75rem', fontWeight: 600 }}>
                    <span>⭐ דירוג: {fb.overallRating}/5</span>
                    <span>🛡️ בטיחות: {typeof fb.safetyRating === 'number' ? `${fb.safetyRating}/5` : fb.safetyRating}</span>
                  </div>
                  {fb.comments && (
                    <div style={{ fontSize: '0.8rem', fontStyle: 'italic', color: 'var(--text-muted)', backgroundColor: 'var(--surface)', padding: '0.4rem', borderRadius: '4px', marginTop: '0.25rem' }}>
                      "{fb.comments}"
                    </div>
                  )}
                </div>

                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button 
                    className="btn btn-primary" 
                    style={{ flex: 1, padding: '0.45rem', fontSize: '0.85rem', fontWeight: 700, gap: '0.3rem', backgroundColor: 'var(--success)' }}
                    onClick={() => handleApproveFeedback(fb.id)}
                  >
                    <Check size={16} /> אשר משוב לצפיית הנהג
                  </button>
                  <button 
                    className="btn btn-outline" 
                    style={{ padding: '0.45rem 0.75rem', fontSize: '0.85rem', color: 'var(--danger)', borderColor: 'var(--danger)', gap: '0.3rem' }}
                    onClick={() => handleRejectFeedback(fb.id)}
                  >
                    <UserX size={16} /> דחה
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="card">
        {isDriverListEditMode && (
          <div className="animate-fade-in" style={{ backgroundColor: 'rgba(217, 119, 6, 0.12)', border: '1px solid var(--warning)', color: 'var(--warning)', padding: '0.75rem 1rem', borderRadius: 'var(--radius-md)', marginBottom: '1rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Edit2 size={18} /> מצב עריכה פעיל — לחץ על שורת נהג בטבלה כדי לערוך את פרטיו והסמכותיו
          </div>
        )}

        {(driverFilters.search || driverFilters.service_type || driverFilters.is_mission_commander || driverFilters.is_dispatch_commander || driverFilters.certified_vehicle) && (
          <div style={{ marginBottom: '1rem', display: 'flex', justifyContent: 'flex-end' }}>
            <button 
              className="btn btn-outline" 
              style={{ padding: '0.25rem 0.6rem', fontSize: '0.75rem', color: 'var(--danger)', borderColor: 'var(--danger)', display: 'flex', alignItems: 'center', gap: '0.3rem' }}
              onClick={() => setDriverFilters({ search: '', service_type: '', is_mission_commander: '', is_dispatch_commander: '', certified_vehicle: '' })}
            >
              <X size={12} /> איפוס מסננים
            </button>
          </div>
        )}

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', textAlign: 'right', borderCollapse: 'collapse' }}>
            <thead>
              {/* Sortable Header */}
              <tr style={{ borderBottom: '1px solid var(--text-muted)', color: 'var(--primary)', backgroundColor: 'var(--primary-light)' }}>
                <th style={{ padding: '0.6rem 0.5rem', cursor: 'pointer', userSelect: 'none' }} onClick={() => handleDriverSort('name')}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    שם הנהג
                    {driverSortConfig.key === 'name' ? (driverSortConfig.direction === 'asc' ? <ArrowUp size={14} /> : <ArrowDown size={14} />) : <ArrowUpDown size={14} style={{ opacity: 0.4 }} />}
                  </div>
                </th>
                <th style={{ padding: '0.6rem 0.5rem', cursor: 'pointer', userSelect: 'none' }} onClick={() => handleDriverSort('service_type')}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    שירות
                    {driverSortConfig.key === 'service_type' ? (driverSortConfig.direction === 'asc' ? <ArrowUp size={14} /> : <ArrowDown size={14} />) : <ArrowUpDown size={14} style={{ opacity: 0.4 }} />}
                  </div>
                </th>
                <th style={{ padding: '0.6rem 0.5rem', cursor: 'pointer', userSelect: 'none' }} onClick={() => handleDriverSort('phone')}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    טלפון
                    {driverSortConfig.key === 'phone' ? (driverSortConfig.direction === 'asc' ? <ArrowUp size={14} /> : <ArrowDown size={14} />) : <ArrowUpDown size={14} style={{ opacity: 0.4 }} />}
                  </div>
                </th>
                <th style={{ padding: '0.6rem 0.5rem', cursor: 'pointer', userSelect: 'none' }} onClick={() => handleDriverSort('is_mission_commander')}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    מפקד משימה
                    {driverSortConfig.key === 'is_mission_commander' ? (driverSortConfig.direction === 'asc' ? <ArrowUp size={14} /> : <ArrowDown size={14} />) : <ArrowUpDown size={14} style={{ opacity: 0.4 }} />}
                  </div>
                </th>
                <th style={{ padding: '0.6rem 0.5rem', cursor: 'pointer', userSelect: 'none' }} onClick={() => handleDriverSort('is_dispatch_commander')}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    משלח משימה
                    {driverSortConfig.key === 'is_dispatch_commander' ? (driverSortConfig.direction === 'asc' ? <ArrowUp size={14} /> : <ArrowDown size={14} />) : <ArrowUpDown size={14} style={{ opacity: 0.4 }} />}
                  </div>
                </th>
                <th style={{ padding: '0.6rem 0.5rem' }}>הסמכות סוגי רכב</th>
                <th style={{ padding: '0.6rem 0.5rem', cursor: 'pointer', userSelect: 'none' }} onClick={() => handleDriverSort('rating')}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    דירוג משוקלל
                    {driverSortConfig.key === 'rating' ? (driverSortConfig.direction === 'asc' ? <ArrowUp size={14} /> : <ArrowDown size={14} />) : <ArrowUpDown size={14} style={{ opacity: 0.4 }} />}
                  </div>
                </th>
                <th style={{ padding: '0.6rem 0.5rem' }}></th>
              </tr>

              {/* Filter Row */}
              <tr style={{ borderBottom: '2px solid var(--primary-light)', backgroundColor: 'var(--surface)' }}>
                <th style={{ padding: '0.3rem 0.5rem' }}>
                  <input 
                    type="text" 
                    className="input-field" 
                    style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }} 
                    placeholder="חיפוש שם..." 
                    value={driverFilters.search}
                    onChange={e => setDriverFilters({...driverFilters, search: e.target.value})}
                  />
                </th>
                <th style={{ padding: '0.3rem 0.5rem' }}>
                  <select 
                    className="input-field" 
                    style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }} 
                    value={driverFilters.service_type}
                    onChange={e => setDriverFilters({...driverFilters, service_type: e.target.value})}
                  >
                    <option value="">הכל</option>
                    <option value="סדיר">🟢 סדיר</option>
                    <option value="מילואים">🔵 מילואים</option>
                  </select>
                </th>
                <th style={{ padding: '0.3rem 0.5rem' }}></th>
                <th style={{ padding: '0.3rem 0.5rem' }}>
                  <select 
                    className="input-field" 
                    style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }} 
                    value={driverFilters.is_mission_commander}
                    onChange={e => setDriverFilters({...driverFilters, is_mission_commander: e.target.value})}
                  >
                    <option value="">הכל</option>
                    <option value="yes">כן (מוסמך)</option>
                    <option value="no">לא מוסמך</option>
                  </select>
                </th>
                <th style={{ padding: '0.3rem 0.5rem' }}>
                  <select 
                    className="input-field" 
                    style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }} 
                    value={driverFilters.is_dispatch_commander}
                    onChange={e => setDriverFilters({...driverFilters, is_dispatch_commander: e.target.value})}
                  >
                    <option value="">הכל</option>
                    <option value="yes">כן (משלח)</option>
                    <option value="no">לא מוסמך</option>
                  </select>
                </th>
                <th style={{ padding: '0.3rem 0.5rem' }}>
                  <select 
                    className="input-field" 
                    style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }} 
                    value={driverFilters.certified_vehicle}
                    onChange={e => setDriverFilters({...driverFilters, certified_vehicle: e.target.value})}
                  >
                    <option value="">כל ההסמכות</option>
                    {Array.from(new Set([...mockVehicleTypes, ...extraVehicleTypes])).map(vt => (
                      <option key={vt} value={vt}>{vt}</option>
                    ))}
                  </select>
                </th>
                <th style={{ padding: '0.3rem 0.5rem' }}></th>
                <th style={{ padding: '0.3rem 0.5rem' }}></th>
              </tr>
            </thead>
            <tbody>
              {filteredAndSortedDrivers.map(driver => {
                const rating = getDriverWeightedRating(driver.uid);
                const isReserves = driver.service_type === 'מילואים';
                return (
                  <tr 
                    key={driver.uid} 
                    onClick={() => isDriverListEditMode && handleOpenEdit(driver)}
                    style={{ 
                      borderBottom: '1px solid var(--text-muted)',
                      backgroundColor: isDriverListEditMode ? 'rgba(217, 119, 6, 0.08)' : 'transparent',
                      cursor: isDriverListEditMode ? 'pointer' : 'default',
                      transition: 'all 0.15s ease'
                    }}
                    title={isDriverListEditMode ? `לחץ כדי לערוך את הנהג ${driver.name}` : ''}
                  >
                    <td style={{ padding: '1rem 0.5rem', fontWeight: 600 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Users size={18} color="var(--primary)" />
                        {driver.name}
                        {isDriverListEditMode && (
                          <span style={{ marginRight: '0.5rem', color: 'var(--primary)', fontSize: '0.75rem', fontWeight: 600 }}>
                            ✏️ לחץ לעריכה
                          </span>
                        )}
                      </div>
                    </td>
                    <td style={{ padding: '1rem 0.5rem' }}>
                      <span className={`badge ${isReserves ? 'badge-primary' : 'badge-success'}`} style={{ backgroundColor: isReserves ? 'rgba(59, 130, 246, 0.15)' : 'rgba(16, 185, 129, 0.15)', color: isReserves ? '#2563eb' : '#059669', border: `1px solid ${isReserves ? '#3b82f6' : '#10b981'}` }}>
                        {isReserves ? '🔵 מילואים' : '🟢 סדיר'}
                      </span>
                    </td>
                    <td style={{ padding: '1rem 0.5rem' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', color: 'var(--text-muted)' }}>
                        <Phone size={14} /> {driver.phone || '-'}
                      </span>
                    </td>
                    
                    {/* Commander Certification + Expiration */}
                    <td style={{ padding: '1rem 0.5rem' }}>
                      {driver.is_mission_commander ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                          <span className="badge badge-success" style={{ gap: '0.2rem', width: 'fit-content' }}>⭐ כן (מוסמך)</span>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
                            <Calendar size={12} /> תוקף: {formatDate(driver.commander_cert_expiration) || 'ללא הגבלה'}
                          </span>
                        </div>
                      ) : (
                        <span className="badge badge-neutral">לא מוסמך</span>
                      )}
                    </td>

                    {/* Dispatcher Certification + Expiration */}
                    <td style={{ padding: '1rem 0.5rem' }}>
                      {driver.is_dispatch_commander ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                          <span className="badge badge-primary" style={{ backgroundColor: 'rgba(59, 130, 246, 0.15)', color: 'var(--primary)', border: '1px solid var(--primary)', gap: '0.2rem', width: 'fit-content' }}>
                            🚀 כן (משלח)
                          </span>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
                            <Calendar size={12} /> תוקף: {formatDate(driver.dispatch_cert_expiration) || 'ללא הגבלה'}
                          </span>
                        </div>
                      ) : (
                        <span className="badge badge-neutral">לא מוסמך</span>
                      )}
                    </td>

                    {/* Vehicle Certifications */}
                    <td style={{ padding: '1rem 0.5rem' }}>
                      <div style={{ display: 'flex', gap: '0.3rem', flexWrap: 'wrap' }}>
                        {driver.certified_vehicles?.map(cv => (
                          <span key={cv} className="badge badge-neutral" style={{ fontSize: '0.75rem' }}>{cv}</span>
                        ))}
                        {(!driver.certified_vehicles || driver.certified_vehicles.length === 0) && (
                          <span style={{ color: 'var(--danger)', fontSize: '0.875rem' }}>ללא הסמכות</span>
                        )}
                      </div>
                    </td>

                    {/* Weighted Rating Column */}
                    <td style={{ padding: '1rem 0.5rem' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                        <span className="badge badge-warning" style={{ gap: '0.25rem', width: 'fit-content', fontWeight: 700 }}>
                          ⭐ {rating.avgScore} / 5.0 ({rating.count})
                        </span>
                        <button
                          className="btn btn-outline"
                          style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem', width: 'fit-content' }}
                          onClick={(e) => { e.stopPropagation(); setSelectedDriverForFeedbacks(driver); setIsFeedbacksModalOpen(true); }}
                        >
                          <MessageSquare size={12} /> צפה במשובים
                        </button>
                      </div>
                    </td>

                    <td style={{ padding: '1rem 0.5rem' }}>
                      <button 
                        className="btn btn-outline" 
                        style={{ padding: '0.35rem 0.75rem', fontSize: '0.875rem', color: 'var(--danger)', borderColor: 'var(--danger)' }}
                        onClick={(e) => { e.stopPropagation(); handleDeleteDriver(driver.uid); }}
                        title="מחק נהג"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                );
              })}
              {filteredAndSortedDrivers.length === 0 && (
                <tr>
                  <td colSpan="8" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                    לא נמצאו נהגים התואמים את הסינון שנבחר
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Driver Modal */}
      {isEditModalOpen && selectedDriver && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '600px' }}>
            <div className="flex justify-between items-center" style={{ marginBottom: '1.5rem' }}>
              <h2 style={{ color: 'var(--primary)', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Award size={24} /> עריכת הסמכות ותוקף עבור: {selectedDriver.name}
              </h2>
              <button onClick={() => setIsEditModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleSaveEdit}>
              {/* Service Type Section */}
              <div className="input-group" style={{ marginBottom: '1rem' }}>
                <label className="input-label" style={{ fontWeight: 600 }}>סוג שירות בסוללה</label>
                <div style={{ display: 'flex', gap: '1rem' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', cursor: 'pointer', fontWeight: editServiceType === 'סדיר' ? 700 : 400 }}>
                    <input 
                      type="radio" 
                      name="edit_service_type" 
                      value="סדיר" 
                      checked={editServiceType === 'סדיר'} 
                      onChange={e => setEditServiceType(e.target.value)} 
                    />
                    🟢 סדיר
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', cursor: 'pointer', fontWeight: editServiceType === 'מילואים' ? 700 : 400 }}>
                    <input 
                      type="radio" 
                      name="edit_service_type" 
                      value="מילואים" 
                      checked={editServiceType === 'מילואים'} 
                      onChange={e => setEditServiceType(e.target.value)} 
                    />
                    🔵 מילואים
                  </label>
                </div>
              </div>

              {/* Mission Commander & Dispatcher Roles Section */}
              <div style={{ padding: '1rem', border: '1px solid var(--text-muted)', borderRadius: 'var(--radius-md)', marginBottom: '1rem', backgroundColor: 'var(--background)' }}>
                <p style={{ margin: '0 0 0.75rem 0', fontWeight: 700, color: 'var(--primary)', fontSize: '0.9rem' }}>
                  הסמכות תפקיד (מפקד / משלח משימה):
                </p>
                <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontWeight: 600 }}>
                    <input 
                      type="checkbox" 
                      checked={isCommander} 
                      onChange={e => setIsCommander(e.target.checked)} 
                      style={{ width: '1.2rem', height: '1.2rem' }}
                    />
                    ⭐ מוסמך כמפקד משימה
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontWeight: 600 }}>
                    <input 
                      type="checkbox" 
                      checked={isDispatchCommander} 
                      onChange={e => setIsDispatchCommander(e.target.checked)} 
                      style={{ width: '1.2rem', height: '1.2rem' }}
                    />
                    🚀 מוסמך כמשלח משימה
                  </label>
                </div>

                {(isCommander || isDispatchCommander) && (
                  <div className="input-group animate-fade-in" style={{ marginTop: '0.5rem', marginBottom: 0 }}>
                    <label className="input-label" style={{ fontSize: '0.85rem', fontWeight: 600 }}>
                      תוקף הסמכת מפקד / משלח משימה (תוקף זהה לשתי ההסמכות)
                    </label>
                    <input 
                      type="date" 
                      className="input-field" 
                      value={certExpDate} 
                      onChange={e => setCertExpDate(e.target.value)} 
                    />
                  </div>
                )}
              </div>

              {/* Vehicle Certifications */}
              <div style={{ marginTop: '1rem' }}>
                <label className="input-label" style={{ marginBottom: '0.5rem', display: 'block' }}>
                  סוגי רכבים/דגמים מורשים לנהג זה (כולל רכבים חיצוניים/ציוד מיוחד):
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.5rem', maxHeight: '180px', overflowY: 'auto', padding: '0.75rem', border: '1px solid var(--text-muted)', borderRadius: 'var(--radius-md)' }}>
                  {Array.from(new Set([...mockVehicleTypes, ...extraVehicleTypes, ...selectedCerts])).map(vt => (
                    <label key={vt} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', cursor: 'pointer' }}>
                      <input 
                        type="checkbox" 
                        checked={selectedCerts.includes(vt)} 
                        onChange={() => handleToggleCert(vt)}
                      />
                      {vt}
                    </label>
                  ))}
                </div>

                {/* Inline Add Custom Certification Input */}
                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem' }}>
                  <input 
                    type="text" 
                    className="input-field" 
                    style={{ fontSize: '0.85rem', padding: '0.4rem 0.6rem' }}
                    value={customCertText}
                    onChange={e => setCustomCertText(e.target.value)}
                    placeholder="➕ הוסף הסמכה רכב/ציוד מיוחד (לדוג' רמסע, D9, אמבולנס...)" 
                  />
                  <button 
                    type="button" 
                    className="btn btn-outline" 
                    style={{ whiteSpace: 'nowrap', fontSize: '0.8rem', padding: '0.4rem 0.75rem', borderColor: 'var(--primary)', color: 'var(--primary)' }}
                    onClick={handleAddCustomCertToEdit}
                  >
                    <Plus size={14} /> הוסף הסמכה
                  </button>
                </div>
              </div>

              <div className="flex justify-end gap-2" style={{ marginTop: '2rem' }}>
                <button type="button" className="btn btn-outline" onClick={() => setIsEditModalOpen(false)}>ביטול</button>
                <button type="submit" className="btn btn-primary">שמור שינויים ותוקפים</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* New Driver Modal */}
      {isNewDriverModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '600px' }}>
            <div className="flex justify-between items-center" style={{ marginBottom: '1.5rem' }}>
              <h2 style={{ color: 'var(--primary)', margin: 0 }}>הוספת נהג חדש לסוללה</h2>
              <button onClick={() => setIsNewDriverModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleCreateNewDriver}>
              <div className="input-group">
                <label className="input-label">שם מלא של הנהג</label>
                <input required type="text" className="input-field" value={newDriverData.name} onChange={e => setNewDriverData({...newDriverData, name: e.target.value})} placeholder="לדוג' ישראל ישראלי" />
              </div>

              <div className="grid-cols-2">
                <div className="input-group">
                  <label className="input-label">מספר טלפון</label>
                  <input type="text" className="input-field" value={newDriverData.phone} onChange={e => setNewDriverData({...newDriverData, phone: e.target.value})} placeholder="050-0000000" />
                </div>
                <div className="input-group">
                  <label className="input-label">סוג שירות</label>
                  <select className="input-field" value={newDriverData.service_type} onChange={e => setNewDriverData({...newDriverData, service_type: e.target.value})}>
                    <option value="סדיר">🟢 סדיר</option>
                    <option value="מילואים">🔵 מילואים</option>
                  </select>
                </div>
              </div>

              <div style={{ padding: '1rem', border: '1px solid var(--text-muted)', borderRadius: 'var(--radius-md)', marginBottom: '1rem', backgroundColor: 'var(--background)' }}>
                <p style={{ margin: '0 0 0.75rem 0', fontWeight: 700, color: 'var(--primary)', fontSize: '0.9rem' }}>
                  הסמכות תפקיד (מפקד / משלח משימה):
                </p>
                <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontWeight: 600 }}>
                    <input 
                      type="checkbox" 
                      id="new_commander_check"
                      checked={newDriverData.is_mission_commander} 
                      onChange={e => setNewDriverData({...newDriverData, is_mission_commander: e.target.checked})} 
                      style={{ width: '1.2rem', height: '1.2rem' }}
                    />
                    ⭐ מוסמך כמפקד משימה
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontWeight: 600 }}>
                    <input 
                      type="checkbox" 
                      id="new_dispatch_check"
                      checked={newDriverData.is_dispatch_commander} 
                      onChange={e => setNewDriverData({...newDriverData, is_dispatch_commander: e.target.checked})} 
                      style={{ width: '1.2rem', height: '1.2rem' }}
                    />
                    🚀 מוסמך כמשלח משימה
                  </label>
                </div>

                {(newDriverData.is_mission_commander || newDriverData.is_dispatch_commander) && (
                  <div className="input-group animate-fade-in" style={{ marginTop: '0.5rem', marginBottom: 0 }}>
                    <label className="input-label" style={{ fontSize: '0.85rem', fontWeight: 600 }}>
                      תוקף הסמכת מפקד / משלח משימה (תוקף זהה לשתי ההסמכות)
                    </label>
                    <input 
                      type="date" 
                      className="input-field" 
                      value={newDriverData.cert_expiration} 
                      onChange={e => setNewDriverData({...newDriverData, cert_expiration: e.target.value})} 
                    />
                  </div>
                )}
              </div>

              {/* New Driver Vehicle Certifications */}
              <div style={{ marginTop: '1rem' }}>
                <label className="input-label" style={{ marginBottom: '0.5rem', display: 'block' }}>
                  סוגי רכבים/דגמים מורשים לנהג זה (כולל ציוד מיוחד/חיצוני):
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.5rem', maxHeight: '160px', overflowY: 'auto', padding: '0.75rem', border: '1px solid var(--text-muted)', borderRadius: 'var(--radius-md)' }}>
                  {Array.from(new Set([...mockVehicleTypes, ...extraVehicleTypes, ...(newDriverData.certified_vehicles || [])])).map(vt => (
                    <label key={vt} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', cursor: 'pointer' }}>
                      <input 
                        type="checkbox" 
                        checked={(newDriverData.certified_vehicles || []).includes(vt)} 
                        onChange={() => handleToggleNewDriverCert(vt)}
                      />
                      {vt}
                    </label>
                  ))}
                </div>

                {/* Inline Add Custom Certification Input */}
                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem' }}>
                  <input 
                    type="text" 
                    className="input-field" 
                    style={{ fontSize: '0.85rem', padding: '0.4rem 0.6rem' }}
                    value={customCertText}
                    onChange={e => setCustomCertText(e.target.value)}
                    placeholder="➕ הוסף הסמכה רכב/ציוד מיוחד (לדוג' רמסע, D9, אמבולנס...)" 
                  />
                  <button 
                    type="button" 
                    className="btn btn-outline" 
                    style={{ whiteSpace: 'nowrap', fontSize: '0.8rem', padding: '0.4rem 0.75rem', borderColor: 'var(--primary)', color: 'var(--primary)' }}
                    onClick={handleAddCustomCertToNewDriver}
                  >
                    <Plus size={14} /> הוסף הסמכה
                  </button>
                </div>
              </div>

              <div className="flex justify-end gap-2" style={{ marginTop: '2rem' }}>
                <button type="button" className="btn btn-outline" onClick={() => setIsNewDriverModalOpen(false)}>ביטול</button>
                <button type="submit" className="btn btn-primary">צור נהג חדש</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DRIVER FEEDBACKS VIEW MODAL FOR MANAGER */}
      {isFeedbacksModalOpen && selectedDriverForFeedbacks && (
        <div className="modal-overlay">
          <div className="modal-content animate-fade-in" style={{ maxWidth: '650px' }}>
            <div className="flex justify-between items-center" style={{ marginBottom: '1.5rem', borderBottom: '1px solid var(--text-muted)', paddingBottom: '0.75rem' }}>
              <h2 style={{ color: 'var(--primary)', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Star size={24} color="#F59E0B" /> משובים ודירוג עבור: {selectedDriverForFeedbacks.name}
              </h2>
              <button onClick={() => setIsFeedbacksModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                <X size={24} />
              </button>
            </div>

            {/* Summary card */}
            {(() => {
              const rating = getDriverWeightedRating(selectedDriverForFeedbacks.uid);
              const driverFeedbacks = mockFeedbacks.filter(f => f.driverUid === selectedDriverForFeedbacks.uid);

              return (
                <div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', padding: '1rem', backgroundColor: 'var(--primary-light)', borderRadius: 'var(--radius-md)', marginBottom: '1.5rem', textAlign: 'center' }}>
                    <div>
                      <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#F59E0B' }}>⭐ {rating.avgScore} / 5.0</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>דירוג משוקלל</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--success)' }}>🛡️ {rating.safetyPercent}%</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>נסיעות בטוחות</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--primary)' }}>💬 {rating.count}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>סה"כ משובים</div>
                    </div>
                  </div>

                  <h4 style={{ color: 'var(--primary)', marginBottom: '1rem' }}>פירוט המשובים שהתקבלו:</h4>
                  {driverFeedbacks.length === 0 ? (
                    <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '1.5rem' }}>טרם התקבלו משובים עבור נהג זה.</p>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', maxHeight: '350px', overflowY: 'auto' }}>
                      {driverFeedbacks.map(fb => (
                        <div key={fb.id} style={{ padding: '0.85rem', border: '1px solid var(--text-muted)', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--bg-main)' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                            <span style={{ fontWeight: 700, color: 'var(--text-main)' }}>
                              {fb.submittedBy} ({fb.submitterRole === 'requester' ? 'דורש משימה' : 'נהג'})
                            </span>
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{fb.date}</span>
                          </div>
                          <div style={{ fontSize: '0.85rem', display: 'flex', gap: '1rem', flexWrap: 'wrap', margin: '0.4rem 0' }}>
                            <span><strong>דירוג כללי:</strong> ⭐ {fb.overallRating}/5</span>
                            <span><strong>בטיחות:</strong> 🛡️ {typeof fb.safetyRating === 'number' ? `${fb.safetyRating}/5` : (fb.safetyRating === 'כן' ? '5/5' : '2/5')}</span>
                            <span><strong>דייקנות:</strong> ⏰ {fb.punctualityRating}/5</span>
                          </div>
                          {fb.comments && (
                            <p style={{ margin: '0.4rem 0 0 0', fontSize: '0.85rem', color: 'var(--text-main)', fontStyle: 'italic', backgroundColor: 'rgba(0,0,0,0.02)', padding: '0.5rem', borderRadius: '4px' }}>
                              "{fb.comments}"
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })()}

            <div className="flex justify-end" style={{ marginTop: '1.5rem' }}>
              <button className="btn btn-outline" onClick={() => setIsFeedbacksModalOpen(false)}>סגור</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
