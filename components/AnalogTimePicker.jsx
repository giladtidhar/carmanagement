import React, { useState } from 'react';
import { Clock, Check, X } from 'lucide-react';

export default function AnalogTimePicker({ value = '08:00', onChange, label, style }) {
  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState('hours'); // 'hours' | 'minutes'

  // Parse current value
  const parts = value.split(':');
  const initialHour = parseInt(parts[0] || '8', 10);
  const initialMin = parseInt(parts[1] || '0', 10);

  const [selectedHour, setSelectedHour] = useState(isNaN(initialHour) ? 8 : initialHour);
  const [selectedMin, setSelectedMin] = useState(isNaN(initialMin) ? 0 : initialMin);

  const handleOpen = () => {
    const p = (value || '08:00').split(':');
    const h = parseInt(p[0] || '8', 10);
    const m = parseInt(p[1] || '0', 10);
    setSelectedHour(isNaN(h) ? 8 : h);
    setSelectedMin(isNaN(m) ? 0 : m);
    setMode('hours');
    setIsOpen(true);
  };

  const handleConfirm = () => {
    const hh = String(selectedHour).padStart(2, '0');
    const mm = String(selectedMin).padStart(2, '0');
    if (onChange) onChange(`${hh}:${mm}`);
    setIsOpen(false);
  };

  const handleSelectHour = (h) => {
    setSelectedHour(h);
    // Auto switch to minutes selection after picking hour
    setMode('minutes');
  };

  const handleSelectMin = (m) => {
    setSelectedMin(m);
  };

  // Hours layout (24-hour clock face with outer ring 13-00 and inner ring 1-12)
  const hours12 = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
  const hours24Outer = [0, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23];

  // Minutes layout (00 to 55 in steps of 5)
  const minutesList = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];

  // Angles calculation for hands
  const hourAngle = ((selectedHour % 12) + selectedMin / 60) * 30; // 360 / 12 = 30 deg per hour
  const minAngle = selectedMin * 6; // 360 / 60 = 6 deg per min

  return (
    <div className="analog-time-picker-wrapper" style={{ position: 'relative', width: '100%', ...style }}>
      {label && <label className="input-label">{label}</label>}
      
      {/* Clickable Time Input Display */}
      <div 
        onClick={handleOpen}
        className="input-field flex items-center justify-between"
        style={{ cursor: 'pointer', backgroundColor: 'var(--surface)', border: '1px solid var(--text-muted)' }}
      >
        <span style={{ fontWeight: 600, fontSize: '1rem', letterSpacing: '1px' }}>{value || '08:00'}</span>
        <Clock size={18} color="var(--primary)" />
      </div>

      {/* Analog Clock Modal Overlay */}
      {isOpen && (
        <div className="modal-overlay" style={{ zIndex: 1100 }}>
          <div className="modal-content animate-fade-in" style={{ maxWidth: '340px', padding: '1.5rem', textAlign: 'center' }}>
            
            <div className="flex justify-between items-center" style={{ marginBottom: '1rem' }}>
              <h3 style={{ margin: 0, fontSize: '1rem', color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <Clock size={18} /> בחירת שעה בשעון אנלוגי
              </h3>
              <button onClick={() => setIsOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                <X size={20} />
              </button>
            </div>

            {/* Big Digital Preview & Mode Switch Header */}
            <div style={{ 
              backgroundColor: 'var(--primary-light)', 
              borderRadius: 'var(--radius-md)', 
              padding: '0.75rem', 
              marginBottom: '1.25rem',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: '0.5rem',
              direction: 'ltr'
            }}>
              <span 
                onClick={() => setMode('hours')}
                style={{ 
                  fontSize: '2rem', 
                  fontWeight: 700, 
                  color: mode === 'hours' ? 'var(--primary)' : 'var(--text-muted)',
                  cursor: 'pointer',
                  padding: '0.2rem 0.5rem',
                  borderRadius: '6px',
                  backgroundColor: mode === 'hours' ? 'var(--card)' : 'transparent',
                  border: mode === 'hours' ? '1px solid var(--primary)' : 'none'
                }}
              >
                {String(selectedHour).padStart(2, '0')}
              </span>
              <span style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--primary)' }}>:</span>
              <span 
                onClick={() => setMode('minutes')}
                style={{ 
                  fontSize: '2rem', 
                  fontWeight: 700, 
                  color: mode === 'minutes' ? 'var(--primary)' : 'var(--text-muted)',
                  cursor: 'pointer',
                  padding: '0.2rem 0.5rem',
                  borderRadius: '6px',
                  backgroundColor: mode === 'minutes' ? 'var(--card)' : 'transparent',
                  border: mode === 'minutes' ? '1px solid var(--primary)' : 'none'
                }}
              >
                {String(selectedMin).padStart(2, '0')}
              </span>
            </div>

            {/* Mode Indicator Tabs */}
            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', justifyContent: 'center' }}>
              <button 
                type="button"
                className={`btn ${mode === 'hours' ? 'btn-primary' : 'btn-outline'}`}
                style={{ padding: '0.25rem 0.75rem', fontSize: '0.75rem' }}
                onClick={() => setMode('hours')}
              >
                בחירת שעות
              </button>
              <button 
                type="button"
                className={`btn ${mode === 'minutes' ? 'btn-primary' : 'btn-outline'}`}
                style={{ padding: '0.25rem 0.75rem', fontSize: '0.75rem' }}
                onClick={() => setMode('minutes')}
              >
                בחירת דקות
              </button>
            </div>

            {/* ANALOG CLOCK DIAL */}
            <div style={{
              width: '230px',
              height: '230px',
              margin: '0 auto 1.5rem auto',
              borderRadius: '50%',
              backgroundColor: 'var(--card)',
              border: '4px solid var(--primary)',
              position: 'relative',
              boxShadow: 'var(--shadow-md)',
              userSelect: 'none'
            }}>
              {/* Center Pin */}
              <div style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                width: '12px',
                height: '12px',
                backgroundColor: 'var(--primary)',
                borderRadius: '50%',
                transform: 'translate(-50%, -50%)',
                zIndex: 10
              }} />

              {/* Hour Hand */}
              <div style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                width: '6px',
                height: '55px',
                backgroundColor: 'var(--primary)',
                borderRadius: '4px',
                transformOrigin: 'bottom center',
                transform: `translate(-50%, -100%) rotate(${hourAngle}deg)`,
                transition: 'transform 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                zIndex: 8
              }} />

              {/* Minute Hand */}
              <div style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                width: '4px',
                height: '80px',
                backgroundColor: 'var(--success)',
                borderRadius: '4px',
                transformOrigin: 'bottom center',
                transform: `translate(-50%, -100%) rotate(${minAngle}deg)`,
                transition: 'transform 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                zIndex: 9
              }} />

              {/* CLOCK NUMBERS: HOURS MODE */}
              {mode === 'hours' && hours12.map((num, i) => {
                const angle = (i * 30 - 90) * (Math.PI / 180);
                const radius = 80; // Inner radius for 1-12
                const x = 115 + radius * Math.cos(angle) - 15;
                const y = 115 + radius * Math.sin(angle) - 15;

                const isSelected = (selectedHour % 12 === num % 12) && selectedHour < 12;

                return (
                  <button
                    key={'h12_' + num}
                    type="button"
                    onClick={() => handleSelectHour(num === 12 ? 0 : num)}
                    style={{
                      position: 'absolute',
                      left: `${x}px`,
                      top: `${y}px`,
                      width: '30px',
                      height: '30px',
                      borderRadius: '50%',
                      border: 'none',
                      backgroundColor: isSelected ? 'var(--primary)' : 'transparent',
                      color: isSelected ? '#ffffff' : 'var(--text-main)',
                      fontWeight: isSelected ? 700 : 500,
                      fontSize: '0.85rem',
                      cursor: 'pointer',
                      zIndex: 11,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      transition: 'all 0.15s ease'
                    }}
                  >
                    {num}
                  </button>
                );
              })}

              {/* 24h Outer Ring for PM Hours (13-23, 12/00) */}
              {mode === 'hours' && hours24Outer.map((num, i) => {
                const angle = (i * 30 - 90) * (Math.PI / 180);
                const radius = 102; // Outer radius for 13-23/00
                const x = 115 + radius * Math.cos(angle) - 13;
                const y = 115 + radius * Math.sin(angle) - 13;

                const isSelected = selectedHour === num;

                return (
                  <button
                    key={'h24_' + num}
                    type="button"
                    onClick={() => handleSelectHour(num)}
                    style={{
                      position: 'absolute',
                      left: `${x}px`,
                      top: `${y}px`,
                      width: '26px',
                      height: '26px',
                      borderRadius: '50%',
                      border: 'none',
                      backgroundColor: isSelected ? 'var(--primary)' : 'rgba(59, 130, 246, 0.1)',
                      color: isSelected ? '#ffffff' : 'var(--primary)',
                      fontWeight: isSelected ? 700 : 500,
                      fontSize: '0.7rem',
                      cursor: 'pointer',
                      zIndex: 11,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      transition: 'all 0.15s ease'
                    }}
                  >
                    {String(num).padStart(2, '0')}
                  </button>
                );
              })}

              {/* CLOCK NUMBERS: MINUTES MODE */}
              {mode === 'minutes' && minutesList.map((m, i) => {
                const angle = (i * 30 - 90) * (Math.PI / 180);
                const radius = 85;
                const x = 115 + radius * Math.cos(angle) - 15;
                const y = 115 + radius * Math.sin(angle) - 15;

                const isSelected = selectedMin === m;

                return (
                  <button
                    key={'m_' + m}
                    type="button"
                    onClick={() => handleSelectMin(m)}
                    style={{
                      position: 'absolute',
                      left: `${x}px`,
                      top: `${y}px`,
                      width: '30px',
                      height: '30px',
                      borderRadius: '50%',
                      border: 'none',
                      backgroundColor: isSelected ? 'var(--success)' : 'transparent',
                      color: isSelected ? '#ffffff' : 'var(--text-main)',
                      fontWeight: isSelected ? 700 : 500,
                      fontSize: '0.8rem',
                      cursor: 'pointer',
                      zIndex: 11,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      transition: 'all 0.15s ease'
                    }}
                  >
                    {String(m).padStart(2, '0')}
                  </button>
                );
              })}

            </div>

            {/* Modal Actions */}
            <div className="flex justify-end gap-2">
              <button 
                type="button" 
                className="btn btn-outline" 
                style={{ padding: '0.4rem 0.8rem' }}
                onClick={() => setIsOpen(false)}
              >
                ביטול
              </button>
              <button 
                type="button" 
                className="btn btn-primary" 
                style={{ padding: '0.4rem 1rem' }}
                onClick={handleConfirm}
              >
                <Check size={16} /> אישור שעה
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
