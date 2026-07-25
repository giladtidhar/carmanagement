import React, { useEffect, useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Bell, Wrench, Edit3, X, RotateCcw, Eye, ShieldCheck, Car, User, Sparkles, Share2, Info } from 'lucide-react';
import { useAuth } from './context/AuthContext';
import { requestNotificationPermission, sendNotification } from './lib/notifications';
import Login from './pages/Login';

import ManagerDashboard from './pages/ManagerDashboard';
import DriverDashboard from './pages/DriverDashboard';
import RequesterDashboard from './pages/RequesterDashboard';
import ShareModal from './components/ShareModal';
import AboutSystemModal from './components/AboutSystemModal';
import { resetAllStorageToClean } from './lib/storage';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { currentUser } = useAuth();
  
  if (!currentUser) {
    return <Navigate to="/login" />;
  }
  
  if (allowedRoles && !allowedRoles.includes(currentUser.role)) {
    return <Navigate to="/" />; 
  }

  return children;
};

export default function App() {
  const { currentUser, logout, customTitles, updateTitle, updateAllTitles, resetTitles, activeEnvironment } = useAuth();

  // Share & Info Modals
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [isAboutModalOpen, setIsAboutModalOpen] = useState(false);

  // Developer Mode States
  const [isDevTitlesModalOpen, setIsDevTitlesModalOpen] = useState(false);
  const [devSimulatedRole, setDevSimulatedRole] = useState('manager'); // 'manager' | 'driver' | 'requester'
  const [tempTitles, setTempTitles] = useState({});

  useEffect(() => {
    if (currentUser) {
      requestNotificationPermission();
    }
  }, [currentUser]);

  useEffect(() => {
    if (customTitles) {
      setTempTitles(customTitles);
    }
  }, [customTitles]);

  const handleTestNotification = async () => {
    const granted = await requestNotificationPermission();
    if (granted) {
      sendNotification('מערכת ניהול צי רכב', {
        body: `שלום ${currentUser.name}, התראות בדפדפן הופעלו בהצלחה!`
      });
    } else {
      alert('הרשאת התראות לא אושרה בדפדפן.');
    }
  };

  const getTimeGreeting = () => {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 11) return '🌅 בוקר טוב';
    if (hour >= 11 && hour < 17) return '☀️ צהריים טובים';
    if (hour >= 17 && hour < 20) return '🌤️ אחה"צ טובים';
    if (hour >= 20 && hour < 22) return '🌙 ערב טוב';
    return '🌌 לילה טוב'; // 22:00 onwards
  };

  const handleSaveAllTitles = (e) => {
    e.preventDefault();
    updateAllTitles(tempTitles);
    setIsDevTitlesModalOpen(false);
    alert('🎉 כל הכותרות עודכנו ונשמרו בהצלחה במערכת!');
  };

  const isDeveloper = currentUser?.role === 'developer';
  const effectiveRole = isDeveloper ? devSimulatedRole : currentUser?.role;

  return (
    <>
      {currentUser && (
        <>
          {/* DEVELOPER FLOATING TOOLBAR (WHEN LOGGED IN AS DEVELOPER) */}
          {isDeveloper && (
            <div style={{ backgroundColor: '#4C1D95', color: '#fff', padding: '0.5rem 1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', fontSize: '0.875rem', zIndex: 100, borderBottom: '1px solid #6D28D9' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontWeight: 700 }}>
                <Wrench size={18} color="#FBBF24" />
                <span>🛠️ מצב כניסת פיתוח פעיל</span>
                <span style={{ fontSize: '0.75rem', opacity: 0.8, backgroundColor: 'rgba(255,255,255,0.15)', padding: '0.15rem 0.5rem', borderRadius: '4px' }}>
                  עריכת כותרות בלייב
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '0.8rem', opacity: 0.9 }}>👁️ תצוגת דשבורד לבדיקה:</span>
                <button 
                  className={`btn ${devSimulatedRole === 'manager' ? 'btn-primary' : 'btn-outline'}`}
                  style={{ padding: '0.2rem 0.6rem', fontSize: '0.75rem', color: '#fff', borderColor: '#fff' }}
                  onClick={() => setDevSimulatedRole('manager')}
                >
                  <ShieldCheck size={14} /> מפקד
                </button>
                <button 
                  className={`btn ${devSimulatedRole === 'driver' ? 'btn-primary' : 'btn-outline'}`}
                  style={{ padding: '0.2rem 0.6rem', fontSize: '0.75rem', color: '#fff', borderColor: '#fff' }}
                  onClick={() => setDevSimulatedRole('driver')}
                >
                  <Car size={14} /> נהג
                </button>
                <button 
                  className={`btn ${devSimulatedRole === 'requester' ? 'btn-primary' : 'btn-outline'}`}
                  style={{ padding: '0.2rem 0.6rem', fontSize: '0.75rem', color: '#fff', borderColor: '#fff' }}
                  onClick={() => setDevSimulatedRole('requester')}
                >
                  <User size={14} /> דורש שירות
                </button>

                <button 
                  className="btn" 
                  style={{ padding: '0.3rem 0.85rem', fontSize: '0.8rem', fontWeight: 800, backgroundColor: '#F59E0B', color: '#000', border: 'none', gap: '0.3rem' }}
                  onClick={() => setIsDevTitlesModalOpen(true)}
                >
                  <Edit3 size={15} /> ⚙️ עריכת כל כותרות האתר
                </button>
              </div>
            </div>
          )}

          {/* MAIN NAVBAR */}
          <nav style={{ backgroundColor: 'var(--surface)', padding: '0.75rem 1rem', boxShadow: 'var(--shadow-md)', borderBottom: '2px solid var(--primary-light)' }}>
            <div className="container flex justify-between items-center" style={{ padding: '0' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <img 
                  src="/battery_logo.jpg" 
                  alt="סמל הסוללה" 
                  style={{ height: '38px', width: 'auto', borderRadius: '4px', objectFit: 'contain' }} 
                />
                <h2 style={{ color: 'var(--primary)', margin: 0, fontSize: '1.2rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  {customTitles?.headerTitle || 'רכבי הסוללה'}
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 500 }}>
                    ({customTitles?.battalionSubtitle || 'גדוד 66'})
                  </span>
                  {isDeveloper && (
                    <button 
                      onClick={() => {
                        const nt = prompt('ערוך כותרת סרגל עליון:', customTitles?.headerTitle);
                        if (nt !== null) updateTitle('headerTitle', nt);
                      }} 
                      style={{ background: 'none', border: 'none', cursor: 'pointer', opacity: 0.6 }}
                      title="ערוך כותרת זו"
                    >
                      ✏️
                    </button>
                  )}
                </h2>
              </div>
              <div className="flex items-center gap-3">
                <button 
                  className="btn btn-outline" 
                  title="אפשר/בדוק התראות"
                  style={{ padding: '0.25rem 0.5rem', fontSize: '0.875rem' }} 
                  onClick={handleTestNotification}
                >
                  <Bell size={16} />
                </button>

                {/* SHARE SYSTEM BUTTON */}
                <button 
                  className="btn btn-outline" 
                  title="שיתוף האתר (קישור וברקוד QR)"
                  style={{ padding: '0.3rem 0.65rem', fontSize: '0.85rem', fontWeight: 700, gap: '0.3rem', borderColor: 'var(--primary)', color: 'var(--primary)' }}
                  onClick={() => setIsShareModalOpen(true)}
                >
                  <Share2 size={16} /> שיתוף
                </button>

                {/* SYSTEM INFORMATION BUTTON */}
                <button 
                  className="btn btn-outline" 
                  title="אודות המערכת והתכולות"
                  style={{ padding: '0.3rem 0.65rem', fontSize: '0.85rem', fontWeight: 700, gap: '0.3rem' }}
                  onClick={() => setIsAboutModalOpen(true)}
                >
                  <Info size={16} /> מידע
                </button>

                {/* DYNAMIC GREETING: "בוקר טוב/צהריים טובים/ערב טוב [שם המשתמש]" */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', backgroundColor: 'var(--primary-light)', padding: '0.35rem 0.85rem', borderRadius: 'var(--radius-md)', border: '1px solid rgba(0,0,0,0.06)' }}>
                  <span style={{ fontWeight: 700, color: 'var(--primary)', fontSize: '0.95rem' }}>
                    {getTimeGreeting()} {currentUser.name}
                    {currentUser.subRoleTitle ? (
                      <span style={{ fontWeight: 600, color: 'var(--text-muted)', fontSize: '0.85rem', marginRight: '0.35rem' }}>
                        ({currentUser.subRoleTitle.replace('כניסת ', '')})
                      </span>
                    ) : ''}
                  </span>
                </div>

                <button className="btn btn-outline" style={{ padding: '0.25rem 0.75rem', fontSize: '0.875rem' }} onClick={logout}>
                  התנתק
                </button>
              </div>
            </div>
          </nav>
        </>
      )}
      
      <main style={{ padding: '2rem 0' }}>
        <Routes>
          <Route path="/login" element={<Login />} />
          
          <Route path="/" element={
            <ProtectedRoute>
              {effectiveRole === 'manager' && <ManagerDashboard />}
              {effectiveRole === 'driver' && <DriverDashboard />}
              {effectiveRole === 'requester' && <RequesterDashboard />}
            </ProtectedRoute>
          } />
          
          {/* Fallback route */}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>

      {/* DEVELOPER TITLES MANAGEMENT CENTRAL MODAL */}
      {isDevTitlesModalOpen && (
        <div className="modal-overlay" style={{ zIndex: 9999 }}>
          <div className="modal-content animate-fade-in" style={{ maxWidth: '680px', maxHeight: '90vh', overflowY: 'auto' }}>
            <div className="flex justify-between items-center" style={{ marginBottom: '1.25rem', borderBottom: '1px solid var(--text-muted)', paddingBottom: '0.75rem' }}>
              <h2 style={{ color: '#6B21A8', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Wrench size={24} color="#6B21A8" /> 🛠️ עריכת כל כותרות האתר (כניסת פיתוח)
              </h2>
              <button onClick={() => setIsDevTitlesModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                <X size={22} />
              </button>
            </div>

            <form onSubmit={handleSaveAllTitles} style={{ textAlign: 'right' }}>
              
              <div style={{ backgroundColor: 'rgba(107, 33, 168, 0.08)', padding: '0.75rem', borderRadius: 'var(--radius-md)', marginBottom: '1rem', fontSize: '0.85rem', color: '#5B21B6' }}>
                💡 <strong>טיפ פיתוח:</strong> תוכל לשנות כאן כל כותרת או טקסט ראשי באתר. השינויים יישמרו בלייב ויתעדכנו מידית בכל המסכים.
              </div>

              {/* SECTION 1: MAIN & HEADER TITLES */}
              <h3 style={{ fontSize: '1rem', color: 'var(--primary)', borderBottom: '1px solid #ddd', paddingBottom: '0.3rem', marginBottom: '0.75rem' }}>
                1. כותרות ראשיות וסרגל ניווט
              </h3>

              <div className="input-group">
                <label className="input-label">כותרת ראשית למערכת (מסך כניסה):</label>
                <input 
                  type="text" 
                  className="input-field" 
                  value={tempTitles.mainAppTitle || ''} 
                  onChange={e => setTempTitles({...tempTitles, mainAppTitle: e.target.value})} 
                />
              </div>

              <div className="input-group">
                <label className="input-label">כותרת בסרגל העליון (Navbar Header):</label>
                <input 
                  type="text" 
                  className="input-field" 
                  value={tempTitles.headerTitle || ''} 
                  onChange={e => setTempTitles({...tempTitles, headerTitle: e.target.value})} 
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="input-group">
                  <label className="input-label">כותרת היחידה / הסוללה:</label>
                  <input 
                    type="text" 
                    className="input-field" 
                    value={tempTitles.unitSubtitle || ''} 
                    onChange={e => setTempTitles({...tempTitles, unitSubtitle: e.target.value})} 
                  />
                </div>
                <div className="input-group">
                  <label className="input-label">כותרת הגדוד:</label>
                  <input 
                    type="text" 
                    className="input-field" 
                    value={tempTitles.battalionSubtitle || ''} 
                    onChange={e => setTempTitles({...tempTitles, battalionSubtitle: e.target.value})} 
                  />
                </div>
              </div>

              {/* SECTION 2: COMMANDER DASHBOARD & TABS */}
              <h3 style={{ fontSize: '1rem', color: 'var(--primary)', borderBottom: '1px solid #ddd', paddingBottom: '0.3rem', marginBottom: '0.75rem', marginTop: '1.25rem' }}>
                2. כותרות דשבורד מפקד ולשוניות
              </h3>

              <div className="input-group">
                <label className="input-label">כותרת הראשית של דשבורד מפקד:</label>
                <input 
                  type="text" 
                  className="input-field" 
                  value={tempTitles.managerDashboardTitle || ''} 
                  onChange={e => setTempTitles({...tempTitles, managerDashboardTitle: e.target.value})} 
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="input-group">
                  <label className="input-label">לשונית תמונת מצב רכבים:</label>
                  <input 
                    type="text" 
                    className="input-field" 
                    value={tempTitles.vehiclesTabTitle || ''} 
                    onChange={e => setTempTitles({...tempTitles, vehiclesTabTitle: e.target.value})} 
                  />
                </div>
                <div className="input-group">
                  <label className="input-label">לשונית לו"ז שיבוצים:</label>
                  <input 
                    type="text" 
                    className="input-field" 
                    value={tempTitles.scheduleTabTitle || ''} 
                    onChange={e => setTempTitles({...tempTitles, scheduleTabTitle: e.target.value})} 
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="input-group">
                  <label className="input-label">לשונית ניהול נהגים:</label>
                  <input 
                    type="text" 
                    className="input-field" 
                    value={tempTitles.driversTabTitle || ''} 
                    onChange={e => setTempTitles({...tempTitles, driversTabTitle: e.target.value})} 
                  />
                </div>
                <div className="input-group">
                  <label className="input-label">לשונית ניהול קטגוריות:</label>
                  <input 
                    type="text" 
                    className="input-field" 
                    value={tempTitles.categoriesTabTitle || ''} 
                    onChange={e => setTempTitles({...tempTitles, categoriesTabTitle: e.target.value})} 
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="input-group">
                  <label className="input-label" style={{ fontWeight: 700, color: 'var(--primary)' }}>כותרת לוח התראות:</label>
                  <input 
                    type="text" 
                    className="input-field" 
                    value={tempTitles.alertsBoardTitle || ''} 
                    onChange={e => setTempTitles({...tempTitles, alertsBoardTitle: e.target.value})} 
                  />
                </div>
                <div className="input-group">
                  <label className="input-label" style={{ fontWeight: 700, color: 'var(--primary)' }}>כותרת מטריצה שבועית:</label>
                  <input 
                    type="text" 
                    className="input-field" 
                    value={tempTitles.weeklyMatrixTitle || ''} 
                    onChange={e => setTempTitles({...tempTitles, weeklyMatrixTitle: e.target.value})} 
                  />
                </div>
              </div>

              {/* SECTION 3: DRIVER DASHBOARD */}
              <h3 style={{ fontSize: '1rem', color: 'var(--primary)', borderBottom: '1px solid #ddd', paddingBottom: '0.3rem', marginBottom: '0.75rem', marginTop: '1.25rem' }}>
                3. כותרות דשבורד נהג
              </h3>

              <div className="input-group">
                <label className="input-label">כותרת דשבורד נהג:</label>
                <input 
                  type="text" 
                  className="input-field" 
                  value={tempTitles.driverDashboardTitle || ''} 
                  onChange={e => setTempTitles({...tempTitles, driverDashboardTitle: e.target.value})} 
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="input-group">
                  <label className="input-label">כותרת לו"ז משימות שבועי:</label>
                  <input 
                    type="text" 
                    className="input-field" 
                    value={tempTitles.driverScheduleTitle || ''} 
                    onChange={e => setTempTitles({...tempTitles, driverScheduleTitle: e.target.value})} 
                  />
                </div>
                <div className="input-group">
                  <label className="input-label">כותרת אילוצים אישיים:</label>
                  <input 
                    type="text" 
                    className="input-field" 
                    value={tempTitles.driverConstraintsTitle || ''} 
                    onChange={e => setTempTitles({...tempTitles, driverConstraintsTitle: e.target.value})} 
                  />
                </div>
              </div>

              {/* SECTION 4: REQUESTER DASHBOARD */}
              <h3 style={{ fontSize: '1rem', color: 'var(--primary)', borderBottom: '1px solid #ddd', paddingBottom: '0.3rem', marginBottom: '0.75rem', marginTop: '1.25rem' }}>
                4. כותרות פורטל דורש שירות
              </h3>

              <div className="input-group">
                <label className="input-label">כותרת פורטל דורש שירות:</label>
                <input 
                  type="text" 
                  className="input-field" 
                  value={tempTitles.requesterDashboardTitle || ''} 
                  onChange={e => setTempTitles({...tempTitles, requesterDashboardTitle: e.target.value})} 
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="input-group">
                  <label className="input-label">כותרת טופס בקשה חדשה:</label>
                  <input 
                    type="text" 
                    className="input-field" 
                    value={tempTitles.requesterFormTitle || ''} 
                    onChange={e => setTempTitles({...tempTitles, requesterFormTitle: e.target.value})} 
                  />
                </div>
                <div className="input-group">
                  <label className="input-label">כותרת טבלת הבקשות שלי:</label>
                  <input 
                    type="text" 
                    className="input-field" 
                    value={tempTitles.requesterTableTitle || ''} 
                    onChange={e => setTempTitles({...tempTitles, requesterTableTitle: e.target.value})} 
                  />
                </div>
              </div>

              {/* ACTION BUTTONS */}
              <div className="flex justify-between items-center" style={{ marginTop: '1.75rem', paddingTop: '1rem', borderTop: '1px solid #ddd' }}>
                <div className="flex gap-2">
                  <button 
                    type="button" 
                    className="btn btn-outline" 
                    style={{ color: 'var(--danger)', borderColor: 'var(--danger)', gap: '0.3rem' }}
                    onClick={() => {
                      if (window.confirm('האם לאפס את כל הכותרות לברירת המחדל המקורית?')) {
                        resetTitles();
                        setIsDevTitlesModalOpen(false);
                      }
                    }}
                  >
                    <RotateCcw size={16} /> אפס כותרות
                  </button>
                  <button 
                    type="button" 
                    className="btn btn-outline" 
                    style={{ color: '#DC2626', borderColor: '#DC2626', gap: '0.3rem', fontWeight: 700 }}
                    onClick={() => {
                      if (window.confirm('⚠️ אזהרה: פעולה זו תאפס ותנקה לחלוטין את כל נתוני המערכת השמורים (נהגים, נסיעות ומשובים) ותחזיר את המערכת למצב נקי התחלתי. להמשיך?')) {
                        resetAllStorageToClean();
                      }
                    }}
                  >
                    🗑️ איפוס נתונים
                  </button>
                </div>

                <div className="flex gap-2">
                  <button type="button" className="btn btn-outline" onClick={() => setIsDevTitlesModalOpen(false)}>ביטול</button>
                  <button type="submit" className="btn btn-primary" style={{ fontWeight: 800, backgroundColor: '#6B21A8', borderColor: '#6B21A8' }}>
                    💾 שמור את כל הכותרות
                  </button>
                </div>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* SHARE SYSTEM MODAL */}
      <ShareModal isOpen={isShareModalOpen} onClose={() => setIsShareModalOpen(false)} />

      {/* ABOUT SYSTEM MODAL */}
      <AboutSystemModal isOpen={isAboutModalOpen} onClose={() => setIsAboutModalOpen(false)} activeEnvironment={activeEnvironment} />

      {/* GLOBAL FOOTER WITH TD LOGO AND RIGHTS */}
      {currentUser && (
        <footer style={{ textAlign: 'center', padding: '1.25rem 0', borderTop: '1px solid var(--primary-light)', marginTop: '3rem', backgroundColor: 'var(--surface)', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', fontWeight: 700 }}>
            <span style={{ backgroundColor: 'var(--primary)', color: '#fff', padding: '0.2rem 0.6rem', borderRadius: '6px', fontSize: '0.85rem', letterSpacing: '1px', fontWeight: 900 }}>TD</span>
            <span>כל הזכויות שמורות ל-TD © {new Date().getFullYear()}</span>
          </div>
        </footer>
      )}
    </>
  );
}
