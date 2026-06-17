import React, { useState } from 'react';

// NGO header details (matches the printed receipt book / banner).
export const NGO = {
  // Banner image used as the receipt header. Place the file at
  // frontend/public/receipt-header.png  (served from /receipt-header.png).
  banner: '/receipt-header.png',
  regNo: 'Reg. No. 83 Sikar 2011-12',
  pan: 'PAN No. AACAP5011B',
  jai: '!! जय पीर बाबा रामदेव !!',
  motto: 'निस्वार्थ सेवा, जीवों पर दया करो।',
  name: 'पीर बाबा रामदेव गौशाला सेवा समिति',
  address: 'किरड़ोली (सीकर), राजस्थान',
  contact: 'मो.नं. 8233756519, 9982961411',
};

// Text header used as a fallback if the banner image can't be loaded.
function TextHeader() {
  return (
    <>
      <div className="r-toprow">
        <span>{NGO.regNo}</span>
        <span>{NGO.pan}</span>
      </div>
      <div className="r-jai">{NGO.jai}</div>
      <div className="r-motto">{NGO.motto}</div>
      <div className="r-title">{NGO.name}</div>
      <div className="r-contact">{NGO.address} &nbsp; {NGO.contact}</div>
      <hr />
    </>
  );
}

function formatDate(d) {
  if (!d) return '';
  const date = new Date(d);
  if (isNaN(date)) return d;
  const p = (n) => String(n).padStart(2, '0');
  return `${p(date.getDate())}-${p(date.getMonth() + 1)}-${date.getFullYear()}`;
}

// A single receipt slip in the traditional layout.
// `copyLabel` => e.g. "मूल प्रति" (original) or "द्वितीय प्रति" (duplicate)
export default function ReceiptTemplate({ data, copyLabel }) {
  const [imgFailed, setImgFailed] = useState(false);
  if (!data) return null;
  return (
    <div className="receipt-book">
      {copyLabel && <span className="r-copy-tag">{copyLabel}</span>}

      {/* Banner header image (falls back to text if the file is missing). */}
      {imgFailed ? (
        <TextHeader />
      ) : (
        <img
          className="r-banner"
          src={NGO.banner}
          alt={NGO.name}
          onError={() => setImgFailed(true)}
        />
      )}

      <div className="r-line">
        <span className="r-label">क्रमांक :-</span>
        <span className="r-value" style={{ maxWidth: '110px', color: '#a00', fontWeight: 700 }}>
          {data.receiptNo}
        </span>
        <span className="r-label">दिनांक</span>
        <span className="r-value">{formatDate(data.receiptDate)}</span>
      </div>

      <div className="r-line">
        <span className="r-label">श्रीमान</span>
        <span className="r-value">{data.donorName}</span>
        <span className="r-label">मोबाईल नं.</span>
        <span className="r-value">{data.donorMobile || ''}</span>
      </div>

      <div className="r-line">
        <span className="r-label">पता</span>
        <span className="r-value">{data.donorAddress || ''}</span>
        <span className="r-label">द्वारा</span>
        <span className="r-value">{data.receivedBy || ''}</span>
      </div>

      <div className="r-line">
        <span className="r-label">(रूपये शब्दों में)</span>
        <span className="r-value">{data.amountInWords || ''}</span>
      </div>

      <div className="r-line">
        <span className="r-label">बाबत</span>
        <span className="r-value">{data.purpose || ''}</span>
        <span className="r-label">सधन्यवाद प्राप्त हुए।</span>
      </div>

      <div className="r-footer">
        <span className="r-amount-box">₹ {Number(data.amount).toLocaleString('en-IN')}</span>
        <span className="r-label" style={{ fontSize: '11px' }}>
          भुगतान: {data.paymentMode}
        </span>
        <span className="r-sign">
          <img className="r-sign-img" src="/sign-no_bg.png" alt="हस्ताक्षर" />
          <span className="r-sign-text">ह. प्राप्तकर्ता<br />मय मो.नं.</span>
        </span>
      </div>
    </div>
  );
}
