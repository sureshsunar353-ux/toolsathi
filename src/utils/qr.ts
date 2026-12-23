export type QrType = 'url' | 'text' | 'email' | 'phone' | 'sms' | 'wifi';
export type QrErrorCorrection = 'L' | 'M' | 'Q' | 'H';
export type WifiEncryption = 'WPA' | 'WEP' | 'nopass';

export interface QrPayloadInput {
  type: QrType;
  url: string;
  text: string;
  email: string;
  emailSubject: string;
  emailBody: string;
  phone: string;
  smsPhone: string;
  smsMessage: string;
  wifiSsid: string;
  wifiPassword: string;
  wifiEncryption: WifiEncryption;
  wifiHidden: boolean;
}

export type QrPayloadErrorKey =
  | 'errUrlInvalid'
  | 'errTextEmpty'
  | 'errEmailInvalid'
  | 'errPhoneInvalid'
  | 'errWifiSsidEmpty'
  | 'errWifiPassRequired';

export type QrPayloadResult =
  | { ok: true; payload: string; slug: string }
  | { ok: false; empty: boolean; errorKey?: QrPayloadErrorKey };

// Escape special characters in Wi-Fi QR payloads per ZXing / Wi-Fi Alliance convention
export function escapeWifiValue(value: string): string {
  return value.replace(/([\\;,:"])/g, '\\$1');
}

function normalizePhone(raw: string): string {
  return raw.trim().replace(/[\s()-]/g, '');
}

function isValidPhone(raw: string): boolean {
  const cleaned = normalizePhone(raw);
  return /^\+?\d{5,15}$/.test(cleaned);
}

function isValidEmail(raw: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(raw.trim());
}

function normalizeUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const candidate = /^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    if (!['http:', 'https:'].includes(parsed.protocol)) return null;
    if (!parsed.hostname || !parsed.hostname.includes('.')) return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

export function buildQrPayload(input: QrPayloadInput): QrPayloadResult {
  switch (input.type) {
    case 'url': {
      if (!input.url.trim()) return { ok: false, empty: true };
      const normalized = normalizeUrl(input.url);
      if (!normalized) return { ok: false, empty: false, errorKey: 'errUrlInvalid' };
      return { ok: true, payload: normalized, slug: 'url' };
    }

    case 'text': {
      if (!input.text.trim()) return { ok: false, empty: true };
      return { ok: true, payload: input.text, slug: 'text' };
    }

    case 'email': {
      if (!input.email.trim()) return { ok: false, empty: true };
      if (!isValidEmail(input.email)) return { ok: false, empty: false, errorKey: 'errEmailInvalid' };
      const params = new URLSearchParams();
      if (input.emailSubject.trim()) params.set('subject', input.emailSubject.trim());
      if (input.emailBody.trim()) params.set('body', input.emailBody.trim());
      const query = params.toString().replace(/\+/g, '%20');
      const payload = query
        ? `mailto:${input.email.trim()}?${query}`
        : `mailto:${input.email.trim()}`;
      return { ok: true, payload, slug: 'email' };
    }

    case 'phone': {
      if (!input.phone.trim()) return { ok: false, empty: true };
      if (!isValidPhone(input.phone)) return { ok: false, empty: false, errorKey: 'errPhoneInvalid' };
      return { ok: true, payload: `tel:${normalizePhone(input.phone)}`, slug: 'phone' };
    }

    case 'sms': {
      if (!input.smsPhone.trim()) return { ok: false, empty: true };
      if (!isValidPhone(input.smsPhone)) return { ok: false, empty: false, errorKey: 'errPhoneInvalid' };
      const phone = normalizePhone(input.smsPhone);
      const msg = input.smsMessage.trim();
      const payload = msg ? `SMSTO:${phone}:${msg}` : `SMSTO:${phone}:`;
      return { ok: true, payload, slug: 'sms' };
    }

    case 'wifi': {
      const ssid = input.wifiSsid.trim();
      if (!ssid) return { ok: false, empty: true };
      if (input.wifiEncryption !== 'nopass' && !input.wifiPassword) {
        return { ok: false, empty: false, errorKey: 'errWifiPassRequired' };
      }
      const enc = input.wifiEncryption;
      const escapedSsid = escapeWifiValue(ssid);
      const escapedPass = enc === 'nopass' ? '' : escapeWifiValue(input.wifiPassword);
      const hidden = input.wifiHidden ? 'true' : 'false';
      const payload = `WIFI:T:${enc};S:${escapedSsid};P:${escapedPass};H:${hidden};;`;
      return { ok: true, payload, slug: 'wifi' };
    }
  }
}

function hexToRgb(hex: string): [number, number, number] | null {
  const clean = hex.trim().replace('#', '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return null;
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function linearChannel(c: number): number {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

export function getRelativeLuminance(hex: string): number {
  const rgb = hexToRgb(hex);
  if (!rgb) return 0;
  return 0.2126 * linearChannel(rgb[0]) + 0.7152 * linearChannel(rgb[1]) + 0.0722 * linearChannel(rgb[2]);
}

export function getContrastRatio(fgHex: string, bgHex: string): number {
  const l1 = getRelativeLuminance(fgHex);
  const l2 = getRelativeLuminance(bgHex);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

export function isInvertedColors(fgHex: string, bgHex: string): boolean {
  return getRelativeLuminance(fgHex) > getRelativeLuminance(bgHex);
}
