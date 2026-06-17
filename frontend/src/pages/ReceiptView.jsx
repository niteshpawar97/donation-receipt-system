import React, { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import api from '../api';
import ReceiptTemplate from '../components/ReceiptTemplate';
import Loader from '../components/Loader';

export default function ReceiptView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [duplicate, setDuplicate] = useState(false);
  const printRef = useRef();

  useEffect(() => {
    api.get(`/receipts/${id}`).then(({ data }) => setData(data));
  }, [id]);

  const handlePrint = () => window.print();

  const handleDownloadPDF = async () => {
    const node = printRef.current;
    // Lock the slip to receipt-book size during capture so the PDF is identical
    // on phone, tablet and desktop (not affected by the responsive screen size).
    node.classList.add('pdf-capturing');

    // Each receipt slip becomes its own receipt-book page -> single copy and duplicate
    // copies are always rendered at exactly the same physical size.
    const slips = node.querySelectorAll('.receipt-book');

    const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: [135, 100] });
    const pageW = pdf.internal.pageSize.getWidth();
    const pageH = pdf.internal.pageSize.getHeight();
    const margin = 4;

    try {
      for (let i = 0; i < slips.length; i++) {
        const canvas = await html2canvas(slips[i], {
          scale: 2,
          backgroundColor: '#ffffff',
          windowWidth: 800, // render as if on a wide viewport
        });
        const img = canvas.toDataURL('image/png');

        const imgW = pageW - margin * 2;
        let imgH = (canvas.height * imgW) / canvas.width;
        // Never let a slip spill past the page height.
        if (imgH > pageH - margin * 2) imgH = pageH - margin * 2;

        if (i > 0) pdf.addPage();
        pdf.addImage(img, 'PNG', margin, margin, imgW, imgH);
      }
    } finally {
      node.classList.remove('pdf-capturing');
    }

    pdf.save(`receipt-${data.receiptNo}.pdf`);
  };

  if (!data) return <Loader text="रसीद लोड हो रही है..." />;

  return (
    <div>
      {/* Action toolbar (hidden when printing) */}
      <div className="d-flex flex-wrap gap-2 mb-3 no-print">
        <button className="btn btn-outline-secondary btn-lg-app" onClick={() => navigate('/')}>
          ← वापस
        </button>
        <button className="btn btn-maroon btn-lg-app" onClick={handlePrint}>
          🖨 प्रिंट करें
        </button>
        <button className="btn btn-gold btn-lg-app" onClick={handleDownloadPDF}>
          ⬇ PDF डाउनलोड
        </button>
        <div className="form-check form-switch d-flex align-items-center ms-2">
          <input
            className="form-check-input"
            type="checkbox"
            id="dupSwitch"
            checked={duplicate}
            onChange={(e) => setDuplicate(e.target.checked)}
          />
          <label className="form-check-label ms-2" htmlFor="dupSwitch">
            डुप्लीकेट प्रति (Duplicate copy)
          </label>
        </div>
        <button className="btn btn-outline-maroon btn-lg-app ms-auto" onClick={() => navigate('/new')}>
          + नई रसीद
        </button>
      </div>

      {/* Printable area */}
      <div id="print-area">
        <div ref={printRef} className="receipt-duplicate-wrap">
          <ReceiptTemplate data={data} copyLabel={duplicate ? 'मूल प्रति' : null} />
          {duplicate && <ReceiptTemplate data={data} copyLabel="द्वितीय प्रति (Duplicate)" />}
        </div>
      </div>
    </div>
  );
}
