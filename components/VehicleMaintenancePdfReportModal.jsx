import React, { useState, useMemo } from 'react';
import { X, Printer, Filter, ChevronDown, Check, AlertCircle, Image as ImageIcon, Download } from 'lucide-react';

export default function VehicleMaintenancePdfReportModal({ isOpen, onClose, vehicles, activeEnvironment }) {
  const [filterSeverity, setFilterSeverity] = useState('all'); // 'all' | 'red' | 'amber' | 'green'
  const [searchTerm, setSearchTerm] = useState('');

  // Comprehensive processed vehicles with exact Excel columns calculation
  const processedData = useMemo(() => {
    const today = new Date('2026-07-24'); // Current system context date

    return vehicles.map(v => {
      // 1. Remaining Mileage
      const remainingKm = (v.periodic_maintenance_mileage || 0) - (v.current_mileage || 0);
      
      // 2. Days to Monthly Maintenance
      let remainingMonthlyDays = 30;
      if (v.monthly_maintenance_date) {
        const mDate = new Date(v.monthly_maintenance_date);
        remainingMonthlyDays = Math.ceil((mDate - today) / (1000 * 60 * 60 * 24));
      }

      // 3. Days to Test / Registration
      let remainingTestDays = 365;
      if (v.test_date) {
        const tDate = new Date(v.test_date);
        remainingTestDays = Math.ceil((tDate - today) / (1000 * 60 * 60 * 24));
      }

      // 4. Camera Status mock mapping if missing
      let cameraStatus = v.camera_status || (v.is_disabled ? 'לא תקינה' : (remainingKm <= 0 ? 'אין' : 'תקינה'));

      // Determine severity level for overall filtering
      let severity = 'green';
      if (remainingKm <= 0 || remainingMonthlyDays <= 0 || remainingTestDays <= 0 || cameraStatus === 'אין') {
        severity = 'red';
      } else if (remainingKm <= 2000 || remainingMonthlyDays <= 5 || remainingTestDays <= 30 || cameraStatus === 'לא תקינה') {
        severity = 'amber';
      }

      return {
        ...v,
        remainingKm,
        remainingMonthlyDays,
        remainingTestDays,
        cameraStatus,
        severity
      };
    });
  }, [vehicles]);

  const filteredVehicles = useMemo(() => {
    return processedData.filter(v => {
      if (filterSeverity !== 'all' && v.severity !== filterSeverity) return false;
      if (searchTerm) {
        const term = searchTerm.toLowerCase();
        return v.plate_number.toLowerCase().includes(term) || v.type.toLowerCase().includes(term);
      }
      return true;
    });
  }, [processedData, filterSeverity, searchTerm]);

  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  // High-Resolution Image Export (PNG) of the exact Table
  const handleDownloadPngImage = () => {
    if (filteredVehicles.length === 0) {
      alert('אין נתונים בטבלה להורדה');
      return;
    }

    const headers = [
      'שם רכב',
      'מס\' רכב',
      'קילומטר נוכחי',
      'טיפול תקופתי הבא - קילומטר',
      'טיפול תקופתי הבא - תאריך',
      'יום טיפול קרוב (חודשית)',
      'תוקף רישיון רכב',
      'תאריך עדכון אחרון',
      'יתרת קילומטר',
      'יתרה לחודשית',
      'יתרה לטסט',
      'שמישות מצלמה'
    ];

    const dpr = 2; // High Resolution Scale
    const colWidths = [110, 110, 110, 160, 140, 140, 130, 130, 120, 100, 100, 110];
    const totalWidth = colWidths.reduce((a, b) => a + b, 0);
    const rowHeight = 36;
    const headerHeight = 48;
    const titleSectionHeight = 80;
    const totalHeight = titleSectionHeight + headerHeight + (filteredVehicles.length * rowHeight) + 40;

    const canvas = document.createElement('canvas');
    canvas.width = totalWidth * dpr;
    canvas.height = totalHeight * dpr;
    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);

    // 1. Fill background
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, totalWidth, totalHeight);

    // 2. Draw Title Banner
    ctx.fillStyle = '#1B4332';
    ctx.fillRect(0, 0, totalWidth, 60);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 18px Arial, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`📊 טבלת מעקב צי רכב - סטטוס טיפולים, בחינות וטסטים (${activeEnvironment?.title || 'סוללת בז טורף'})`, totalWidth - 20, 36);

    // 3. Draw Table Header
    let currentY = titleSectionHeight;
    ctx.fillStyle = '#1B4332';
    ctx.fillRect(0, currentY, totalWidth, headerHeight);

    ctx.font = 'bold 12px Arial, sans-serif';
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#0F2A1D';
    ctx.lineWidth = 1;

    let currX = totalWidth;
    headers.forEach((hText, i) => {
      const w = colWidths[i];
      const cellRight = currX;
      currX -= w;
      
      // Draw Header Cell Border
      ctx.strokeRect(currX, currentY, w, headerHeight);

      // Draw Text Right-to-Left
      ctx.textAlign = 'center';
      ctx.fillText(hText + ' ▼', currX + (w / 2), currentY + 28);
    });

    currentY += headerHeight;

    // Helper for formatting date
    const formatDateStr = (dStr) => {
      if (!dStr) return '-';
      const d = new Date(dStr);
      if (isNaN(d)) return dStr;
      return `${d.getDate()}/${d.getMonth() + 1}/${String(d.getFullYear()).slice(2)}`;
    };

    // 4. Draw Rows
    filteredVehicles.forEach((v) => {
      let x = totalWidth;

      const rowValues = [
        { text: v.type, bg: '#F9FAFB', color: '#000000', bold: true },
        { text: v.plate_number, bg: '#FFFFFF', color: '#D97706', bold: true },
        { text: (v.current_mileage || 0).toLocaleString(), bg: '#FFFFFF', color: '#000000' },
        { text: (v.periodic_maintenance_mileage || 0).toLocaleString(), bg: '#FFFFFF', color: '#000000' },
        { text: formatDateStr(v.periodic_maintenance_date), bg: '#FFFFFF', color: '#000000' },
        { text: formatDateStr(v.monthly_maintenance_date), bg: '#FFFFFF', color: '#000000' },
        { text: formatDateStr(v.test_date), bg: '#FFFFFF', color: '#000000' },
        { text: formatDateStr(v.last_mileage_update_date), bg: '#FFFFFF', color: '#000000' },
        
        // 9. Remaining Km
        { 
          text: v.remainingKm <= 0 ? `${Math.abs(v.remainingKm).toLocaleString()} חורג` : v.remainingKm.toLocaleString(),
          bg: v.remainingKm <= 0 ? '#FF0000' : (v.remainingKm <= 2000 ? '#FCE4D6' : '#D9EAD3'),
          color: v.remainingKm <= 0 ? '#FFFFFF' : (v.remainingKm <= 2000 ? '#991B1B' : '#1E4620'),
          bold: true
        },

        // 10. Remaining Monthly Days
        {
          text: v.remainingMonthlyDays <= 0 ? 'חורג' : String(v.remainingMonthlyDays),
          bg: v.remainingMonthlyDays <= 0 ? '#FF0000' : (v.remainingMonthlyDays <= 5 ? '#FCE4D6' : '#D9EAD3'),
          color: v.remainingMonthlyDays <= 0 ? '#FFFFFF' : (v.remainingMonthlyDays <= 5 ? '#991B1B' : '#1E4620'),
          bold: true
        },

        // 11. Remaining Test Days
        {
          text: v.remainingTestDays <= 0 ? 'חורג' : String(v.remainingTestDays),
          bg: v.remainingTestDays <= 0 ? '#FF0000' : (v.remainingTestDays <= 30 ? '#FCE4D6' : '#D9EAD3'),
          color: v.remainingTestDays <= 0 ? '#FFFFFF' : (v.remainingTestDays <= 30 ? '#991B1B' : '#1E4620'),
          bold: true
        },

        // 12. Camera Status
        {
          text: v.cameraStatus,
          bg: v.cameraStatus === 'אין' ? '#FF0000' : (v.cameraStatus === 'לא תקינה' ? '#FFFFFF' : '#00FF00'),
          color: v.cameraStatus === 'אין' ? '#FFFFFF' : (v.cameraStatus === 'לא תקינה' ? '#DC2626' : '#000000'),
          bold: true
        }
      ];

      rowValues.forEach((col, idx) => {
        const w = colWidths[idx];
        x -= w;

        // Cell Background
        ctx.fillStyle = col.bg;
        ctx.fillRect(x, currentY, w, rowHeight);

        // Cell Border
        ctx.strokeStyle = '#D1D5DB';
        ctx.strokeRect(x, currentY, w, rowHeight);

        // Cell Text
        ctx.fillStyle = col.color;
        ctx.font = `${col.bold ? 'bold ' : ''}12px Arial, sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText(col.text, x + (w / 2), currentY + 23);
      });

      currentY += rowHeight;
    });

    // 5. Draw Footer
    ctx.fillStyle = '#6B7280';
    ctx.font = '11px Arial, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`תאריך הפקה: ${new Date().toLocaleDateString('he-IL')} | נכון לשעה: ${new Date().toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' })}`, totalWidth - 20, currentY + 25);

    // Trigger File Download
    const link = document.createElement('a');
    link.download = `טבלת_מעקב_צי_רכב_${new Date().toISOString().split('T')[0]}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  return (
    <div className="modal-overlay print-modal-overlay" style={{ zIndex: 9999 }}>
      <style>{`
        @media print {
          @page {
            size: A4 landscape !important;
            margin: 5mm !important;
          }
          body * {
            visibility: hidden !important;
          }
          .print-modal-overlay, .print-modal-overlay * {
            visibility: visible !important;
          }
          .print-modal-overlay {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            height: auto !important;
            background: #fff !important;
            padding: 0 !important;
            margin: 0 !important;
          }
          .modal-content {
            box-shadow: none !important;
            border: none !important;
            max-width: 100% !important;
            width: 100% !important;
            margin: 0 !important;
            padding: 0 !important;
          }
          .no-print {
            display: none !important;
          }
          .excel-table-container {
            overflow: visible !important;
            width: 100% !important;
          }
          .excel-table {
            width: 100% !important;
            font-size: 9.5px !important;
            table-layout: fixed !important;
          }
          .excel-table th, .excel-table td {
            padding: 3px 4px !important;
            border: 1px solid #000 !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
        }

        .excel-table-container {
          overflow-x: auto;
          border: 1px solid #B0BEC5;
          border-radius: 4px;
        }

        .excel-table {
          width: 100%;
          border-collapse: collapse;
          direction: rtl;
          font-family: Arial, sans-serif;
          font-size: 0.85rem;
          text-align: center;
        }

        .excel-table th {
          background-color: #1B4332; /* Military Forest Green Header */
          color: #FFFFFF;
          font-weight: 700;
          padding: 0.6rem 0.4rem;
          border: 1px solid #0F2A1D;
          white-space: nowrap;
          font-size: 0.82rem;
        }

        .excel-table th .header-cell {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.35rem;
        }

        .excel-table td {
          border: 1px solid #D1D5DB;
          padding: 0.45rem 0.5rem;
          vertical-align: middle;
          white-space: nowrap;
        }

        /* Color Cells Styling based on uploaded Excel sheet */
        .cell-km-green {
          background-color: #D9EAD3 !important;
          color: #1E4620 !important;
          font-weight: 600;
        }

        .cell-km-amber {
          background-color: #FCE4D6 !important;
          color: #991B1B !important;
          font-weight: 700;
        }

        .cell-km-red {
          background-color: #FF0000 !important;
          color: #FFFFFF !important;
          font-weight: 800;
        }

        .cell-camera-green {
          background-color: #00FF00 !important;
          color: #000000 !important;
          font-weight: 800;
        }

        .cell-camera-red {
          background-color: #FF0000 !important;
          color: #FFFFFF !important;
          font-weight: 800;
        }

        .cell-camera-faulty {
          background-color: #FFFFFF !important;
          color: #DC2626 !important;
          font-weight: 800;
          border: 2px solid #DC2626 !important;
        }
      `}</style>

      <div className="modal-content animate-fade-in" style={{ maxWidth: '1250px', maxHeight: '92vh', overflowY: 'auto', padding: '1.5rem' }}>
        
        {/* HEADER BAR & CONTROLS */}
        <div className="flex justify-between items-center print-header" style={{ marginBottom: '1.25rem', borderBottom: '2px solid var(--primary-light)', paddingBottom: '0.85rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
            <img 
              src={activeEnvironment?.logoUrl || "/battery_logo.jpg"} 
              alt="לוגו היחידה" 
              style={{ height: '44px', width: 'auto', borderRadius: '4px', objectFit: 'contain' }} 
            />
            <div>
              <h2 style={{ margin: 0, color: 'var(--primary)', fontSize: '1.35rem', fontWeight: 800 }}>
                📊 טבלת מעקב צי רכב - סטטוס טיפולים, בחינות וטסטים
              </h2>
              <p style={{ margin: '0.15rem 0 0 0', color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: 600 }}>
                {activeEnvironment?.title || 'סוללת בז טורף'} | הורדה כתמונה PNG או הדפסה ל-PDF
              </p>
            </div>
          </div>

          <div className="no-print flex items-center gap-3">
            {/* DOWNLOAD PNG IMAGE BUTTON */}
            <button 
              onClick={handleDownloadPngImage} 
              className="btn btn-primary" 
              style={{ padding: '0.6rem 1.1rem', fontWeight: 800, fontSize: '0.9rem', gap: '0.5rem', backgroundColor: '#059669', borderColor: '#059669' }}
              title="הורד את הטבלה בלבד כתמונת PNG חדה"
            >
              <ImageIcon size={18} /> 🖼️ הורד טבלה כתמונה (PNG)
            </button>

            {/* PRINT / PDF BUTTON */}
            <button 
              onClick={handlePrint} 
              className="btn btn-outline" 
              style={{ padding: '0.6rem 1.1rem', fontWeight: 700, fontSize: '0.9rem', gap: '0.5rem', borderColor: '#1B4332', color: '#1B4332' }}
              title="הדפס / שמור ל-PDF בפורמט רוחבי A4"
            >
              <Printer size={18} /> 🖨️ הדפס / שמור ל-PDF (רוחבי)
            </button>

            <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
              <X size={24} />
            </button>
          </div>
        </div>

        {/* CONTROLS & FILTER BAR (NO-PRINT) */}
        <div className="no-print flex justify-between items-center" style={{ marginBottom: '1rem', backgroundColor: 'var(--surface)', padding: '0.65rem 1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--primary-light)', flexWrap: 'wrap', gap: '0.75rem' }}>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-main)' }}>🔍 סינון לפי סטטוס חומרה:</span>
            
            <button 
              className={`btn ${filterSeverity === 'all' ? 'btn-primary' : 'btn-outline'}`}
              style={{ padding: '0.25rem 0.65rem', fontSize: '0.8rem' }}
              onClick={() => setFilterSeverity('all')}
            >
              הכל ({processedData.length})
            </button>
            <button 
              className={`btn ${filterSeverity === 'red' ? 'btn-primary' : 'btn-outline'}`}
              style={{ padding: '0.25rem 0.65rem', fontSize: '0.8rem', backgroundColor: filterSeverity === 'red' ? '#FF0000' : 'transparent', color: filterSeverity === 'red' ? '#fff' : '#FF0000', borderColor: '#FF0000' }}
              onClick={() => setFilterSeverity('red')}
            >
              🔴 חורגים ({processedData.filter(v => v.severity === 'red').length})
            </button>
            <button 
              className={`btn ${filterSeverity === 'amber' ? 'btn-primary' : 'btn-outline'}`}
              style={{ padding: '0.25rem 0.65rem', fontSize: '0.8rem', backgroundColor: filterSeverity === 'amber' ? '#D97706' : 'transparent', color: filterSeverity === 'amber' ? '#fff' : '#D97706', borderColor: '#D97706' }}
              onClick={() => setFilterSeverity('amber')}
            >
              🟠 מתקרבים ({processedData.filter(v => v.severity === 'amber').length})
            </button>
            <button 
              className={`btn ${filterSeverity === 'green' ? 'btn-primary' : 'btn-outline'}`}
              style={{ padding: '0.25rem 0.65rem', fontSize: '0.8rem', backgroundColor: filterSeverity === 'green' ? '#059669' : 'transparent', color: filterSeverity === 'green' ? '#fff' : '#059669', borderColor: '#059669' }}
              onClick={() => setFilterSeverity('green')}
            >
              🟢 תקינים ({processedData.filter(v => v.severity === 'green').length})
            </button>
          </div>

          <div style={{ minWidth: '220px' }}>
            <input 
              type="text" 
              className="input-field" 
              style={{ fontSize: '0.85rem', padding: '0.3rem 0.65rem' }} 
              placeholder="חפש שם רכב או צדי..." 
              value={searchTerm} 
              onChange={e => setSearchTerm(e.target.value)} 
            />
          </div>

        </div>

        {/* EXACT MILITARY EXCEL SPREADSHEET TABLE */}
        <div className="excel-table-container">
          <table className="excel-table">
            <thead>
              <tr>
                <th>
                  <div className="header-cell">שם רכב <ChevronDown size={13} /></div>
                </th>
                <th>
                  <div className="header-cell">מס' רכב <ChevronDown size={13} /></div>
                </th>
                <th>
                  <div className="header-cell">קילומטר נוכחי <ChevronDown size={13} /></div>
                </th>
                <th>
                  <div className="header-cell">טיפול תקופתי הבא - קילומטר <ChevronDown size={13} /></div>
                </th>
                <th>
                  <div className="header-cell">טיפול תקופתי הבא - תאריך <ChevronDown size={13} /></div>
                </th>
                <th>
                  <div className="header-cell">יום טיפול קרוב (חודשית) <ChevronDown size={13} /></div>
                </th>
                <th>
                  <div className="header-cell">תוקף רישיון רכב <ChevronDown size={13} /></div>
                </th>
                <th>
                  <div className="header-cell">תאריך עדכון אחרון <ChevronDown size={13} /></div>
                </th>
                <th>
                  <div className="header-cell">יתרת קילומטר <ChevronDown size={13} /></div>
                </th>
                <th>
                  <div className="header-cell">יתרה לחודשית <ChevronDown size={13} /></div>
                </th>
                <th>
                  <div className="header-cell">יתרה לטסט <ChevronDown size={13} /></div>
                </th>
                <th>
                  <div className="header-cell">שמישות מצלמה <ChevronDown size={13} /></div>
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredVehicles.map((v) => {
                // 1. Remaining Km styling
                let kmCellClass = 'cell-km-green';
                let kmDisplay = (v.remainingKm || 0).toLocaleString();

                if (v.remainingKm <= 0) {
                  kmCellClass = 'cell-km-red';
                  kmDisplay = `${Math.abs(v.remainingKm).toLocaleString()} חורג`;
                } else if (v.remainingKm <= 2000) {
                  kmCellClass = 'cell-km-amber';
                }

                // 2. Remaining Monthly Days styling
                let monthlyCellClass = 'cell-km-green';
                let monthlyDisplay = v.remainingMonthlyDays;

                if (v.remainingMonthlyDays <= 0) {
                  monthlyCellClass = 'cell-km-red';
                  monthlyDisplay = `חורג`;
                } else if (v.remainingMonthlyDays <= 5) {
                  monthlyCellClass = 'cell-km-amber';
                }

                // 3. Remaining Test Days styling
                let testCellClass = 'cell-km-green';
                let testDisplay = v.remainingTestDays;

                if (v.remainingTestDays <= 0) {
                  testCellClass = 'cell-km-red';
                  testDisplay = `חורג`;
                } else if (v.remainingTestDays <= 30) {
                  testCellClass = 'cell-km-amber';
                }

                // 4. Camera Status cell styling
                let cameraCellClass = 'cell-camera-green';
                if (v.cameraStatus === 'אין') cameraCellClass = 'cell-camera-red';
                else if (v.cameraStatus === 'לא תקינה') cameraCellClass = 'cell-camera-faulty';

                // Format dates to DD/MM/YY format
                const formatDateStr = (dStr) => {
                  if (!dStr) return '-';
                  const d = new Date(dStr);
                  if (isNaN(d)) return dStr;
                  return `${d.getDate()}/${d.getMonth() + 1}/${String(d.getFullYear()).slice(2)}`;
                };

                return (
                  <tr key={v.id}>
                    {/* שם רכב */}
                    <td style={{ fontWeight: 700, backgroundColor: '#F9FAFB' }}>{v.type}</td>
                    
                    {/* מס' רכב */}
                    <td style={{ fontWeight: 800, color: 'var(--primary)' }}>{v.plate_number}</td>

                    {/* קילומטר נוכחי */}
                    <td style={{ fontWeight: 600 }}>{(v.current_mileage || 0).toLocaleString()}</td>

                    {/* טיפול תקופתי הבא - קילומטר */}
                    <td>{(v.periodic_maintenance_mileage || 0).toLocaleString()}</td>

                    {/* טיפול תקופתי הבא - תאריך */}
                    <td>{formatDateStr(v.periodic_maintenance_date)}</td>

                    {/* יום טיפול קרוב (חודשית) */}
                    <td>{formatDateStr(v.monthly_maintenance_date)}</td>

                    {/* תוקף רישיון רכב */}
                    <td>{formatDateStr(v.test_date)}</td>

                    {/* תאריך עדכון אחרון */}
                    <td>{formatDateStr(v.last_mileage_update_date)}</td>

                    {/* יתרת קילומטר (Muted/Amber/Red cell) */}
                    <td className={kmCellClass}>{kmDisplay}</td>

                    {/* יתרה לחודשית (Muted/Amber/Red cell) */}
                    <td className={monthlyCellClass}>{monthlyDisplay}</td>

                    {/* יתרה לטסט (Muted/Amber/Red cell) */}
                    <td className={testCellClass}>{testDisplay}</td>

                    {/* שמישות מצלמה */}
                    <td className={cameraCellClass}>{v.cameraStatus}</td>
                  </tr>
                );
              })}

              {filteredVehicles.length === 0 && (
                <tr>
                  <td colSpan="12" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                    לא נמצאו רכבים בדוח התואמים את קריטריוני הסינון שנבחרו.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* PRINT & DOWNLOAD FOOTER */}
        <div style={{ marginTop: '1.25rem', paddingTop: '0.85rem', borderTop: '1px solid var(--text-muted)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
          <div>
            <span>📅 תאריך הפקת הדוח: {new Date().toLocaleDateString('he-IL')}</span> | <span>נכון לשעה: {new Date().toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' })}</span>
          </div>
          <div className="no-print flex gap-2">
            <button className="btn btn-outline" onClick={onClose}>סגור</button>
            <button 
              onClick={handleDownloadPngImage} 
              className="btn btn-primary" 
              style={{ backgroundColor: '#059669', borderColor: '#059669', gap: '0.4rem' }}
            >
              <ImageIcon size={16} /> 🖼️ הורד טבלה כתמונה (PNG)
            </button>
            <button 
              onClick={handlePrint} 
              className="btn btn-outline" 
              style={{ borderColor: '#1B4332', color: '#1B4332', gap: '0.4rem' }}
            >
              <Printer size={16} /> 🖨️ הדפס / PDF (רוחבי)
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
