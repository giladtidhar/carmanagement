import React, { useState } from 'react';
import { Star, ShieldCheck, Clock, ThumbsUp, ThumbsDown, MessageSquare, X, Send, Sparkles } from 'lucide-react';

export default function FeedbackModal({ isOpen, onClose, onSubmit, taskDetails, userRole = 'driver' }) {
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [overallRating, setOverallRating] = useState(5);
  const [overallDetail, setOverallDetail] = useState('');

  const [safetyRating, setSafetyRating] = useState(5);
  const [safetyDetail, setSafetyDetail] = useState('');

  const [wellbeingRating, setWellbeingRating] = useState(5);
  const [wellbeingDetail, setWellbeingDetail] = useState('');

  const [punctualityRating, setPunctualityRating] = useState(5);
  const [punctualityDetail, setPunctualityDetail] = useState('');

  const [comments, setComments] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const itemDetails = [
      overallDetail ? `חוויה כללית: ${overallDetail}` : null,
      safetyDetail ? `בטיחות: ${safetyDetail}` : null,
      wellbeingDetail ? `ערנות ותחושת ביטחון: ${wellbeingDetail}` : null,
      punctualityDetail ? `דייקנות ומסלול: ${punctualityDetail}` : null,
      comments ? `הערות נוספות: ${comments}` : null
    ].filter(Boolean);

    const submitterName = isAnonymous 
      ? '🔒 משוב אנונימי' 
      : (userRole === 'driver' ? (taskDetails?.driverName || 'הנהג') : (taskDetails?.requester_name || 'דורש המשימה'));

    const feedbackObj = {
      id: 'fb_' + Math.random().toString(36).substr(2, 9),
      driverUid: taskDetails?.driverUid || 'user123',
      driverName: taskDetails?.driverName || 'דני נהג',
      submittedBy: submitterName,
      submitterRole: userRole,
      isAnonymous,
      taskType: taskDetails?.type || taskDetails?.taskType || 'נסיעה',
      date: new Date().toISOString().split('T')[0],
      overallRating,
      overallDetail,
      safetyRating, // 1 to 5 stars
      safetyDetail,
      wellbeingRating,
      wellbeingDetail,
      punctualityRating,
      punctualityDetail,
      comments: itemDetails.length > 0 ? itemDetails.join(' | ') : 'ללא פירוט נוסף',
      status: 'ממתין לאישור מפקד',
      is_approved_by_commander: false
    };

    onSubmit(feedbackObj);
    alert(`💬 המשוב ${isAnonymous ? '(אנונימי) ' : ''}נשלח בהצלחה! המשוב יופיע בלוח הנהג רק לאחר אישור מפקד בלשונית הניהול.`);
    onClose();
  };

  const renderStarSection = (numberStr, title, rating, setRating, detail, setDetail, detailPlaceholder, starColor = '#F59E0B') => {
    return (
      <div style={{ marginBottom: '1.25rem', backgroundColor: 'var(--background)', padding: '1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--primary-light)', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
          <label style={{ fontWeight: 700, color: 'var(--primary)', fontSize: '0.95rem', margin: 0 }}>
            {numberStr}. {title}
          </label>
          <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)' }}>
            {rating > 0 ? `${rating} / 5 ⭐` : 'בחר דירוג'}
          </span>
        </div>

        {/* 5-Star Rating Buttons */}
        <div style={{ display: 'flex', gap: '0.4rem', justifyContent: 'center', margin: '0.4rem 0' }}>
          {[1, 2, 3, 4, 5].map(star => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              style={{ 
                background: 'none', 
                border: 'none', 
                cursor: 'pointer', 
                fontSize: '1.9rem', 
                color: star <= rating ? starColor : '#E5E7EB', 
                transition: 'transform 0.15s ease, color 0.15s ease',
                transform: star <= rating ? 'scale(1.1)' : 'scale(1)'
              }}
              title={`${star} כוכבים`}
            >
              ★
            </button>
          ))}
        </div>

        {/* Dynamic Optional Open Detail Section (Pops up after selecting stars) */}
        {rating > 0 && (
          <div className="animate-fade-in" style={{ marginTop: '0.75rem', backgroundColor: 'var(--surface)', padding: '0.65rem 0.85rem', borderRadius: 'var(--radius-md)', border: '1px dashed var(--text-muted)' }}>
            <label style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '0.35rem', marginBottom: '0.35rem' }}>
              <MessageSquare size={13} /> פירוט / נימוק לדירוג זה (רשות):
            </label>
            <input 
              type="text" 
              className="input-field" 
              style={{ fontSize: '0.85rem', padding: '0.4rem 0.65rem' }} 
              value={detail} 
              onChange={e => setDetail(e.target.value)} 
              placeholder={detailPlaceholder || 'רשום פירוט או דגשים נוספים (אופציונלי)...'} 
            />
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="modal-overlay" style={{ zIndex: 110 }}>
      <div className="modal-content animate-fade-in" style={{ maxWidth: '580px', maxHeight: '90vh', overflowY: 'auto' }}>
        
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', items: 'center', borderBottom: '1px solid var(--text-muted)', paddingBottom: '0.85rem', marginBottom: '1.25rem' }}>
          <div>
            <h2 style={{ margin: 0, color: 'var(--primary)', fontSize: '1.35rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              ⭐ משוב ודירוג סיום נסיעה
            </h2>
            <p style={{ margin: '0.2rem 0 0 0', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              {userRole === 'driver' ? 'דירוג חווית הנהיגה, הבטיחות וכשירות הנסיעה' : 'משוב על הנהג, בטיחות הנסיעה והעמידה בלו"ז'}
            </p>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          
          {/* Question 1: Overall Rating */}
          {renderStarSection(
            '1',
            'איך הייתה הנסיעה באופן כללי?',
            overallRating,
            setOverallRating,
            overallDetail,
            setOverallDetail,
            'פרט על החוויה הכללית בנסיעה זו...',
            '#F59E0B'
          )}

          {/* Question 2: Safety Rating (Stars + Detail) */}
          {renderStarSection(
            '2',
            'בטיחות הנסיעה ונהיגה זהירה עפ"י הנהלים',
            safetyRating,
            setSafetyRating,
            safetyDetail,
            setSafetyDetail,
            'האם היו חריגות בטיחות, המהירות או שמירת המרחק?',
            '#10B981'
          )}

          {/* Question 3: Driver Wellbeing / Feeling Safe */}
          {renderStarSection(
            '3',
            userRole === 'driver' ? 'תחושת ערנות, כשירות וביטחון בנהיגה' : 'תחושת ביטחון, ערנות ונינוחות עם הנהג',
            wellbeingRating,
            setWellbeingRating,
            wellbeingDetail,
            setWellbeingDetail,
            'פרט לגבי תחושת העייפות, ההתרעננות או הערנות...',
            '#3B82F6'
          )}

          {/* Question 4: Punctuality & Route Precision */}
          {renderStarSection(
            '4',
            'עמידה בזמנים ודיוק במסלול לפי קוד רם',
            punctualityRating,
            setPunctualityRating,
            punctualityDetail,
            setPunctualityDetail,
            'האם היו עיכובים, עומסים או סטיות מהמסלול המתוכנן?',
            '#8B5CF6'
          )}

          {/* Question 5: General Comments */}
          <div className="input-group" style={{ marginBottom: '1.25rem' }}>
            <label className="input-label" style={{ fontWeight: 700, color: 'var(--primary)' }}>
              5. סיכום / הערות ודגשים נוספים (רשות)
            </label>
            <textarea
              className="input-field"
              rows={2}
              value={comments}
              onChange={e => setComments(e.target.value)}
              placeholder="רשום כל הערה כללית נוספת לגבי הנסיעה..."
            />
          </div>

          {/* Anonymous Feedback Checkbox Toggle */}
          <div style={{ backgroundColor: 'rgba(59, 130, 246, 0.06)', padding: '0.85rem 1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--primary-light)', marginBottom: '1.25rem' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', cursor: 'pointer', fontWeight: 700, color: 'var(--primary)', margin: 0, fontSize: '0.92rem' }}>
              <input 
                type="checkbox" 
                style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                checked={isAnonymous} 
                onChange={e => setIsAnonymous(e.target.checked)} 
              />
              🔒 הגש משוב זה בצורה אנונימית (השם שלך לא יוצג לנהג)
            </label>
            {isAnonymous && (
              <p style={{ margin: '0.35rem 1.6rem 0 0', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                בבחירת משוב אנונימי, זהותך תישמר בסודיות והמשוב יופיע במערכת כ"🔒 משוב אנונימי".
              </p>
            )}
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
            <button type="button" className="btn btn-outline" onClick={onClose}>ביטול</button>
            <button type="submit" className="btn btn-primary" style={{ padding: '0.65rem 1.25rem', fontSize: '0.95rem', fontWeight: 700, gap: '0.5rem' }}>
              <Send size={16} /> שלח משוב סיום נסיעה
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}
