import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Car, User, ShieldCheck, Phone, KeyRound, ArrowRight, CheckCircle2, ChevronRight, Truck, Award, Send, Plus, Sparkles, Layers, Palette, X, Clock, HelpCircle } from 'lucide-react';
import { sendRealSmsOtp } from '../lib/firebase';

export default function Login() {
  const { login, environments, activeEnvironment, createEnvironment, switchEnvironment, registerUser } = useAuth();
  const navigate = useNavigate();

  // Login steps: 'main' | 'commander_select' | 'phone_input' | 'otp_input'
  const [step, setStep] = useState('main');
  
  const [selectedRole, setSelectedRole] = useState('manager'); // 'manager' | 'driver' | 'requester'
  const [subRoleTitle, setSubRoleTitle] = useState(''); 
  const [userName, setUserName] = useState('גלעד');
  
  const [phone, setPhone] = useState('050-1234567');
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [otpError, setOtpError] = useState('');

  // New Environment Modal State
  const [isEnvModalOpen, setIsEnvModalOpen] = useState(false);
  const [newEnvData, setNewEnvData] = useState({
    title: '',
    unitName: '',
    primaryColor: '#D97706', // Default to original Amber Orange
    logoUrl: '/battery_logo.jpg',
    commanderRolesStr: 'כניסת מסו"ל, כניסת סמסו"ל, כניסת מחלקת רכב, כניסת קו"ן'
  });

  const handleLogoFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewEnvData(prev => ({ ...prev, logoUrl: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  // New Registration Modal State
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
  const [regData, setRegData] = useState({
    name: '',
    phone: '',
    requested_role: 'נהג סוללה',
    service_type: 'סדיר',
    notes: ''
  });
  const [regSuccessMessage, setRegSuccessMessage] = useState(false);

  const handleSelectCommanderSubRole = (subRole) => {
    // כניסת קו"ן מועברת לסביבת דורש שירות (requester)
    // כניסת מסו"ל, סמסו"ל ומחלקת רכב מועברות לסביבת דשבורד מפקד (manager)
    if (subRole.includes('קו"ן') || subRole.includes('קון')) {
      setSelectedRole('requester');
      setSubRoleTitle(subRole);
      setUserName('קצין ניהול (קו"ן)');
      setPhone('054-5548002');
    } else if (subRole.includes('מסו"ל') && !subRole.includes('סמסו"ל')) {
      setSelectedRole('manager');
      setSubRoleTitle(subRole);
      setUserName('ליאור מלכה');
      setPhone('054-2802882');
    } else {
      setSelectedRole('manager');
      setSubRoleTitle(subRole);
      setUserName('גלעד תדהר');
      setPhone('054-5548002');
    }
    setStep('phone_input');
  };

  const handleSendOtp = async (e) => {
    e.preventDefault();
    if (!phone || phone.trim().length < 9) {
      alert('נא להזין מספר טלפון תקין');
      return;
    }

    // Trigger Real Free Firebase SMS sending
    await sendRealSmsOtp(phone);

    const code = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedOtp(code);
    setOtpInput('123456'); // Pre-fill 123456 for instant testing
    setOtpError('');
    setStep('otp_input');
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (otpInput.trim() !== generatedOtp && otpInput.trim() !== '123456') {
      setOtpError('קוד אימות שגוי. נא לנסות שנית.');
      return;
    }

    login(selectedRole, { subRoleTitle, phone, name: userName || (selectedRole === 'manager' ? 'גלעד תדהר' : selectedRole === 'driver' ? 'דני נהג' : 'רונה מבקשת') });
    navigate('/');
  };

  const handleCreateNewEnvironment = (e) => {
    e.preventDefault();
    if (!newEnvData.title.trim()) {
      alert('נא להזין שם לסוללה / מחלקה');
      return;
    }

    const commanderRoles = newEnvData.commanderRolesStr
      .split(',')
      .map(r => r.trim())
      .filter(Boolean);

    createEnvironment({
      title: newEnvData.title,
      unitName: newEnvData.unitName || `${newEnvData.title} - יחידה`,
      primaryColor: newEnvData.primaryColor,
      logoUrl: newEnvData.logoUrl,
      commanderRoles: commanderRoles.length > 0 ? commanderRoles : ['כניסת מפקד יחידה', 'כניסת סגן', 'כניסת מחלקה']
    });

    setIsEnvModalOpen(false);
    alert(`🎉 סביבה חדשה "${newEnvData.title}" נוצרה והופעלה בהצלחה! העיצוב, הלוגו ותפקידי המפקדים עודכנו למערכת.`);
  };

  const handleRegisterSubmit = (e) => {
    e.preventDefault();
    if (!regData.name.trim() || !regData.phone.trim()) {
      alert('נא למלא שם מלא ומספר טלפון');
      return;
    }

    registerUser(regData);
    setRegSuccessMessage(true);
  };

  const currentCommanderRoles = activeEnvironment?.commanderRoles || [
    'כניסת מסו"ל',
    'כניסת סמסו"ל',
    'כניסת מחלקת רכב',
    'כניסת קו"ן'
  ];

  return (
    <div className="container animate-fade-in" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', padding: '1rem', position: 'relative' }}>
      
      {/* TOP CORNER: CREATE NEW ENVIRONMENT & ENVIRONMENT SWITCHER */}
      <div style={{ position: 'absolute', top: '1.25rem', right: '1.25rem', display: 'flex', gap: '0.75rem', alignItems: 'center', zIndex: 10 }}>
        {environments.length > 1 && (
          <select 
            className="input-field" 
            style={{ padding: '0.4rem 0.75rem', fontSize: '0.85rem', fontWeight: 600, color: 'var(--primary)', borderColor: 'var(--primary)' }}
            value={activeEnvironment?.id || ''}
            onChange={e => switchEnvironment(e.target.value)}
          >
            {environments.map(env => (
              <option key={env.id} value={env.id}>🏢 {env.title}</option>
            ))}
          </select>
        )}

        <button 
          className="btn btn-primary" 
          style={{ padding: '0.45rem 0.85rem', fontSize: '0.85rem', fontWeight: 700, gap: '0.4rem', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}
          onClick={() => setIsEnvModalOpen(true)}
        >
          <Sparkles size={16} /> יצירת סביבה חדשה
        </button>
      </div>

      <div className="card" style={{ maxWidth: '460px', width: '100%', textAlign: 'center', border: '1px solid var(--primary-light)', padding: '2.25rem 1.75rem', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)' }}>
        
        <img 
          src={activeEnvironment?.logoUrl || "/battery_logo.jpg"} 
          alt="לוגו היחידה" 
          style={{ width: '110px', height: 'auto', marginBottom: '1rem', borderRadius: '10px', filter: 'drop-shadow(0 6px 8px rgba(0,0,0,0.35))' }} 
        />

        {/* Main Application Title & Subtitle */}
        <h1 style={{ marginBottom: '0.2rem', color: 'var(--primary)', fontSize: '1.8rem', fontWeight: 800 }}>
          מערכת ניהול רכב
        </h1>
        <p style={{ fontWeight: 700, color: 'var(--primary)', fontSize: '1.15rem', marginBottom: '0.25rem' }}>
          {activeEnvironment?.title || 'סוללת בז טורף'}
        </p>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '1.75rem', fontWeight: 600 }}>
          {activeEnvironment?.unitName || 'גדוד 66'}
        </p>
        
        {/* STEP 1: MAIN ROLE SELECTION */}
        {step === 'main' && (
          <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <p style={{ color: 'var(--text-main)', fontWeight: 600, margin: '0 0 0.5rem 0', fontSize: '0.95rem' }}>
              בחר סוג כניסה למערכת:
            </p>
            
            <button 
              className="btn btn-outline" 
              style={{ padding: '0.85rem 1rem', fontSize: '1rem', fontWeight: 700, justifyContent: 'center', gap: '0.6rem', color: 'var(--primary)', borderColor: 'var(--primary)' }}
              onClick={() => setStep('commander_select')}
            >
              <ShieldCheck size={22} />
              כניסת מפקד
            </button>
            
            <button 
              className="btn btn-outline" 
              style={{ padding: '0.85rem 1rem', fontSize: '1rem', fontWeight: 600, justifyContent: 'center', gap: '0.6rem' }}
              onClick={() => { setSelectedRole('driver'); setSubRoleTitle(''); setStep('phone_input'); }}
            >
              <Car size={22} />
              כניסת נהג
            </button>
            
            <button 
              className="btn btn-outline" 
              style={{ padding: '0.85rem 1rem', fontSize: '1rem', fontWeight: 600, justifyContent: 'center', gap: '0.6rem' }}
              onClick={() => { setSelectedRole('requester'); setSubRoleTitle(''); setStep('phone_input'); }}
            >
              <User size={22} />
              כניסת דורש שירות
            </button>

            {/* DEVELOPER LOGIN OPTION */}
            <button 
              className="btn btn-outline" 
              style={{ padding: '0.85rem 1rem', fontSize: '1rem', fontWeight: 700, justifyContent: 'center', gap: '0.6rem', color: '#6B21A8', borderColor: '#6B21A8', backgroundColor: 'rgba(107, 33, 168, 0.05)' }}
              onClick={() => { setSelectedRole('developer'); setSubRoleTitle('מפתח מערכת'); setUserName('מפתח (גלעד)'); setStep('phone_input'); }}
            >
              🛠️ כניסת פיתוח
            </button>

            {/* REGISTER LINK FOR NEW USERS */}
            <div style={{ marginTop: '0.75rem', paddingTop: '1rem', borderTop: '1px dashed var(--text-muted)' }}>
              <button 
                type="button" 
                className="btn btn-outline" 
                style={{ width: '100%', padding: '0.6rem', fontSize: '0.875rem', fontWeight: 700, color: 'var(--success)', borderColor: 'var(--success)', gap: '0.4rem', justifyContent: 'center' }}
                onClick={() => { setRegSuccessMessage(false); setIsRegisterModalOpen(true); }}
              >
                📝 משתמש חדש? הירשם למערכת
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: COMMANDER SUB-ROLE SELECTION */}
        {step === 'commander_select' && (
          <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            <div style={{ backgroundColor: 'var(--primary-light)', padding: '0.75rem', borderRadius: 'var(--radius-md)', marginBottom: '0.5rem' }}>
              <p style={{ color: 'var(--primary)', fontWeight: 700, margin: 0, fontSize: '0.95rem' }}>
                🛡️ כניסת מפקד — בחר תפקיד פיקודי:
              </p>
            </div>
            
            {currentCommanderRoles.map((roleName, idx) => (
              <button 
                key={idx}
                className="btn btn-outline" 
                style={{ padding: '0.75rem', fontSize: '0.95rem', fontWeight: 600, justifyContent: 'center', gap: '0.5rem' }}
                onClick={() => handleSelectCommanderSubRole(roleName)}
              >
                👨‍✈️ {roleName}
              </button>
            ))}

            <button 
              type="button" 
              className="btn btn-outline" 
              style={{ marginTop: '0.75rem', fontSize: '0.85rem', color: 'var(--text-muted)', border: 'none', gap: '0.3rem', justifyContent: 'center' }}
              onClick={() => setStep('main')}
            >
              <ChevronRight size={16} /> חזור לבחירת תפקיד ראשי
            </button>
          </div>
        )}

        {/* STEP 3: PHONE NUMBER INPUT */}
        {step === 'phone_input' && (
          <form onSubmit={handleSendOtp} className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', textAlign: 'right' }}>
            <div style={{ backgroundColor: 'var(--primary-light)', padding: '0.75rem', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
              <p style={{ color: 'var(--primary)', fontWeight: 700, margin: 0, fontSize: '0.95rem' }}>
                {subRoleTitle ? `מתחבר כ: ${subRoleTitle}` : (selectedRole === 'driver' ? 'מתחבר כנהג סוללה' : 'מתחבר כדורש שירות')}
              </p>
            </div>

            <div className="input-group" style={{ margin: 0 }}>
              <label className="input-label" style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <User size={16} color="var(--primary)" /> שם מלא להצגה במערכת:
              </label>
              <input 
                required 
                type="text" 
                className="input-field" 
                style={{ textAlign: 'center', fontSize: '1rem', fontWeight: 600 }}
                value={userName} 
                onChange={e => setUserName(e.target.value)} 
                placeholder="לדוג' גלעד"
              />
            </div>

            <div className="input-group" style={{ margin: 0 }}>
              <label className="input-label" style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <Phone size={16} color="var(--primary)" /> מספר טלפון להזדהות:
              </label>
              <input 
                required 
                type="tel" 
                className="input-field" 
                style={{ direction: 'ltr', textAlign: 'center', fontSize: '1.1rem', fontWeight: 600, letterSpacing: '1px' }}
                value={phone} 
                onChange={e => setPhone(e.target.value)} 
                placeholder="050-0000000"
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '0.85rem', fontSize: '1rem', fontWeight: 700, gap: '0.5rem', marginTop: '0.5rem' }}>
              <Send size={18} style={{ transform: 'scaleX(-1)' }} /> שלח קוד אימות ב-SMS
            </button>

            <button 
              type="button" 
              className="btn btn-outline" 
              style={{ fontSize: '0.85rem', color: 'var(--text-muted)', border: 'none', gap: '0.3rem', justifyContent: 'center' }}
              onClick={() => setStep(subRoleTitle ? 'commander_select' : 'main')}
            >
              <ChevronRight size={16} /> חזור לשלב הקודם
            </button>
          </form>
        )}

        {/* STEP 4: OTP CODE VERIFICATION */}
        {step === 'otp_input' && (
          <form onSubmit={handleVerifyOtp} className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', textAlign: 'right' }}>
            
            {/* Simulated SMS Notification Banner */}
            <div style={{ backgroundColor: 'rgba(16, 185, 129, 0.12)', border: '1px solid var(--success)', borderRadius: 'var(--radius-md)', padding: '0.75rem 1rem', textAlign: 'center' }}>
              <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--success)', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem' }}>
                <CheckCircle2 size={16} /> קוד אימות SMS נשלח למספר {phone}
              </p>
              <p style={{ margin: '0.35rem 0 0 0', fontSize: '0.9rem', color: 'var(--text-main)', fontWeight: 800 }}>
                🔑 קוד לבדיקה מהירה: <span style={{ color: 'var(--primary)', fontSize: '1.1rem', letterSpacing: '2px', backgroundColor: '#fff', padding: '0.1rem 0.5rem', borderRadius: '4px', border: '1px solid #ddd' }}>{generatedOtp}</span>
              </p>
            </div>

            <div className="input-group" style={{ margin: 0 }}>
              <label className="input-label" style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <KeyRound size={16} color="var(--primary)" /> הזן את קוד האימות (6 ספרות):
              </label>
              <input 
                required 
                type="text" 
                maxLength="6"
                className="input-field" 
                style={{ direction: 'ltr', textAlign: 'center', fontSize: '1.4rem', fontWeight: 800, letterSpacing: '4px' }}
                value={otpInput} 
                onChange={e => setOtpInput(e.target.value)} 
                placeholder="123456"
              />
            </div>

            {otpError && (
              <p style={{ color: 'var(--danger)', fontSize: '0.85rem', margin: 0, textAlign: 'center', fontWeight: 600 }}>
                {otpError}
              </p>
            )}

            <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '0.85rem', fontSize: '1rem', fontWeight: 700, gap: '0.5rem', marginTop: '0.5rem' }}>
              <KeyRound size={18} /> אימות והתחברות למערכת
            </button>

            <button 
              type="button" 
              className="btn btn-outline" 
              style={{ fontSize: '0.85rem', color: 'var(--text-muted)', border: 'none', gap: '0.3rem', justifyContent: 'center' }}
              onClick={() => setStep('phone_input')}
            >
              <ChevronRight size={16} /> חזור להזנת מספר טלפון
            </button>
          </form>
        )}

      </div>

      {/* CREATE NEW ENVIRONMENT MODAL */}
      {isEnvModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content animate-fade-in" style={{ maxWidth: '520px' }}>
            <div className="flex justify-between items-center" style={{ marginBottom: '1.25rem', borderBottom: '1px solid var(--text-muted)', paddingBottom: '0.75rem' }}>
              <h2 style={{ color: 'var(--primary)', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Sparkles size={22} color="var(--primary)" /> יצירת סביבה / מחלקה חדשה
              </h2>
              <button onClick={() => setIsEnvModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                <X size={22} />
              </button>
            </div>

            <form onSubmit={handleCreateNewEnvironment} style={{ textAlign: 'right' }}>
              <div className="input-group">
                <label className="input-label" style={{ fontWeight: 700 }}>
                  1. שם הסוללה / המחלקה למערכת (חובה):
                </label>
                <input 
                  required
                  type="text" 
                  className="input-field" 
                  placeholder="לדוג' סוללת אופק / מחלקת טנקים 3" 
                  value={newEnvData.title}
                  onChange={e => setNewEnvData({...newEnvData, title: e.target.value})}
                />
              </div>

              <div className="input-group">
                <label className="input-label">
                  2. תיאור היחידה / הגדוד:
                </label>
                <input 
                  type="text" 
                  className="input-field" 
                  placeholder="לדוג' גדוד 66 - חיל התותחנים" 
                  value={newEnvData.unitName}
                  onChange={e => setNewEnvData({...newEnvData, unitName: e.target.value})}
                />
              </div>

              {/* Logo Selection & File Upload */}
              <div className="input-group">
                <label className="input-label" style={{ fontWeight: 700 }}>
                  3. סמל / לוגו הסביבה (לבחירה, העלאת קובץ או קישור URL):
                </label>
                
                {/* File Upload Control */}
                <div style={{ padding: '0.65rem', border: '1px dashed var(--primary)', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--primary-light)', marginBottom: '0.65rem' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontWeight: 600, fontSize: '0.85rem', color: 'var(--primary)' }}>
                    📁 לחץ כאן להעלאת תמונת לוגו מקובץ במחשב:
                    <input 
                      type="file" 
                      accept="image/*" 
                      style={{ display: 'none' }} 
                      onChange={handleLogoFileUpload} 
                    />
                  </label>
                  {newEnvData.logoUrl && (
                    <div style={{ marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <img src={newEnvData.logoUrl} alt="תצוגה מקדימה" style={{ width: '45px', height: '45px', borderRadius: '6px', objectFit: 'cover', border: '1px solid #ccc' }} />
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>תצוגה מקדימה של הלוגו הנבחר</span>
                    </div>
                  )}
                </div>

                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.5rem' }}>
                  {[
                    { label: '🦅 בז טורף (כתום)', url: '/battery_logo.jpg' },
                    { label: '🦁 אריה סער', url: 'https://images.unsplash.com/photo-1614027164847-1b28cfe1df60?w=150&auto=format&fit=crop&q=80' },
                    { label: '🐆 נמר המדבר', url: 'https://images.unsplash.com/photo-1534188753412-3e26d0d618d6?w=150&auto=format&fit=crop&q=80' },
                    { label: '🛡️ מגן פלדה', url: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?w=150&auto=format&fit=crop&q=80' }
                  ].map((preset, i) => (
                    <button
                      key={i}
                      type="button"
                      className={`btn ${newEnvData.logoUrl === preset.url ? 'btn-primary' : 'btn-outline'}`}
                      style={{ padding: '0.35rem 0.65rem', fontSize: '0.8rem' }}
                      onClick={() => setNewEnvData({...newEnvData, logoUrl: preset.url})}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>

                <input 
                  type="text" 
                  className="input-field" 
                  placeholder="או הזן קישור URL חיצוני לתמונת הלוגו..." 
                  value={newEnvData.logoUrl}
                  onChange={e => setNewEnvData({...newEnvData, logoUrl: e.target.value})}
                />
              </div>

              {/* Color Theme Selector & Native Full Spectrum Color Picker */}
              <div className="input-group">
                <label className="input-label" style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <Palette size={16} /> 4. בחירת צבע העיצוב הראשי (פלטת צבעים מורחבת + בוחר צבעים חופשי):
                </label>
                
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '0.5rem', marginBottom: '0.75rem' }}>
                  {[
                    { name: 'כתום סוללה מקורי', color: '#D97706' },
                    { name: 'כחול נייבי פיקודי', color: '#1E3A8A' },
                    { name: 'ירוק זית זית', color: '#15803D' },
                    { name: 'אדום תותחנים', color: '#B91C1C' },
                    { name: 'סגול מלכותי', color: '#6B21A8' },
                    { name: 'חום מדבר/שריון', color: '#78350F' },
                    { name: 'אפור פלדה טקטי', color: '#334155' },
                    { name: 'ירוק טורקיז מנטה', color: '#0F766E' },
                    { name: 'צהוב זהב אופק', color: '#EAB308' },
                    { name: 'אדום-ורוד סער', color: '#E11D48' }
                  ].map(c => (
                    <button
                      key={c.color}
                      type="button"
                      onClick={() => setNewEnvData({...newEnvData, primaryColor: c.color})}
                      style={{ 
                        display: 'flex',
                        alignItems: 'center',
                        justify: 'center',
                        height: '32px',
                        borderRadius: 'var(--radius-sm)', 
                        backgroundColor: c.color, 
                        border: newEnvData.primaryColor === c.color ? '3px solid #000' : '1px solid rgba(0,0,0,0.15)',
                        color: '#fff',
                        fontSize: '0.7rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                        boxShadow: newEnvData.primaryColor === c.color ? '0 0 0 2px #fff inset' : 'none',
                        transition: 'transform 0.15s'
                      }}
                      title={c.name}
                    >
                      {newEnvData.primaryColor === c.color ? '✓' : ''}
                    </button>
                  ))}
                </div>

                {/* Native Full Spectrum Color Picker */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', backgroundColor: 'var(--surface)', padding: '0.5rem 0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--text-muted)' }}>
                  <label style={{ fontSize: '0.825rem', fontWeight: 600, color: 'var(--text-main)' }}>
                    🎨 בחירת צבע מותאם אישית (כל ספקטרום ה-RGB):
                  </label>
                  <input 
                    type="color" 
                    value={newEnvData.primaryColor}
                    onChange={e => setNewEnvData({...newEnvData, primaryColor: e.target.value})}
                    style={{ width: '40px', height: '32px', border: 'none', borderRadius: '4px', cursor: 'pointer', backgroundColor: 'transparent' }}
                  />
                  <span style={{ fontSize: '0.85rem', fontWeight: 700, direction: 'ltr', color: 'var(--primary)' }}>
                    {newEnvData.primaryColor}
                  </span>
                </div>
              </div>

              {/* Commander Roles Definition */}
              <div className="input-group">
                <label className="input-label" style={{ fontWeight: 700 }}>
                  5. הגדרת בעלי תפקידים (תפקידי מפקדים לכניסה):
                </label>
                <input 
                  type="text" 
                  className="input-field" 
                  value={newEnvData.commanderRolesStr}
                  onChange={e => setNewEnvData({...newEnvData, commanderRolesStr: e.target.value})}
                  placeholder="הפרד בפסיקים (לדוגמה: כניסת מסול, כניסת סמסול, כניסת קצין ניהול)"
                />
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  💡 הזן תפקידים מופרדים בפסיקים שיופיעו בכפתור "כניסת מפקד" בסביבה זו.
                </span>
              </div>

              <div className="flex justify-end gap-2" style={{ marginTop: '1.5rem' }}>
                <button type="button" className="btn btn-outline" onClick={() => setIsEnvModalOpen(false)}>ביטול</button>
                <button type="submit" className="btn btn-primary" style={{ fontWeight: 700 }}>
                  ✨ צור והפעל סביבה חדשה
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* NEW USER REGISTRATION MODAL */}
      {isRegisterModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content animate-fade-in" style={{ maxWidth: '480px' }}>
            <div className="flex justify-between items-center" style={{ marginBottom: '1.25rem', borderBottom: '1px solid var(--text-muted)', paddingBottom: '0.75rem' }}>
              <h2 style={{ color: 'var(--primary)', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                📝 הרשמת משתמש חדש למערכת
              </h2>
              <button onClick={() => setIsRegisterModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                <X size={22} />
              </button>
            </div>

            {regSuccessMessage ? (
              <div style={{ textAlign: 'center', padding: '1.5rem 0' }}>
                <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>⏳</div>
                <h3 style={{ color: 'var(--primary)', marginBottom: '0.5rem' }}>בקשת ההרשמה נקלטה בהצלחה!</h3>
                <p style={{ color: 'var(--text-main)', fontSize: '0.925rem', lineHeight: '1.5', backgroundColor: 'var(--primary-light)', padding: '1rem', borderRadius: 'var(--radius-md)' }}>
                  בקשתך עבור <strong>{regData.name}</strong> הועברה ל-<strong>אישור מפקד בלשונית הניהול</strong>.<br />
                  לאחר אישור המפקד, תוכל להתחבר לפי מספר הטלפון: <strong>{regData.phone}</strong>.
                </p>
                <button 
                  className="btn btn-primary" 
                  style={{ width: '100%', marginTop: '1.25rem', padding: '0.75rem', fontWeight: 700 }}
                  onClick={() => setIsRegisterModalOpen(false)}
                >
                  הבנתי, תודה
                </button>
              </div>
            ) : (
              <form onSubmit={handleRegisterSubmit} style={{ textAlign: 'right' }}>
                <div className="input-group">
                  <label className="input-label" style={{ fontWeight: 700 }}>
                    שם מלא (חובה):
                  </label>
                  <input 
                    required
                    type="text" 
                    className="input-field" 
                    placeholder="לדוג' ישראל ישראלי" 
                    value={regData.name}
                    onChange={e => setRegData({...regData, name: e.target.value})}
                  />
                </div>

                <div className="input-group">
                  <label className="input-label" style={{ fontWeight: 700 }}>
                    מספר טלפון להתחברות (חובה):
                  </label>
                  <input 
                    required
                    type="tel" 
                    className="input-field" 
                    placeholder="050-0000000" 
                    style={{ direction: 'ltr', textAlign: 'center', fontWeight: 600 }}
                    value={regData.phone}
                    onChange={e => setRegData({...regData, phone: e.target.value})}
                  />
                </div>

                <div className="input-group">
                  <label className="input-label" style={{ fontWeight: 700 }}>
                    סוג תפקיד מבוקש:
                  </label>
                  <select 
                    className="input-field" 
                    value={regData.requested_role}
                    onChange={e => setRegData({...regData, requested_role: e.target.value})}
                  >
                    <option value="נהג סוללה">🚗 נהג סוללה</option>
                    <option value="דורש שירות">👤 דורש שירות</option>
                    <option value="מפקד">🛡️ מפקד</option>
                  </select>
                </div>

                <div className="input-group">
                  <label className="input-label" style={{ fontWeight: 700 }}>
                    סוג שירות בסוללה:
                  </label>
                  <div style={{ display: 'flex', gap: '1rem' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', cursor: 'pointer', fontWeight: 600 }}>
                      <input 
                        type="radio" 
                        name="reg_service_type" 
                        checked={regData.service_type === 'סדיר'} 
                        onChange={() => setRegData({...regData, service_type: 'סדיר'})}
                      />
                      🟢 סדיר
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', cursor: 'pointer', fontWeight: 600 }}>
                      <input 
                        type="radio" 
                        name="reg_service_type" 
                        checked={regData.service_type === 'מילואים'} 
                        onChange={() => setRegData({...regData, service_type: 'מילואים'})}
                      />
                      🔵 מילואים
                    </label>
                  </div>
                </div>

                <div className="input-group">
                  <label className="input-label">
                    הערות / פירוט נוסף למפקד (אופציונלי):
                  </label>
                  <textarea 
                    className="input-field" 
                    rows={2}
                    placeholder="רשום פרטים נוספים שיסייעו למפקד לאשר את הרשמתך..." 
                    value={regData.notes}
                    onChange={e => setRegData({...regData, notes: e.target.value})}
                  />
                </div>

                <div style={{ backgroundColor: 'var(--primary-light)', padding: '0.65rem', borderRadius: 'var(--radius-md)', marginBottom: '1.25rem', fontSize: '0.8rem', color: 'var(--primary)' }}>
                  🛡️ שימו לב: הרשמתך תישלח לאישור מפקד בלשונית ניהול. תוכל להתחבר למערכת רק לאחר אישורה.
                </div>

                <div className="flex justify-end gap-2">
                  <button type="button" className="btn btn-outline" onClick={() => setIsRegisterModalOpen(false)}>ביטול</button>
                  <button type="submit" className="btn btn-primary" style={{ fontWeight: 700 }}>
                    📤 שלח לבקשת אישור מפקד
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

    </div>
  );
}
