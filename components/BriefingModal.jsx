import React, { useState } from 'react';
import { ShieldCheck, CheckCircle2, AlertTriangle, FileText, X, User, Car, Clock } from 'lucide-react';

export default function BriefingModal({ isOpen, onClose, onConfirm, taskDetails }) {
  const [activeTab, setActiveTab] = useState('dispatcher'); // 'dispatcher' | 'commander' | 'driver'
  const [hasConfirmed, setHasConfirmed] = useState(false);

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" style={{ zIndex: 100 }}>
      <div className="modal-content animate-fade-in" style={{ maxWidth: '850px', maxHeight: '90vh', overflowY: 'auto' }}>
        
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid var(--primary)', paddingBottom: '1rem', marginBottom: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ padding: '0.5rem', backgroundColor: 'var(--primary-light)', borderRadius: 'var(--radius-md)', color: 'var(--primary)' }}>
              <ShieldCheck size={28} />
            </div>
            <div>
              <h2 style={{ margin: 0, color: 'var(--primary)', fontSize: '1.4rem' }}>
                📜 דגשי גדוד 66 לשילוח ופיקוד משימה (בלמ"ס)
              </h2>
              <p style={{ margin: '0.2rem 0 0 0', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                תדריך בטיחות מחייב לחתימה בתחילת כל משימת נהיגה - לכל משימה ובכל גזרה 6/6
              </p>
            </div>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
            <X size={24} />
          </button>
        </div>

        {/* Task Quick Summary */}
        {taskDetails && (
          <div style={{ padding: '0.75rem 1rem', backgroundColor: 'rgba(59, 130, 246, 0.08)', borderRadius: 'var(--radius-md)', borderRight: '4px solid var(--primary)', marginBottom: '1.25rem', display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
            <div><strong>משימה:</strong> {taskDetails.type || taskDetails.taskType || 'נסיעה מבצעית'}</div>
            <div><strong>רכב:</strong> {taskDetails.vehicle || taskDetails.vehiclePlate || 'צי הנהג'}</div>
            <div><strong>זמנים:</strong> {taskDetails.time || 'היום'}</div>
          </div>
        )}

        {/* Tabs for PDF Sections */}
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.25rem', borderBottom: '1px solid var(--text-muted)', paddingBottom: '0.5rem' }}>
          <button
            type="button"
            className={`btn ${activeTab === 'dispatcher' ? 'btn-primary' : 'btn-outline'}`}
            style={{ fontSize: '0.85rem', padding: '0.4rem 0.85rem' }}
            onClick={() => setActiveTab('dispatcher')}
          >
            📋 משלח המשימה
          </button>
          <button
            type="button"
            className={`btn ${activeTab === 'commander' ? 'btn-primary' : 'btn-outline'}`}
            style={{ fontSize: '0.85rem', padding: '0.4rem 0.85rem' }}
            onClick={() => setActiveTab('commander')}
          >
            👮 אחריות מפקד המשימה
          </button>
          <button
            type="button"
            className={`btn ${activeTab === 'driver' ? 'btn-primary' : 'btn-outline'}`}
            style={{ fontSize: '0.85rem', padding: '0.4rem 0.85rem' }}
            onClick={() => setActiveTab('driver')}
          >
            🚚 אחריות הנהג / הנוהג
          </button>
        </div>

        {/* TAB 1: משלח המשימה */}
        {activeTab === 'dispatcher' && (
          <div className="animate-fade-in" style={{ fontSize: '0.9rem', lineHeight: 1.7 }}>
            <h4 style={{ color: 'var(--primary)', marginBottom: '0.5rem' }}>📌 הנחיות ודגשי משלח המשימה:</h4>
            <ul style={{ paddingRight: '1.25rem', margin: 0, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <li><strong>תדרוך מפקד ונהג:</strong> תדרך יחד את מפקד המשימה והנהג/נוהג, הגדר את מפקד המשימה.</li>
              <li><strong>שעות שינה וכשירות:</strong> ודא כי הנהג/נוהג ומפקד המשימה ישנו לפחות <strong>7 שעות שינה</strong> וכשירים למשימה זו.</li>
              <li><strong>התאמת רכב:</strong> ודא את הצורך בנסיעה, התאמת סוג הרכב לנסיעה.</li>
              <li><strong>בדיקת מסמכים ורישיונות:</strong> בדוק את מסמכי ורישיונות הרכב והנהג/נוהג כולל טופס עייפות אצל הנהג/נוהג (חובת חולשות וחזוקות ותדרוך בהתאם), כולל הכשרת הנהג/נוהג על סוג הרכב.</li>
              <li><strong>אישור משימה:</strong> ודא כי המשימה אושרה ונמצאת באקסל קבוצת נסיעות 66.</li>
              <li><strong>ביצוע תדריך מקיף הכולל:</strong>
                <ul style={{ paddingRight: '1rem', marginTop: '0.25rem', color: 'var(--text-main)' }}>
                  <li>אופי המשימה (מבצעי, אימון, שגרה) והסיכונים האפשריים.</li>
                  <li>הגדר ציר נסיעה (כולל מספרי כבישים), תחנת עקירה מוגדרת להתרעננות, מקומות חניה מוגדרים.</li>
                  <li>שים דגש על מז"א ונתיביים בדרך כחלק מביצוע ניהול סיכונים לשמישת החניה.</li>
                  <li>בדוק כי לצורת יש את מספרי הטלפון לחירום (כביש 6 *6116, חמ"ל 08-8576028).</li>
                  <li>איסור חציית מסילות רכבת שלא במקום מוגדר.</li>
                  <li>ודא כי יש מפת כבישים אדומים ומפת גשרים ובדוק האם עוברים דרכם ותדרך בהתאם.</li>
                  <li>ודא כי הנהג/נוהג מכיר את קוד הדלק לרכב.</li>
                  <li>תדרך לגבי המהירות המותרת לנסיעה בכביש ובשטח (כביש - עפ"י חוק התעבורה, שטח - עד 20 קמ"ש).</li>
                  <li>תדריך על ביצוע נוהל התהפכות עפ"י מפקד המשימה והנהג/נוהג.</li>
                  <li>חובת חגירת חגורות בטיחות מלפנים ומאחור.</li>
                  <li>חובת מכוון קרקעי וחדירתו שהנהג/נוהג לאחור יהיה עם חלון פתוח ועפ"י הנהלים (נדרש מכוון קרקעי לכל רכב עם לוחית רישוי שחורה).</li>
                  <li>חובת דיווח על כל עצירה, אירוע בטיחות, משמעת, שינוי מסלול הנסיעה.</li>
                  <li>איסור שימוש בטלפון נייד/עישון בזמן נהיגה - חובה 2 ידיים על ההגה!</li>
                  <li>חתימה על כרטיס העבודה.</li>
                  <li>ברכבי מאן, דודג', פורד וסילברדו - ודא שאוראה מעל חצי מיכל.</li>
                  <li>וידוא תקינות מצלמת דרך ומערכת המובילאיי טרם הנסיעה - <strong>במידה והמובילאיי אינו שמיש אסור לשלוח את המשימה!</strong></li>
                </ul>
              </li>
            </ul>
          </div>
        )}

        {/* TAB 2: אחריות מפקד המשימה */}
        {activeTab === 'commander' && (
          <div className="animate-fade-in" style={{ fontSize: '0.9rem', lineHeight: 1.7 }}>
            <h4 style={{ color: 'var(--primary)', marginBottom: '0.5rem' }}>👮 הנחיות ואחריות מפקד המשימה:</h4>
            <ul style={{ paddingRight: '1.25rem', margin: 0, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <li><strong>אחראי על הרכב והנהג:</strong> מפקד המשימה הוא המפקד ברכב מקצה לקצה.</li>
              <li><strong>מסלול הנסיעה:</strong> לבצע את המשימה במסלול המתוכנן בדיוק ללא סטיות.</li>
              <li><strong>חגורות בטיחות:</strong> לוודא כי כל הנוסעים ברכב חגורים.</li>
              <li><strong>עיגון ציוד:</strong> לוודא שהציוד מעוגן בתא הנהג, בתא המטען ובארגז הרכב.</li>
              <li><strong>נוהל התהפכות:</strong> ביצוע נוהל התהפכות במידת הצורך.</li>
              <li><strong>מעקב אחר הנהג:</strong> לעקוב אחר פעולות הנהג במהלך הנסיעה, לוודא קיום הוראות בטיחות ולהעיר לו כנדרש.</li>
              <li><strong>ניטור עייפות הנהג:</strong> לוודא כי הנהג ערני במשך כל המשימה. במקרה והנהג עייף, על מפקד המשימה לעצור את הנסיעה במקום בטוח לביצוע התרעננות.</li>
              <li><strong>מניעת הסחי דעת:</strong> מפקד המשימה יענה לטלפון במידת הצורך, יפעיל אמצעי אלקטרוניקה, רדיו, קשר וניווט עבור הנהג.</li>
              <li><strong>דיווח אירועי בטיחות:</strong> במידה וארע אירוע בטיחותי/משמעתי יש לעצור בבטחה ולדווח לחמ"ל הגדוד ולמפקדים.</li>
              <li><strong>דיווח סיום משימה:</strong> לדווח למפקד המשלח ולמפקד ישיר על סיום משימת הנהיגה.</li>
              <li><strong>סדר וניקיון:</strong> נדרש לוודא כי הרכב נקי ומסודר בסוף המשימה.</li>
            </ul>
          </div>
        )}

        {/* TAB 3: אחריות הנהג / הנוהג */}
        {activeTab === 'driver' && (
          <div className="animate-fade-in" style={{ fontSize: '0.9rem', lineHeight: 1.7 }}>
            <h4 style={{ color: 'var(--primary)', marginBottom: '0.5rem' }}>🚚 הנחיות ואחריות הנהג / הנוהג:</h4>
            <ul style={{ paddingRight: '1.25rem', margin: 0, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <li><strong>רישיונות בתוקף:</strong> בהתאם לרישיון הנהיגה הצבאי והאזרחי והיתרי הנהיגה שברשותי הנני מורשה לנהוג ברכב זה.</li>
              <li><strong>כשירות בריאותית ושעות שינה:</strong> אני כשיר בריאותית ויודע שעלי לפעול בהתאם למגבלת שעות נהיגה - <strong>לפחות 7 שעות שינה מלאות</strong>.</li>
              <li><strong>אי-חריגה מהציר:</strong> אין בסמכותי לחרוג מציר הנסיעה שנלקח מראש אלא באישור משלח המשימה.</li>
              <li><strong>תדריך הלוך-חזור:</strong> תדריך המשימה שקיבלתי כולל את מסלול הנסיעה בדרך חזרה.</li>
              <li><strong>איסור מנוע פועל בחניה:</strong> לא יועמד רכב בחניה כשמנוע פועל מעל פרק זמן העולה על 5 דקות.</li>
              <li><strong>מסמכי חובה ברכב:</strong> כרטיס עבודה, רישיון רכב, ספר רכב וכנף טכנולוגי.</li>
              <li><strong>בדיקה חזותית ודיווח נזקים:</strong> בדיקה חזותית לאיתור פגיעות/סימני נזילות שמן על הקרקע מתחת לרכב לפני תחילת נסיעה.</li>
              <li><strong>בדיקת מערכות ואורות:</strong> בדיקת תקינות אורות ראשים, אורות סימון, פנסים, מגבים, מתזים ובלמים.</li>
              <li><strong>מערכת עירא-דרא:</strong> המערכת מגיבה בעת העברת כרטיס חוגר. חל איסור לנסוע ברכב בו המערכת אינה תקינה!</li>
              <li><strong>ציוד חירום ברכב:</strong> מדבקת "איך אני נוהג", כלי נהג תקינים, אפוד זוהר, מטף וערכת עזרה ראשונה.</li>
              <li><strong>ברכבי אוויר / בלמים:</strong> בדיקת תקינות שרשרת אבטחה ווידוא שאין דליפת אוויר ממיכל האוויר.</li>
            </ul>
          </div>
        )}

        {/* Confirmation Checkbox & Action Button */}
        <div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '2px solid var(--text-muted)', backgroundColor: 'rgba(16, 185, 129, 0.05)', padding: '1rem', borderRadius: 'var(--radius-md)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '1rem' }}>
            <input 
              type="checkbox" 
              id="briefing_confirm_checkbox" 
              checked={hasConfirmed} 
              onChange={e => setHasConfirmed(e.target.checked)} 
              style={{ width: '1.35rem', height: '1.35rem', cursor: 'pointer' }}
            />
            <label htmlFor="briefing_confirm_checkbox" style={{ margin: 0, fontWeight: 700, fontSize: '0.95rem', cursor: 'pointer', color: 'var(--success)' }}>
              אני מאשר/ת כי קראתי בעיון את דגשי גדוד 66, הנני כשיר/ה לנהיגה (לפחות 7 שעות שינה) ומורשה/ת לביצוע המשימה
            </label>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
            <button type="button" className="btn btn-outline" onClick={onClose}>
              סגור
            </button>
            <button 
              type="button" 
              className="btn btn-primary" 
              style={{ backgroundColor: hasConfirmed ? 'var(--success)' : 'var(--text-muted)', borderColor: hasConfirmed ? 'var(--success)' : 'var(--text-muted)', cursor: hasConfirmed ? 'pointer' : 'not-allowed' }}
              disabled={!hasConfirmed}
              onClick={() => {
                if (hasConfirmed) {
                  onConfirm();
                }
              }}
            >
              <CheckCircle2 size={18} /> ✅ אשר דגשים והתחל משימה
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
