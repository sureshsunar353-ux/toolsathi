import React, { useEffect, useMemo, useRef, useState } from 'react';
import QRCode from 'qrcode';
import {
  AlertCircle,
  AlertTriangle,
  Check,
  Copy,
  Download,
  Eye,
  EyeOff,
  Globe,
  ImagePlus,
  Info,
  Mail,
  MessageSquare,
  Phone,
  QrCode,
  RotateCcw,
  ShieldCheck,
  Trash2,
  Type,
  Wifi,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { loadImageElement, triggerDownload } from '../utils/format';
import {
  buildQrPayload,
  getContrastRatio,
  isInvertedColors,
  QrErrorCorrection,
  QrType,
  WifiEncryption,
} from '../utils/qr';

const MAX_LOGO_BYTES = 2 * 1024 * 1024; // 2 MB
const ALLOWED_LOGO_TYPES = ['image/png', 'image/jpeg', 'image/webp'];
const SIZE_OPTIONS = [256, 512, 1024, 2048];
const DEFAULT_FG = '#111827';
const DEFAULT_BG = '#FFFFFF';
const PURPLE_FG = '#6C4DFF';
const PURPLE_BG = '#FFFFFF';

const QR_TYPE_META: { id: QrType; Icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'url', Icon: Globe },
  { id: 'text', Icon: Type },
  { id: 'email', Icon: Mail },
  { id: 'phone', Icon: Phone },
  { id: 'sms', Icon: MessageSquare },
  { id: 'wifi', Icon: Wifi },
];

