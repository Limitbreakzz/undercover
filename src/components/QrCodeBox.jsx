import QRCode from 'qrcode';
import { useEffect, useState } from 'react';

export function QrCodeBox({ roomCode, size = 88 }) {
  const [dataUrl, setDataUrl] = useState('');

  useEffect(() => {
    const inviteUrl = `${window.location.origin}/?room=${encodeURIComponent(roomCode)}`;
    QRCode.toDataURL(inviteUrl, {
      width: size * 2,
      margin: 1,
      color: { dark: '#131624', light: '#ffffff' },
    })
      .then(setDataUrl)
      .catch(() => setDataUrl(''));
  }, [roomCode, size]);

  if (!dataUrl) {
    return (
      <div
        style={{ width: size, height: size }}
        className="rounded-2xl border border-[var(--border-card)] bg-white p-1.5"
      />
    );
  }

  return (
    <div className="rounded-2xl border border-[var(--border-card)] bg-white p-1.5 shadow-xs">
      <img
        src={dataUrl}
        alt={`QR สำหรับเข้าห้อง ${roomCode}`}
        width={size}
        height={size}
        className="block rounded-lg"
      />
    </div>
  );
}
