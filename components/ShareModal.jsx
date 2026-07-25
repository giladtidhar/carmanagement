import React, { useState } from 'react';
import { X, Copy, Check, Share2, QrCode, Send } from 'lucide-react';

export default function ShareModal({ isOpen, onClose }) {
  const [copied, setCopied] = useState(false);
  const [showQrCode, setShowQrCode] = useState(false);

  if (!isOpen) return null;

  const siteUrl = window.location.href;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(siteUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleWhatsAppShare = () => {
    const text = encodeURIComponent(`👋 שלום! מוזמן להתחבר למערכת ניהול צי רכב ופיקוד משימות (סוללת בז טורף):\n${siteUrl}`);
    window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank');
  };

  // Generate clean SVG QR code placeholder
  const qrSvgUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(siteUrl)}`;

  return (
    <div className="modal-overlay" style={{ zIndex: 9999 }}>
      <div className="modal-content animate-fade-in" style={{ maxWidth: '480px', padding: '1.75rem' }}>
        
        {/* MODAL HEADER */}
        <div className="flex justify-between items-center" style={{ marginBottom: '1.25rem', borderBottom: '1px solid var(--primary-light)', paddingBottom: '0.75rem' }}>
          <h3 style={{ margin: 0, color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.2rem', fontWeight: 800 }}>
            <Share2 size={22} /> 🔗 שיתוף המערכת
          </h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
            <X size={22} />
          </button>
        </div>

        <p style={{ margin: '0 0 1rem 0', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          שתף את הקישור או הברקוד להתחברות מהירה למערכת ניהול צי רכב (סוללת בז טורף):
        </p>

        {/* SHARE LINK INPUT & COPY BUTTON */}
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.25rem' }}>
          <input 
            type="text" 
            readOnly 
            className="input-field" 
            value={siteUrl} 
            style={{ fontSize: '0.85rem', direction: 'ltr', textAlign: 'left', fontWeight: 600, flex: 1 }} 
          />
          <button 
            className={`btn ${copied ? 'btn-primary' : 'btn-outline'}`}
            style={{ padding: '0.6rem 1rem', fontSize: '0.85rem', fontWeight: 700, gap: '0.4rem', backgroundColor: copied ? '#10B981' : 'transparent', color: copied ? '#fff' : 'var(--primary)' }}
            onClick={handleCopyLink}
          >
            {copied ? <><Check size={16} /> הועתק!</> : <><Copy size={16} /> העתק</>}
          </button>
        </div>

        {/* ACTION BUTTONS ROW */}
        <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.25rem' }}>
          <button 
            className="btn btn-primary" 
            style={{ flex: 1, backgroundColor: '#25D366', borderColor: '#25D366', justifyContent: 'center', gap: '0.4rem', fontWeight: 700 }}
            onClick={handleWhatsAppShare}
          >
            <Send size={16} /> 📲 שיתוף ב-WhatsApp
          </button>

          <button 
            className={`btn ${showQrCode ? 'btn-primary' : 'btn-outline'}`}
            style={{ flex: 1, justifyContent: 'center', gap: '0.4rem', fontWeight: 700 }}
            onClick={() => setShowQrCode(!showQrCode)}
          >
            <QrCode size={16} /> {showQrCode ? 'הסתר ברקוד' : '📱 הצג ברקוד QR'}
          </button>
        </div>

        {/* QR CODE DISPLAY */}
        {showQrCode && (
          <div className="animate-fade-in" style={{ backgroundColor: 'var(--background)', padding: '1.25rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--primary-light)', textAlign: 'center', marginBottom: '1rem' }}>
            <img 
              src={qrSvgUrl} 
              alt="QR Code לשיתוף האתר" 
              style={{ width: '180px', height: '180px', margin: '0 auto', display: 'block', borderRadius: '8px', border: '4px solid #fff', boxShadow: 'var(--shadow-md)' }} 
            />
            <p style={{ margin: '0.75rem 0 0 0', fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>
              סרוק את הברקוד בטלפון להתחברות מיידית למערכת
            </p>
          </div>
        )}

        <div className="flex justify-end" style={{ marginTop: '1rem' }}>
          <button className="btn btn-outline" onClick={onClose}>סגור</button>
        </div>

      </div>
    </div>
  );
}
