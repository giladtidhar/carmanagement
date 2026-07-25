import React from 'react';
import { X, Info, ShieldCheck, Car, Calendar, Award } from 'lucide-react';

export default function AboutSystemModal({ isOpen, onClose, activeEnvironment }) {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay" style={{ zIndex: 9999 }}>
      <div className="modal-content animate-fade-in" style={{ maxWidth: '540px', padding: '1.75rem' }}>
        
        {/* MODAL HEADER */}
        <div className="flex justify-between items-center" style={{ marginBottom: '1.25rem', borderBottom: '1px solid var(--primary-light)', paddingBottom: '0.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <div style={{ padding: '0.5rem', backgroundColor: 'var(--primary-light)', borderRadius: 'var(--radius-md)', color: 'var(--primary)' }}>
              <Info size={22} />
            </div>
            <div>
              <h3 style={{ margin: 0, color: 'var(--primary)', fontSize: '1.2rem', fontWeight: 800 }}>
                ℹ️ אודות המערכת
              </h3>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                {activeEnvironment?.title || 'סוללת בז טורף'} - גדוד 66
              </span>
            </div>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
            <X size={22} />
          </button>
        </div>

        {/* SYSTEM DESCRIPTION (UNDER 200 WORDS) */}
        <div style={{ backgroundColor: 'var(--background)', padding: '1.25rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--text-muted)', lineHeight: '1.65', color: 'var(--text-main)', fontSize: '0.92rem', marginBottom: '1.25rem' }}>
          <p style={{ margin: '0 0 0.85rem 0', fontWeight: 600 }}>
            <strong>מערכת ניהול צי רכב ופיקוד משימות</strong> הינה פלטפורמה דיגיטלית חכמה ומתקדמת המיועדת ל{activeEnvironment?.title || 'סוללת בז טורף'} (גדוד 66) לשילוח, מעקב ובקרה מבצעית מלאה על צי הרכבים והנהגים.
          </p>
          <p style={{ margin: '0 0 0.85rem 0' }}>
            המערכת מרכזת בזמן אמת את תמונת מצב הרכבים, מעקב טיפולים תקופתיים, בחינות חודשיות וטסטים שנתיים כולל התראות חריגה וייצוא דוחות מרוכזים בפורמט Excel, PDF ו-PNG.
          </p>
          <p style={{ margin: 0 }}>
            בנוסף, המערכת כוללת מטריצה שבועית לסידור עבודה ושיבוץ נהגים, ניהול הסמכות פיקודיות (מפקד/משלח משימה), פורטל הגשת בקשות נסיעה לדורשי שירות, ומערכת משובים ודירוגי ביצועים כולל תמיכה במשוב אנונימי ואישור מפקדים.
          </p>
        </div>

        {/* SYSTEM CAPABILITIES BADGES */}
        <div className="grid grid-cols-2" style={{ gap: '0.75rem', marginBottom: '1.25rem' }}>
          <div style={{ padding: '0.65rem', backgroundColor: 'var(--surface)', borderRadius: 'var(--radius-md)', border: '1px solid var(--primary-light)', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem', fontWeight: 600 }}>
            <Car size={16} color="var(--primary)" /> מעקב טיפולים וטסטים בלייב
          </div>
          <div style={{ padding: '0.65rem', backgroundColor: 'var(--surface)', borderRadius: 'var(--radius-md)', border: '1px solid var(--primary-light)', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem', fontWeight: 600 }}>
            <Calendar size={16} color="var(--primary)" /> מטריצה שבועית לסידור עבודה
          </div>
          <div style={{ padding: '0.65rem', backgroundColor: 'var(--surface)', borderRadius: 'var(--radius-md)', border: '1px solid var(--primary-light)', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem', fontWeight: 600 }}>
            <Award size={16} color="var(--primary)" /> ניהול הסמכות מפקד ומשלח
          </div>
          <div style={{ padding: '0.65rem', backgroundColor: 'var(--surface)', borderRadius: 'var(--radius-md)', border: '1px solid var(--primary-light)', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem', fontWeight: 600 }}>
            <ShieldCheck size={16} color="var(--primary)" /> משובים ואישור מפקדים
          </div>
        </div>

        <div className="flex justify-end">
          <button className="btn btn-primary" onClick={onClose}>הבנתי, תודה</button>
        </div>

      </div>
    </div>
  );
}
