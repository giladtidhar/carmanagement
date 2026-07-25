import React, { useState, useMemo, useEffect } from 'react';
import { CalendarPlus, List, X, Clock, Repeat, Star, ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { mockRequests, mockTemplates, mockVehicleTypes, mockFeedbacks } from '../lib/mockData';
import { saveStoredRequests, saveStoredFeedbacks } from '../lib/storage';
import AnalogTimePicker from '../components/AnalogTimePicker';
import FeedbackModal from '../components/FeedbackModal';

export default function RequesterDashboard() {
  const { currentUser, customTitles, updateTitle } = useAuth();
  const isDeveloper = currentUser?.role === 'developer';
  const [requests, setRequests] = useState(mockRequests);

  useEffect(() => {
    saveStoredRequests(requests);
  }, [requests]);
  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
  const [isTemplatesModalOpen, setIsTemplatesModalOpen] = useState(false);

  // Feedback Modal state
  const [isFeedbackModalOpen, setIsFeedbackModalOpen] = useState(false);
  const [selectedReqForFeedback, setSelectedReqForFeedback] = useState(null);
  const [reviewedReqIds, setReviewedReqIds] = useState([]);

  // Table Sort & Filter State
  const [sortConfig, setSortConfig] = useState({ key: 'date', direction: 'asc' });
  const [tableFilters, setTableFilters] = useState({
    vehicle_type: '',
    status: '',
    search: ''
  });

  const [newRequest, setNewRequest] = useState({
    date: '',
    time: '',
    end_date: '',
    end_time: '',
    vehicle_type: '',
    ram_code_route: '',
    needs_driver: false
  });

  const [customVehicleType, setCustomVehicleType] = useState('');

  const checkDeadline = () => false;

  const handleSort = (key) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  const filteredAndSortedRequests = useMemo(() => {
    return requests
      .filter(r => {
        if (tableFilters.search) {
          const s = tableFilters.search.toLowerCase();
          const matchDate = r.date && r.date.toLowerCase().includes(s);
          const matchVehicle = r.vehicle_type && r.vehicle_type.toLowerCase().includes(s);
          const matchRoute = (r.ram_code_route || r.destination || '').toLowerCase().includes(s);
          if (!matchDate && !matchVehicle && !matchRoute) return false;
        }
        if (tableFilters.vehicle_type && r.vehicle_type !== tableFilters.vehicle_type) return false;
        if (tableFilters.status && r.status !== tableFilters.status) return false;
        return true;
      })
      .sort((a, b) => {
        let aVal = a[sortConfig.key] || '';
        let bVal = b[sortConfig.key] || '';
        if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
        if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      });
  }, [requests, tableFilters, sortConfig]);

  const handleAddRequest = (e) => {
    e.preventDefault();
    const finalVehicleType = newRequest.vehicle_type === 'אחר' ? customVehicleType : newRequest.vehicle_type;
    const isLate = checkDeadline();
    const created = {
      id: 'req' + Math.random().toString(36).substr(2, 9),
      requested_by: currentUser.uid,
      requester_name: currentUser.name,
      ...newRequest,
      vehicle_type: finalVehicleType,
      status: isLate ? 'חריג - ממתין לאישור' : 'ממתין לאישור'
    };

    setRequests([...requests, created]);
    setIsRequestModalOpen(false);
    setNewRequest({ date: '', time: '', end_date: '', end_time: '', vehicle_type: '', ram_code_route: '', needs_driver: false });
    setCustomVehicleType('');
  };

  const handleActivateTemplate = (tpl) => {
    const newReq = {
      id: 'req' + Math.random().toString(36).substr(2, 9),
      requested_by: currentUser.uid,
      requester_name: currentUser.name,
      date: 'יקבע ע"י המפקד',
      time: '-',
      end_date: '',
      end_time: '',
      vehicle_type: tpl.vehicle_type,
      needs_driver: tpl.needs_driver,
      status: checkDeadline() ? 'חריג - ממתין לאישור' : 'ממתין לאישור'
    };
    setRequests([...requests, newReq]);
  };

  return (
    <div className="container animate-fade-in">
      <div className="header">
        <h1 style={{ color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          {customTitles?.requesterDashboardTitle || 'פורטל דורשי שירות'}
          {isDeveloper && (
            <button 
              onClick={() => {
                const nt = prompt('ערוך כותרת דורש שירות:', customTitles?.requesterDashboardTitle);
                if (nt !== null) updateTitle('requesterDashboardTitle', nt);
              }} 
              style={{ background: 'none', border: 'none', cursor: 'pointer', opacity: 0.6 }}
            >
              ✏️
            </button>
          )}
        </h1>
        <div className="flex gap-2">
          <button className="btn btn-outline" onClick={() => setIsTemplatesModalOpen(true)}>
            <Repeat size={20} />
            בקשות קבועות
          </button>
          <button className="btn btn-primary" onClick={() => setIsRequestModalOpen(true)}>
            <CalendarPlus size={20} />
            בקשה חדשה
          </button>
        </div>
      </div>

      <div className="card" style={{ marginBottom: '2rem', backgroundColor: 'rgba(59, 130, 246, 0.05)', border: '1px solid var(--primary-light)' }}>
        <h3 style={{ color: 'var(--primary)', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Clock size={20} />
          תזכורת דד-ליין שבועית
        </h3>
        <p style={{ margin: 0 }}>
          יש להגיש בקשות לשבוע העוקב עד יום <strong>שני בשעה 13:00</strong>. בקשות לאחר מועד זה יחשבו לחריגות וידרשו אישור מפקד מיוחד. הדבר תקף גם לבקשות קבועות (ברירת מחדל).
        </p>
      </div>

      <div className="card">
        <div className="flex justify-between items-center" style={{ marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
          <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <List size={20} color="var(--primary)" />
            {customTitles?.requesterTableTitle || 'טבלת בקשות הנסיעה שלי'}
          </h3>

          {(tableFilters.search || tableFilters.vehicle_type || tableFilters.status) && (
            <button 
              className="btn btn-outline" 
              style={{ padding: '0.2rem 0.6rem', fontSize: '0.75rem', color: 'var(--danger)', borderColor: 'var(--danger)' }}
              onClick={() => setTableFilters({ search: '', vehicle_type: '', status: '' })}
            >
              <X size={12} /> איפוס מסננים
            </button>
          )}
        </div>
        
        {requests.length === 0 ? (
          <p style={{ color: 'var(--text-muted)' }}>אין בקשות קודמות.</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', textAlign: 'right', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--text-muted)', color: 'var(--primary)', backgroundColor: 'var(--primary-light)' }}>
                  <th style={{ padding: '0.6rem 0.5rem', cursor: 'pointer', userSelect: 'none' }} onClick={() => handleSort('date')}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      תאריך התחלה
                      {sortConfig.key === 'date' ? (sortConfig.direction === 'asc' ? <ArrowUp size={14} /> : <ArrowDown size={14} />) : <ArrowUpDown size={14} style={{ opacity: 0.4 }} />}
                    </div>
                  </th>
                  <th style={{ padding: '0.6rem 0.5rem', cursor: 'pointer', userSelect: 'none' }} onClick={() => handleSort('end_date')}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      תאריך סיום
                      {sortConfig.key === 'end_date' ? (sortConfig.direction === 'asc' ? <ArrowUp size={14} /> : <ArrowDown size={14} />) : <ArrowUpDown size={14} style={{ opacity: 0.4 }} />}
                    </div>
                  </th>
                  <th style={{ padding: '0.6rem 0.5rem', cursor: 'pointer', userSelect: 'none' }} onClick={() => handleSort('vehicle_type')}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      סוג רכב
                      {sortConfig.key === 'vehicle_type' ? (sortConfig.direction === 'asc' ? <ArrowUp size={14} /> : <ArrowDown size={14} />) : <ArrowUpDown size={14} style={{ opacity: 0.4 }} />}
                    </div>
                  </th>
                  <th style={{ padding: '0.6rem 0.5rem', cursor: 'pointer', userSelect: 'none' }} onClick={() => handleSort('ram_code_route')}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      מסלול (קוד רם)
                      {sortConfig.key === 'ram_code_route' ? (sortConfig.direction === 'asc' ? <ArrowUp size={14} /> : <ArrowDown size={14} />) : <ArrowUpDown size={14} style={{ opacity: 0.4 }} />}
                    </div>
                  </th>
                  <th style={{ padding: '0.6rem 0.5rem' }}>נדרש נהג?</th>
                  <th style={{ padding: '0.6rem 0.5rem', cursor: 'pointer', userSelect: 'none' }} onClick={() => handleSort('status')}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      סטטוס
                      {sortConfig.key === 'status' ? (sortConfig.direction === 'asc' ? <ArrowUp size={14} /> : <ArrowDown size={14} />) : <ArrowUpDown size={14} style={{ opacity: 0.4 }} />}
                    </div>
                  </th>
                  <th style={{ padding: '0.6rem 0.5rem' }}>משוב נסיעה</th>
                </tr>

                <tr style={{ borderBottom: '2px solid var(--primary-light)', backgroundColor: 'var(--surface)' }}>
                  <th style={{ padding: '0.3rem 0.5rem' }}>
                    <input 
                      type="text" 
                      className="input-field" 
                      style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }} 
                      placeholder="חיפוש לפי תאריך..." 
                      value={tableFilters.search}
                      onChange={e => setTableFilters({...tableFilters, search: e.target.value})}
                    />
                  </th>
                  <th style={{ padding: '0.3rem 0.5rem' }}></th>
                  <th style={{ padding: '0.3rem 0.5rem' }}>
                    <select 
                      className="input-field" 
                      style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }} 
                      value={tableFilters.vehicle_type}
                      onChange={e => setTableFilters({...tableFilters, vehicle_type: e.target.value})}
                    >
                      <option value="">כל הרכבים</option>
                      {mockVehicleTypes.map(vt => (
                        <option key={vt} value={vt}>{vt}</option>
                      ))}
                    </select>
                  </th>
                  <th style={{ padding: '0.3rem 0.5rem' }}></th>
                  <th style={{ padding: '0.3rem 0.5rem' }}></th>
                  <th style={{ padding: '0.3rem 0.5rem' }}>
                    <select 
                      className="input-field" 
                      style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }} 
                      value={tableFilters.status}
                      onChange={e => setTableFilters({...tableFilters, status: e.target.value})}
                    >
                      <option value="">כל הסטטוסים</option>
                      <option value="מאושר">מאושר</option>
                      <option value="ממתין לאישור">ממתין לאישור</option>
                      <option value="חריג - ממתין לאישור">חריג - ממתין לאישור</option>
                    </select>
                  </th>
                  <th style={{ padding: '0.3rem 0.5rem' }}></th>
                </tr>
              </thead>
              <tbody>
                {filteredAndSortedRequests.map(req => (
                  <tr key={req.id} style={{ borderBottom: '1px solid var(--text-muted)' }}>
                    <td style={{ padding: '0.75rem 0.5rem' }}>{req.date} {req.time !== '-' ? req.time : ''}</td>
                    <td style={{ padding: '0.75rem 0.5rem' }}>{req.end_date ? `${req.end_date} ${req.end_time}` : '-'}</td>
                    <td style={{ padding: '0.75rem 0.5rem' }}>{req.vehicle_type}</td>
                    <td style={{ padding: '0.75rem 0.5rem', fontWeight: 600, color: 'var(--primary)' }}>
                      {req.ram_code_route || req.destination || '-'}
                    </td>
                    <td style={{ padding: '0.75rem 0.5rem' }}>{req.needs_driver ? 'כן' : 'לא'}</td>
                    <td style={{ padding: '0.75rem 0.5rem' }}>
                      <span className={`badge ${req.status === 'מאושר' ? 'badge-success' : req.status.includes('ממתין') ? 'badge-warning' : 'badge-danger'}`}>
                        {req.status}
                      </span>
                    </td>
                    <td style={{ padding: '0.75rem 0.5rem' }}>
                      {reviewedReqIds.includes(req.id) ? (
                        <span className="badge badge-success" style={{ fontSize: '0.75rem' }}>⭐ משוב נשלח</span>
                      ) : (
                        <button
                          className="btn btn-outline"
                          style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem', color: '#F59E0B', borderColor: '#F59E0B' }}
                          onClick={() => { setSelectedReqForFeedback(req); setIsFeedbackModalOpen(true); }}
                        >
                          <Star size={13} /> ⭐ תן משוב
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
                {filteredAndSortedRequests.length === 0 && (
                  <tr>
                    <td colSpan="7" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                      לא נמצאו בקשות התואמות את הסינון שנבחר
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* POST-DRIVE FEEDBACK MODAL FOR REQUESTER */}
      <FeedbackModal
        isOpen={isFeedbackModalOpen}
        onClose={() => setIsFeedbackModalOpen(false)}
        onSubmit={(feedbackObj) => {
          mockFeedbacks.push(feedbackObj);
          if (selectedReqForFeedback) {
            setReviewedReqIds(prev => [...prev, selectedReqForFeedback.id]);
          }
          alert('⭐ תודה רבה! המשוב שלך על הנסיעה והנהג נשלח בהצלחה ועודכן אצל המפקד.');
        }}
        taskDetails={selectedReqForFeedback}
        userRole="requester"
      />

      {/* New Request Modal */}
      {isRequestModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="flex justify-between items-center" style={{ marginBottom: '1.5rem' }}>
              <h2 style={{ color: 'var(--primary)', margin: 0 }}>בקשת נסיעה חדשה</h2>
              <button onClick={() => setIsRequestModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                <X size={24} />
              </button>
            </div>
            
            <form onSubmit={handleAddRequest}>
              <div className="grid-cols-2">
                <div className="input-group">
                  <label className="input-label">תאריך התחלה</label>
                  <input required type="date" className="input-field" value={newRequest.date} onChange={e => setNewRequest({...newRequest, date: e.target.value})} />
                </div>
                <AnalogTimePicker 
                  label="שעת התחלה" 
                  value={newRequest.time || '08:00'} 
                  onChange={val => setNewRequest({...newRequest, time: val})} 
                />
              </div>

              <div className="grid-cols-2">
                <div className="input-group">
                  <label className="input-label">תאריך סיום</label>
                  <input required type="date" className="input-field" value={newRequest.end_date} onChange={e => setNewRequest({...newRequest, end_date: e.target.value})} />
                </div>
                <AnalogTimePicker 
                  label="שעת סיום" 
                  value={newRequest.end_time || '17:00'} 
                  onChange={val => setNewRequest({...newRequest, end_time: val})} 
                />
              </div>

              {/* RAM CODE ROUTE FIELD */}
              <div className="input-group" style={{ marginBottom: '1rem' }}>
                <label className="input-label" style={{ fontWeight: 700, color: 'var(--primary)' }}>
                  🗺️ מסלול לפי קוד רם (חובה)
                </label>
                <input 
                  required 
                  type="text" 
                  className="input-field" 
                  value={newRequest.ram_code_route} 
                  onChange={e => setNewRequest({...newRequest, ram_code_route: e.target.value})} 
                  placeholder="חצרים - 102 - מחנה נתן - 405 - סוללת בז טורף" 
                />
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem', display: 'block' }}>
                  💡 יש לכתוב שם של מקום או מספר, רווח מקף רווח ( - ), ואז המקום הבא.
                </span>
              </div>
              
              <div className="input-group">
                <label className="input-label">סוג רכב מבוקש</label>
                <select required className="input-field" value={newRequest.vehicle_type} onChange={e => setNewRequest({...newRequest, vehicle_type: e.target.value})}>
                  <option value="">בחר סוג רכב</option>
                  {mockVehicleTypes.map(vt => (
                    <option key={vt} value={vt}>{vt}</option>
                  ))}
                  <option value="אחר">אחר (הזנה חופשית)</option>
                </select>
                {newRequest.vehicle_type === 'אחר' && (
                  <input 
                    required 
                    type="text" 
                    className="input-field animate-fade-in" 
                    style={{ marginTop: '0.5rem' }} 
                    placeholder="הזן סוג רכב מבוקש ידנית..." 
                    value={customVehicleType} 
                    onChange={e => setCustomVehicleType(e.target.value)} 
                  />
                )}
              </div>

              <div className="input-group" style={{ flexDirection: 'row', alignItems: 'center', gap: '0.5rem', marginTop: '1rem' }}>
                <input 
                  type="checkbox" 
                  id="needs_driver"
                  checked={newRequest.needs_driver} 
                  onChange={e => setNewRequest({...newRequest, needs_driver: e.target.checked})} 
                  style={{ width: '1.25rem', height: '1.25rem' }}
                />
                <label htmlFor="needs_driver" className="input-label" style={{ margin: 0, cursor: 'pointer' }}>
                  אני זקוק גם לנהג (אין לי נהג מטעמי)
                </label>
              </div>
              
              <div className="flex justify-end gap-2" style={{ marginTop: '2rem' }}>
                <button type="button" className="btn btn-outline" onClick={() => setIsRequestModalOpen(false)}>ביטול</button>
                <button type="submit" className="btn btn-primary">שלח בקשה</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Templates Modal */}
      {isTemplatesModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="flex justify-between items-center" style={{ marginBottom: '1.5rem' }}>
              <h2 style={{ color: 'var(--primary)', margin: 0 }}>הבקשות הקבועות שלי</h2>
              <button onClick={() => setIsTemplatesModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                <X size={24} />
              </button>
            </div>
            
            <p style={{ marginBottom: '1.5rem', color: 'var(--text-muted)' }}>
              אלו הבקשות המוגדרות כברירת מחדל. לחץ "אשר והפעל" כדי לשלוח אותן כבקשות פעילות למנהל לשבוע הקרוב. 
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {mockTemplates.map(tpl => (
                <div key={tpl.id} style={{ padding: '1rem', border: '1px solid var(--text-muted)', borderRadius: 'var(--radius-md)' }}>
                  <div className="flex justify-between items-center">
                    <div>
                      <h4 style={{ margin: '0 0 0.5rem 0', color: 'var(--text-main)' }}>{tpl.title}</h4>
                      <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                        תדירות: {tpl.frequency} | {tpl.vehicle_type}
                      </p>
                    </div>
                    <button className="btn btn-primary" style={{ padding: '0.5rem', fontSize: '0.875rem' }} onClick={() => { handleActivateTemplate(tpl); setIsTemplatesModalOpen(false); }}>
                      אשר והפעל לשבוע זה
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