export default function QrCodeGeneratorTool() {
  const { t, fmt } = useLanguage();
  const q = t.toolUI.qrGenerator;

  // Content state (kept strictly in memory — never stored in localStorage)
  const [type, setType] = useState<QrType>('url');
  const [url, setUrl] = useState('');
  const [text, setText] = useState('');
  const [email, setEmail] = useState('');
  const [emailSubject, setEmailSubject] = useState('');
  const [emailBody, setEmailBody] = useState('');
  const [phone, setPhone] = useState('');
  const [smsPhone, setSmsPhone] = useState('');
  const [smsMessage, setSmsMessage] = useState('');
  const [wifiSsid, setWifiSsid] = useState('');
  const [wifiPassword, setWifiPassword] = useState('');
  const [wifiEncryption, setWifiEncryption] = useState<WifiEncryption>('WPA');
  const [wifiHidden, setWifiHidden] = useState(false);
  const [showWifiPassword, setShowWifiPassword] = useState(false);

  // Customization state
  const [fgColor, setFgColor] = useState(DEFAULT_FG);
  const [bgColor, setBgColor] = useState(DEFAULT_BG);
  const [qrSize, setQrSize] = useState<number>(512);
  const [margin, setMargin] = useState<number>(4);
  const [errorCorrection, setErrorCorrection] = useState<QrErrorCorrection>('M');
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [logoError, setLogoError] = useState<string | null>(null);

  // Output preview state
  const previewCanvasRef = useRef<HTMLCanvasElement>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);
  const [renderError, setRenderError] = useState<string | null>(null);
  const [copiedImg, setCopiedImg] = useState(false);
  const [copyError, setCopyError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (logoUrl) URL.revokeObjectURL(logoUrl);
    };
  }, [logoUrl]);

  const effectiveEcc: QrErrorCorrection = logoUrl ? 'H' : errorCorrection;

  const payloadResult = useMemo(
    () =>
      buildQrPayload({
        type,
        url,
        text,
        email,
        emailSubject,
        emailBody,
        phone,
        smsPhone,
        smsMessage,
        wifiSsid,
        wifiPassword,
        wifiEncryption,
        wifiHidden,
      }),
    [
      type,
      url,
      text,
      email,
      emailSubject,
      emailBody,
      phone,
      smsPhone,
      smsMessage,
      wifiSsid,
      wifiPassword,
      wifiEncryption,
      wifiHidden,
    ],
  );

  const contrastRatio = useMemo(() => getContrastRatio(fgColor, bgColor), [fgColor, bgColor]);
  const isInverted = useMemo(() => isInvertedColors(fgColor, bgColor), [fgColor, bgColor]);
  const lowContrast = contrastRatio < 3.0;

  // Helper to render QR + optional centered logo onto any canvas at exact resolution
  const drawQrToCanvas = async (
    canvas: HTMLCanvasElement,
    payload: string,
    pixelSize: number,
  ): Promise<void> => {
    await QRCode.toCanvas(canvas, payload, {
      width: pixelSize,
      margin,
      errorCorrectionLevel: effectiveEcc,
      color: {
        dark: fgColor,
        light: bgColor,
      },
    });

    if (logoUrl) {
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const img = await loadImageElement(logoUrl);
      // Keep logo strictly under 20% of QR width so error correction H recovers cleanly
      const maxLogoSize = Math.round(pixelSize * 0.2);
      const scale = Math.min(maxLogoSize / (img.naturalWidth || 1), maxLogoSize / (img.naturalHeight || 1));
      const drawW = Math.max(16, Math.round((img.naturalWidth || maxLogoSize) * scale));
      const drawH = Math.max(16, Math.round((img.naturalHeight || maxLogoSize) * scale));
      const pad = Math.max(6, Math.round(pixelSize * 0.018));
      const boxW = drawW + pad * 2;
      const boxH = drawH + pad * 2;
      const boxX = Math.round((pixelSize - boxW) / 2);
      const boxY = Math.round((pixelSize - boxH) / 2);
      const radius = Math.max(6, Math.round(boxW * 0.14));

      // Draw clean solid quiet pad matching background color behind logo
      ctx.fillStyle = bgColor;
      ctx.beginPath();
      ctx.roundRect(boxX, boxY, boxW, boxH, radius);
      ctx.fill();

      ctx.save();
      ctx.beginPath();
      ctx.roundRect(boxX + pad, boxY + pad, drawW, drawH, Math.max(4, Math.round(radius * 0.6)));
      ctx.clip();
      ctx.drawImage(img, boxX + pad, boxY + pad, drawW, drawH);
      ctx.restore();
    }
  };

  useEffect(() => {
    const canvas = previewCanvasRef.current;
    if (!canvas || !payloadResult.ok) return;
    let cancelled = false;
    setRenderError(null);

    const previewPixelSize = Math.min(640, Math.max(360, qrSize));
    drawQrToCanvas(canvas, payloadResult.payload, previewPixelSize).catch((err) => {
      if (!cancelled) {
        setRenderError(err instanceof Error ? err.message : 'Unable to generate QR code.');
      }
    });

    return () => {
      cancelled = true;
    };
  }, [payloadResult, fgColor, bgColor, qrSize, margin, effectiveEcc, logoUrl]);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setLogoError(null);

    if (!ALLOWED_LOGO_TYPES.includes(file.type)) {
      setLogoError(q.logoErrType);
      return;
    }
    if (file.size > MAX_LOGO_BYTES) {
      setLogoError(q.logoErrSize);
      return;
    }

    const nextUrl = URL.createObjectURL(file);
    setLogoUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return nextUrl;
    });
  };

  const removeLogo = () => {
    setLogoError(null);
    setLogoUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
  };

  const applyClassicPreset = () => {
    setFgColor(DEFAULT_FG);
    setBgColor(DEFAULT_BG);
  };

  const applyPurplePreset = () => {
    setFgColor(PURPLE_FG);
    setBgColor(PURPLE_BG);
  };

  const handleReset = () => {
    setUrl('');
    setText('');
    setEmail('');
    setEmailSubject('');
    setEmailBody('');
    setPhone('');
    setSmsPhone('');
    setSmsMessage('');
    setWifiSsid('');
    setWifiPassword('');
    setWifiEncryption('WPA');
    setWifiHidden(false);
    setFgColor(DEFAULT_FG);
    setBgColor(DEFAULT_BG);
    setQrSize(512);
    setMargin(4);
    setErrorCorrection('M');
    setCopyError(null);
    setRenderError(null);
    removeLogo();
  };

  const handleDownloadPng = async () => {
    if (!payloadResult.ok) return;
    const exportCanvas = document.createElement('canvas');
    await drawQrToCanvas(exportCanvas, payloadResult.payload, qrSize);
    const blob = await new Promise<Blob | null>((resolve) =>
      exportCanvas.toBlob(resolve, 'image/png'),
    );
    if (!blob) return;
    triggerDownload(blob, `toolsathi-qr-${payloadResult.slug}-${qrSize}px.png`);
  };

  const handleDownloadSvg = async () => {
    if (!payloadResult.ok) return;
    const svgString = await QRCode.toString(payloadResult.payload, {
      type: 'svg',
      width: qrSize,
      margin,
      errorCorrectionLevel: effectiveEcc,
      color: {
        dark: fgColor,
        light: bgColor,
      },
    });
    const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    triggerDownload(blob, `toolsathi-qr-${payloadResult.slug}.svg`);
  };

  const handleCopyImage = async () => {
    if (!payloadResult.ok) return;
    setCopyError(null);
    try {
      if (typeof ClipboardItem === 'undefined' || !navigator.clipboard?.write) {
        setCopyError(q.copyUnsupported);
        return;
      }
      const exportCanvas = document.createElement('canvas');
      await drawQrToCanvas(exportCanvas, payloadResult.payload, qrSize);
      const blob = await new Promise<Blob | null>((resolve) =>
        exportCanvas.toBlob(resolve, 'image/png'),
      );
      if (!blob) {
        setCopyError(q.copyUnsupported);
        return;
      }
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
      setCopiedImg(true);
      window.setTimeout(() => setCopiedImg(false), 1800);
    } catch {
      setCopyError(q.copyUnsupported);
    }
  };

  const isCustomized = fgColor.toLowerCase() !== DEFAULT_FG.toLowerCase() || bgColor.toLowerCase() !== DEFAULT_BG.toLowerCase() || Boolean(logoUrl);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
      {/* Left Column: Type, Input Fields & Customization */}
      <div className="lg:col-span-7 space-y-6 min-w-0">
        {/* Type Selector */}
        <div>
          <p className="text-xs font-semibold text-[#4E5370] dark:text-[#B5BBD6] mb-2.5">
            {q.qrType}
          </p>
          <div
            role="tablist"
            aria-label={q.qrType}
            className="grid grid-cols-2 sm:grid-cols-3 gap-2"
          >
            {QR_TYPE_META.map(({ id, Icon }) => {
              const active = type === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setType(id)}
                  className={`flex items-center justify-center sm:justify-start gap-2 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#6C4DFF] border-[#6C4DFF] text-white shadow-[0_8px_18px_-8px_rgba(108,77,255,0.65)]'
                      : 'bg-white dark:bg-[#141624] border-[#E2E5F5] dark:border-[#282C44] text-[#3F4462] dark:text-[#CBD0EA] hover:border-[#6C4DFF]/50'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{q.types[id]}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Dynamic Inputs */}
        <div className="rounded-2xl p-4 sm:p-5 bg-white dark:bg-[#141624] border border-[#E5E7F5] dark:border-[#262A42] space-y-4">
          {type === 'url' && (
            <div>
              <label htmlFor="qr-url" className="block text-xs font-semibold text-[#4E5370] dark:text-[#B5BBD6] mb-2">
                {q.urlLabel}
              </label>
              <input
                id="qr-url"
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder={q.urlPlaceholder}
                className="w-full rounded-xl px-3.5 py-3 text-sm bg-[#F8F9FF] dark:bg-[#1B1E30] border border-[#DDE0F2] dark:border-[#2E324C] text-[#14162B] dark:text-[#F3F4FC]"
              />
            </div>
          )}

          {type === 'text' && (
            <div>
              <label htmlFor="qr-text" className="block text-xs font-semibold text-[#4E5370] dark:text-[#B5BBD6] mb-2">
                {q.textLabel}
              </label>
              <textarea
                id="qr-text"
                rows={4}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder={q.textPlaceholder}
                className="w-full rounded-xl px-3.5 py-3 text-sm leading-relaxed bg-[#F8F9FF] dark:bg-[#1B1E30] border border-[#DDE0F2] dark:border-[#2E324C] text-[#14162B] dark:text-[#F3F4FC] resize-y"
              />
            </div>
          )}

          {type === 'email' && (
            <div className="space-y-3.5">
              <div>
                <label htmlFor="qr-email" className="block text-xs font-semibold text-[#4E5370] dark:text-[#B5BBD6] mb-1.5">
                  {q.emailLabel}
                </label>
                <input
                  id="qr-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={q.emailPlaceholder}
                  className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-[#F8F9FF] dark:bg-[#1B1E30] border border-[#DDE0F2] dark:border-[#2E324C] text-[#14162B] dark:text-[#F3F4FC]"
                />
              </div>
              <div>
                <label htmlFor="qr-email-sub" className="block text-xs font-semibold text-[#4E5370] dark:text-[#B5BBD6] mb-1.5">
                  {q.emailSubject}
                </label>
                <input
                  id="qr-email-sub"
                  type="text"
                  value={emailSubject}
                  onChange={(e) => setEmailSubject(e.target.value)}
                  placeholder={q.emailSubjectPlaceholder}
                  className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-[#F8F9FF] dark:bg-[#1B1E30] border border-[#DDE0F2] dark:border-[#2E324C] text-[#14162B] dark:text-[#F3F4FC]"
                />
              </div>
              <div>
                <label htmlFor="qr-email-body" className="block text-xs font-semibold text-[#4E5370] dark:text-[#B5BBD6] mb-1.5">
                  {q.emailBody}
                </label>
                <textarea
                  id="qr-email-body"
                  rows={3}
                  value={emailBody}
                  onChange={(e) => setEmailBody(e.target.value)}
                  placeholder={q.emailBodyPlaceholder}
                  className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-[#F8F9FF] dark:bg-[#1B1E30] border border-[#DDE0F2] dark:border-[#2E324C] text-[#14162B] dark:text-[#F3F4FC] resize-y"
                />
              </div>
            </div>
          )}

          {type === 'phone' && (
            <div>
              <label htmlFor="qr-phone" className="block text-xs font-semibold text-[#4E5370] dark:text-[#B5BBD6] mb-2">
                {q.phoneLabel}
              </label>
              <input
                id="qr-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder={q.phonePlaceholder}
                className="w-full rounded-xl px-3.5 py-3 text-sm font-mono tabular-nums bg-[#F8F9FF] dark:bg-[#1B1E30] border border-[#DDE0F2] dark:border-[#2E324C] text-[#14162B] dark:text-[#F3F4FC]"
              />
            </div>
          )}

          {type === 'sms' && (
            <div className="space-y-3.5">
              <div>
                <label htmlFor="qr-sms-phone" className="block text-xs font-semibold text-[#4E5370] dark:text-[#B5BBD6] mb-1.5">
                  {q.smsPhoneLabel}
                </label>
                <input
                  id="qr-sms-phone"
                  type="tel"
                  value={smsPhone}
                  onChange={(e) => setSmsPhone(e.target.value)}
                  placeholder={q.smsPhonePlaceholder}
                  className="w-full rounded-xl px-3.5 py-2.5 text-sm font-mono tabular-nums bg-[#F8F9FF] dark:bg-[#1B1E30] border border-[#DDE0F2] dark:border-[#2E324C] text-[#14162B] dark:text-[#F3F4FC]"
                />
              </div>
              <div>
                <label htmlFor="qr-sms-msg" className="block text-xs font-semibold text-[#4E5370] dark:text-[#B5BBD6] mb-1.5">
                  {q.smsMessageLabel}
                </label>
                <textarea
                  id="qr-sms-msg"
                  rows={3}
                  value={smsMessage}
                  onChange={(e) => setSmsMessage(e.target.value)}
                  placeholder={q.smsMessagePlaceholder}
                  className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-[#F8F9FF] dark:bg-[#1B1E30] border border-[#DDE0F2] dark:border-[#2E324C] text-[#14162B] dark:text-[#F3F4FC] resize-y"
                />
              </div>
            </div>
          )}

          {type === 'wifi' && (
            <div className="space-y-3.5">
              <div>
                <label htmlFor="qr-wifi-ssid" className="block text-xs font-semibold text-[#4E5370] dark:text-[#B5BBD6] mb-1.5">
                  {q.wifiSsidLabel}
                </label>
                <input
                  id="qr-wifi-ssid"
                  type="text"
                  autoComplete="off"
                  value={wifiSsid}
                  onChange={(e) => setWifiSsid(e.target.value)}
                  placeholder={q.wifiSsidPlaceholder}
                  className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-[#F8F9FF] dark:bg-[#1B1E30] border border-[#DDE0F2] dark:border-[#2E324C] text-[#14162B] dark:text-[#F3F4FC]"
                />
              </div>

              <div>
                <label htmlFor="qr-wifi-enc" className="block text-xs font-semibold text-[#4E5370] dark:text-[#B5BBD6] mb-1.5">
                  {q.wifiEncryptionLabel}
                </label>
                <select
                  id="qr-wifi-enc"
                  value={wifiEncryption}
                  onChange={(e) => setWifiEncryption(e.target.value as WifiEncryption)}
                  className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-[#F8F9FF] dark:bg-[#1B1E30] border border-[#DDE0F2] dark:border-[#2E324C] text-[#14162B] dark:text-[#F3F4FC]"
                >
                  <option value="WPA">WPA / WPA2 / WPA3</option>
                  <option value="WEP">WEP</option>
                  <option value="nopass">{q.wifiNoPass}</option>
                </select>
              </div>

              {wifiEncryption !== 'nopass' && (
                <div>
                  <label htmlFor="qr-wifi-pass" className="block text-xs font-semibold text-[#4E5370] dark:text-[#B5BBD6] mb-1.5">
                    {q.wifiPasswordLabel}
                  </label>
                  <div className="relative">
                    <input
                      id="qr-wifi-pass"
                      type={showWifiPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={wifiPassword}
                      onChange={(e) => setWifiPassword(e.target.value)}
                      placeholder={q.wifiPasswordPlaceholder}
                      className="w-full rounded-xl pl-3.5 pr-11 py-2.5 text-sm bg-[#F8F9FF] dark:bg-[#1B1E30] border border-[#DDE0F2] dark:border-[#2E324C] text-[#14162B] dark:text-[#F3F4FC]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowWifiPassword((prev) => !prev)}
                      aria-label={showWifiPassword ? q.wifiHidePass : q.wifiShowPass}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-[#5C6180] hover:text-[#6C4DFF] dark:text-[#9CA1C0] cursor-pointer"
                    >
                      {showWifiPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              )}

              <label className="inline-flex items-center gap-2.5 text-sm text-[#3F4462] dark:text-[#CBD0EA] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={wifiHidden}
                  onChange={(e) => setWifiHidden(e.target.checked)}
                  className="w-4 h-4 rounded accent-[#6C4DFF]"
                />
                <span>{q.wifiHiddenLabel}</span>
              </label>
            </div>
          )}

          {!payloadResult.ok && !payloadResult.empty && payloadResult.errorKey && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl p-3 bg-[#FFF1F2] dark:bg-[#351A22] border border-[#FECDD3] dark:border-[#63293A] text-xs sm:text-sm text-[#9F1239] dark:text-[#FDA4AF]"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{q[payloadResult.errorKey]}</span>
            </div>
          )}
        </div>

        {/* Customization Panel */}
        <div className="rounded-2xl p-4 sm:p-5 bg-white dark:bg-[#141624] border border-[#E5E7F5] dark:border-[#262A42] space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display font-bold text-base text-[#14162B] dark:text-[#F3F4FC]">
              {q.customizationHeading}
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={applyClassicPreset}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-[#DDE0F2] dark:border-[#2E324C] text-[#2D314A] dark:text-[#CBD0EA] hover:border-[#6C4DFF]/50 transition-colors cursor-pointer"
              >
                {q.presetClassic}
              </button>
              <button
                type="button"
                onClick={applyPurplePreset}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#F1EDFF] dark:bg-[#262148] text-[#6C4DFF] dark:text-[#A78BFA] hover:bg-[#E7E1FF] dark:hover:bg-[#312A5C] transition-colors cursor-pointer"
              >
                {q.presetPurple}
              </button>
            </div>
          </div>

          {/* Colors */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="qr-fg-color" className="block text-xs font-semibold text-[#4E5370] dark:text-[#B5BBD6] mb-1.5">
                {q.foregroundColor}
              </label>
              <div className="flex items-center gap-2.5">
                <input
                  id="qr-fg-color"
                  type="color"
                  value={fgColor}
                  onChange={(e) => setFgColor(e.target.value)}
                  className="w-11 h-10 rounded-xl border border-[#DDE0F2] dark:border-[#2E324C] bg-transparent cursor-pointer shrink-0 p-0.5"
                />
                <input
                  type="text"
                  value={fgColor.toUpperCase()}
                  aria-label={`${q.foregroundColor} hex`}
                  onChange={(e) => {
                    if (/^#[0-9a-fA-F]{0,6}$/.test(e.target.value)) setFgColor(e.target.value);
                  }}
                  className="w-full rounded-xl px-3 py-2 text-sm font-mono tabular-nums bg-[#F8F9FF] dark:bg-[#1B1E30] border border-[#DDE0F2] dark:border-[#2E324C] text-[#14162B] dark:text-[#F3F4FC]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="qr-bg-color" className="block text-xs font-semibold text-[#4E5370] dark:text-[#B5BBD6] mb-1.5">
                {q.backgroundColor}
              </label>
              <div className="flex items-center gap-2.5">
                <input
                  id="qr-bg-color"
                  type="color"
                  value={bgColor}
                  onChange={(e) => setBgColor(e.target.value)}
                  className="w-11 h-10 rounded-xl border border-[#DDE0F2] dark:border-[#2E324C] bg-transparent cursor-pointer shrink-0 p-0.5"
                />
                <input
                  type="text"
                  value={bgColor.toUpperCase()}
                  aria-label={`${q.backgroundColor} hex`}
                  onChange={(e) => {
                    if (/^#[0-9a-fA-F]{0,6}$/.test(e.target.value)) setBgColor(e.target.value);
                  }}
                  className="w-full rounded-xl px-3 py-2 text-sm font-mono tabular-nums bg-[#F8F9FF] dark:bg-[#1B1E30] border border-[#DDE0F2] dark:border-[#2E324C] text-[#14162B] dark:text-[#F3F4FC]"
                />
              </div>
            </div>
          </div>

          {lowContrast && (
            <div className="flex items-start gap-2.5 rounded-xl p-3 bg-[#FFFBEB] dark:bg-[#352814] border border-[#FDE68A] dark:border-[#6B4F1A] text-xs text-[#92400E] dark:text-[#FCD34D]">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{fmt(q.contrastWarning, { ratio: contrastRatio.toFixed(1) })}</span>
            </div>
          )}

          {isInverted && !lowContrast && (
            <div className="flex items-start gap-2.5 rounded-xl p-3 bg-[#FFFBEB] dark:bg-[#352814] border border-[#FDE68A] dark:border-[#6B4F1A] text-xs text-[#92400E] dark:text-[#FCD34D]">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{q.invertedWarning}</span>
            </div>
          )}

          {/* Size, Margin & ECC */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="qr-size" className="block text-xs font-semibold text-[#4E5370] dark:text-[#B5BBD6] mb-1.5">
                {q.qrSize}
              </label>
              <select
                id="qr-size"
                value={qrSize}
                onChange={(e) => setQrSize(Number(e.target.value))}
                className="w-full rounded-xl px-3.5 py-2.5 text-sm font-mono tabular-nums bg-[#F8F9FF] dark:bg-[#1B1E30] border border-[#DDE0F2] dark:border-[#2E324C] text-[#14162B] dark:text-[#F3F4FC]"
              >
                {SIZE_OPTIONS.map((sz) => (
                  <option key={sz} value={sz}>
                    {sz} × {sz} px
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="qr-ecc" className="block text-xs font-semibold text-[#4E5370] dark:text-[#B5BBD6] mb-1.5">
                {q.errorCorrection}
              </label>
              <select
                id="qr-ecc"
                value={effectiveEcc}
                disabled={Boolean(logoUrl)}
                onChange={(e) => setErrorCorrection(e.target.value as QrErrorCorrection)}
                className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-[#F8F9FF] dark:bg-[#1B1E30] border border-[#DDE0F2] dark:border-[#2E324C] text-[#14162B] dark:text-[#F3F4FC] disabled:opacity-60"
              >
                <option value="L">{q.eccLow}</option>
                <option value="M">{q.eccMedium}</option>
                <option value="Q">{q.eccQuartile}</option>
                <option value="H">{q.eccHigh}</option>
              </select>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label htmlFor="qr-margin" className="text-xs font-semibold text-[#4E5370] dark:text-[#B5BBD6]">
                {q.marginLabel}
              </label>
              <span className="font-mono text-xs font-semibold text-[#6C4DFF] dark:text-[#A78BFA] tabular-nums">
                {margin}
              </span>
            </div>
            <input
              id="qr-margin"
              type="range"
              min={1}
              max={8}
              step={1}
              value={margin}
              onChange={(e) => setMargin(Number(e.target.value))}
              className="ts-slider w-full"
            />
          </div>

          {/* Center Logo Upload */}
          <div className="pt-4 border-t border-[#ECEEF8] dark:border-[#24273C] space-y-2.5">
            <p className="text-xs font-semibold text-[#4E5370] dark:text-[#B5BBD6]">
              {q.logoLabel}
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <input
                ref={logoInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleLogoUpload}
                className="sr-only"
              />
              <button
                type="button"
                onClick={() => logoInputRef.current?.click()}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold border border-[#DDE0F2] dark:border-[#2E324C] bg-[#F8F9FF] dark:bg-[#1B1E30] text-[#2D314A] dark:text-[#CBD0EA] hover:border-[#6C4DFF]/50 transition-colors cursor-pointer"
              >
                <ImagePlus className="w-4 h-4 text-[#6C4DFF] dark:text-[#A78BFA]" aria-hidden="true" />
                <span>{q.uploadLogo}</span>
              </button>

              {logoUrl && (
                <button
                  type="button"
                  onClick={removeLogo}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-[#C82D49] bg-[#FFF0F2] dark:bg-[#3A1E28] dark:text-[#FF8A9B] cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{q.removeLogo}</span>
                </button>
              )}
            </div>
            <p className="text-xs text-[#6B708F] dark:text-[#888EAE]">{q.logoHint}</p>

            {logoError && (
              <p role="alert" className="text-xs text-[#C82D49] dark:text-[#FF8A9B]">
                {logoError}
              </p>
            )}

            {logoUrl && (
              <div className="space-y-2">
                <p className="flex items-start gap-2 text-xs text-[#4E5370] dark:text-[#B5BBD6]">
                  <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#6C4DFF] dark:text-[#A78BFA]" aria-hidden="true" />
                  <span>{q.logoForcedHighEcc}</span>
                </p>
                <p className="flex items-start gap-2 text-xs text-[#4E5370] dark:text-[#B5BBD6]">
                  <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#477BFF] dark:text-[#7DA5FF]" aria-hidden="true" />
                  <span>{q.logoSvgNote}</span>
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Truthful privacy statement */}
        <p className="inline-flex items-center gap-2 text-xs font-medium text-[#059669] dark:text-[#34D399]">
          <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{q.privacyNote}</span>
        </p>
      </div>

      {/* Right Column: Sticky Live Preview Card */}
      <div className="lg:col-span-5 lg:sticky lg:top-24 min-w-0">
        <div className="rounded-3xl p-5 sm:p-6 bg-gradient-to-br from-[#F4F2FF] via-[#FFFFFF] to-[#EEF4FF] dark:from-[#1D1B36] dark:via-[#171928] dark:to-[#152038] border border-[#DFDAFA] dark:border-[#2E2D52] shadow-[0_24px_56px_-26px_rgba(108,77,255,0.38)] dark:shadow-[0_24px_56px_-22px_rgba(0,0,0,0.72)] space-y-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display font-bold text-base text-[#14162B] dark:text-[#F3F4FC]">
              {q.previewHeading}
            </h2>
            {payloadResult.ok && (
              <span className="font-mono text-xs text-[#5C6180] dark:text-[#9CA1C0] tabular-nums">
                {qrSize}×{qrSize} · {effectiveEcc}
              </span>
            )}
          </div>

          <div className="aspect-square w-full max-w-[320px] mx-auto rounded-2xl p-3 bg-white dark:bg-[#10121E] border border-[#E4E6F4] dark:border-[#2A2E47] shadow-inner flex items-center justify-center overflow-hidden">
            {payloadResult.ok ? (
              <canvas
                ref={previewCanvasRef}
                aria-label={`${q.previewHeading}: ${q.types[type]}`}
                className="w-full h-full object-contain rounded-lg"
              />
            ) : (
              <div className="px-5 text-center">
                <div className="mx-auto mb-3 w-14 h-14 rounded-2xl bg-[#F2EEFF] dark:bg-[#252145] text-[#6C4DFF] dark:text-[#A78BFA] flex items-center justify-center">
                  <QrCode className="w-7 h-7" aria-hidden="true" />
                </div>
                <p className="font-display font-semibold text-sm text-[#14162B] dark:text-[#F3F4FC]">
                  {q.emptyTitle}
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#5C6180] dark:text-[#9CA1C0]">
                  {q.emptyDesc}
                </p>
              </div>
            )}
          </div>

          {renderError && (
            <p role="alert" className="text-xs text-[#C82D49] dark:text-[#FF8A9B] text-center">
              {renderError}
            </p>
          )}

          {isCustomized && payloadResult.ok && (
            <p className="text-xs text-center text-[#5C6180] dark:text-[#9CA1C0] leading-relaxed">
              {q.scannerTip}
            </p>
          )}

          {/* Action Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              disabled={!payloadResult.ok}
              onClick={handleDownloadPng}
              className="clay-button-primary inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold text-white disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
            >
              <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{q.downloadPng}</span>
            </button>

            <button
              type="button"
              disabled={!payloadResult.ok}
              onClick={handleDownloadSvg}
              className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold bg-white dark:bg-[#22253A] text-[#2D314A] dark:text-[#F3F4FC] border border-[#D8DBF0] dark:border-[#343957] hover:border-[#6C4DFF]/50 disabled:opacity-45 transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{q.downloadSvg}</span>
            </button>

            <button
              type="button"
              disabled={!payloadResult.ok}
              onClick={handleCopyImage}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-[#F2F3FB] dark:bg-[#1E2135] text-[#2F3450] dark:text-[#CBD0EA] hover:text-[#6C4DFF] disabled:opacity-45 transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              {copiedImg ? (
                <>
                  <Check className="w-4 h-4 text-[#10B981] shrink-0" aria-hidden="true" />
                  <span>{q.copiedImage}</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{q.copyImage}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold border border-[#E2E5F5] dark:border-[#2C3048] text-[#4E5370] dark:text-[#CBD0EA] hover:bg-[#F3F4FC] dark:hover:bg-[#22253A] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{q.resetDefaults}</span>
            </button>
          </div>

          {copyError && (
            <p role="alert" className="text-xs text-[#C82D49] dark:text-[#FF8A9B] text-center">
              {copyError}
            </p>
          )}

          {payloadResult.ok && (
            <div className="pt-3 border-t border-[#E2DEF5] dark:border-[#282746]">
              <p className="text-[11px] font-semibold text-[#5C6180] dark:text-[#9CA1C0] mb-1">
                {q.payloadPreviewLabel}
              </p>
              <p className="font-mono text-xs text-[#2D314A] dark:text-[#CBD0EA] break-all bg-white/75 dark:bg-[#11131F] rounded-xl p-2.5 border border-[#E6E4F5] dark:border-[#262844]">
                {type === 'wifi' && wifiPassword && !showWifiPassword
                  ? payloadResult.payload.replace(
                      /;P:[^;]*;/,
                      `;P:${'•'.repeat(Math.min(12, wifiPassword.length))};`,
                    )
                  : payloadResult.payload}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
