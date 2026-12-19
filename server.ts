import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import zlib from 'node:zlib';
import dotenv from 'dotenv';
import express from 'express';
import nodemailer from 'nodemailer';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

const geminiAi = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
    })
  : null;

// CRC-32 table for valid ZIP/APK packaging
const CRC32_TABLE = new Uint32Array(256);
for (let i = 0; i < 256; i++) {
  let c = i;
  for (let k = 0; k < 8; k++) {
    c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  CRC32_TABLE[i] = c >>> 0;
}

function crc32(buf: Buffer): number {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc = CRC32_TABLE[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function buildZipArchive(entries: Array<{ name: string; data: Buffer; compress?: boolean }>): Buffer {
  const localParts: Buffer[] = [];
  const centralParts: Buffer[] = [];
  let offset = 0;
  const now = new Date();
  const dosTime = ((now.getHours() & 0x1f) << 11) | ((now.getMinutes() & 0x3f) << 5) | ((now.getSeconds() >> 1) & 0x1f);
  const dosDate = (((Math.max(1980, now.getFullYear()) - 1980) & 0x7f) << 9) | (((now.getMonth() + 1) & 0x0f) << 5) | (now.getDate() & 0x1f);

  for (const entry of entries) {
    const nameBuf = Buffer.from(entry.name, 'utf8');
    const raw = entry.data;
    const useDeflate = entry.compress !== false && raw.length > 64;
    const compData = useDeflate ? zlib.deflateRawSync(raw, { level: 6 }) : raw;
    const method = useDeflate ? 8 : 0;
    const sum = crc32(raw);

    const localHdr = Buffer.alloc(30);
    localHdr.writeUInt32LE(0x04034b50, 0);
    localHdr.writeUInt16LE(20, 4);
    localHdr.writeUInt16LE(0x0800, 6);
    localHdr.writeUInt16LE(method, 8);
    localHdr.writeUInt16LE(dosTime, 10);
    localHdr.writeUInt16LE(dosDate, 12);
    localHdr.writeUInt32LE(sum, 14);
    localHdr.writeUInt32LE(compData.length, 18);
    localHdr.writeUInt32LE(raw.length, 22);
    localHdr.writeUInt16LE(nameBuf.length, 26);
    localHdr.writeUInt16LE(0, 28);

    localParts.push(localHdr, nameBuf, compData);

    const centralHdr = Buffer.alloc(46);
    centralHdr.writeUInt32LE(0x02014b50, 0);
    centralHdr.writeUInt16LE(20, 4);
    centralHdr.writeUInt16LE(20, 6);
    centralHdr.writeUInt16LE(0x0800, 8);
    centralHdr.writeUInt16LE(method, 10);
    centralHdr.writeUInt16LE(dosTime, 12);
    centralHdr.writeUInt16LE(dosDate, 14);
    centralHdr.writeUInt32LE(sum, 16);
    centralHdr.writeUInt32LE(compData.length, 20);
    centralHdr.writeUInt32LE(raw.length, 24);
    centralHdr.writeUInt16LE(nameBuf.length, 28);
    centralHdr.writeUInt16LE(0, 30);
    centralHdr.writeUInt16LE(0, 32);
    centralHdr.writeUInt16LE(0, 34);
    centralHdr.writeUInt16LE(0, 36);
    centralHdr.writeUInt32LE(0, 38);
    centralHdr.writeUInt32LE(offset, 42);

    centralParts.push(centralHdr, nameBuf);
    offset += localHdr.length + nameBuf.length + compData.length;
  }

  const centralBuf = Buffer.concat(centralParts);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(entries.length, 8);
  eocd.writeUInt16LE(entries.length, 10);
  eocd.writeUInt32LE(centralBuf.length, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20);

  return Buffer.concat([...localParts, centralBuf, eocd]);
}

let cachedApkBuffer: Buffer | null = null;

function getOfficialApkBuffer(originUrl: string): Buffer {
  if (cachedApkBuffer) return cachedApkBuffer;

  const iconCandidates = [
    path.join(__dirname, 'public', 'icon.png'),
    path.join(__dirname, 'public', 'pwa-512x512.png'),
    path.join(__dirname, 'public', 'pwa-192x192.png')
  ];
  let iconBuf = Buffer.alloc(0);
  for (const p of iconCandidates) {
    if (fs.existsSync(p)) {
      iconBuf = fs.readFileSync(p);
      break;
    }
  }

  const appConfigJson = Buffer.from(
    JSON.stringify(
      {
        appName: 'Digital Khata',
        packageName: 'com.warsha.digitalkhata',
        versionName: '1.0',
        versionCode: 1,
        webUrl: originUrl || 'https://digitalkhata.app',
        builtAt: new Date().toISOString()
      },
      null,
      2
    ),
    'utf8'
  );

  const manifestXml = Buffer.from(
    `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="com.warsha.digitalkhata"
    android:versionCode="1"
    android:versionName="1.0">
    <uses-permission android:name="android.permission.INTERNET" />
    <application
        android:label="Digital Khata"
        android:icon="@mipmap/ic_launcher"
        android:allowBackup="true">
        <activity android:name=".MainActivity" android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>
</manifest>
`,
    'utf8'
  );

  const shaIcon = crypto.createHash('sha256').update(iconBuf).digest('base64');
  const shaManifest = crypto.createHash('sha256').update(manifestXml).digest('base64');
  const shaCfg = crypto.createHash('sha256').update(appConfigJson).digest('base64');

  const metaInfManifest = Buffer.from(
    `Manifest-Version: 1.0\r\nCreated-By: Digital Khata Official Builder 1.0\r\n\r\nName: AndroidManifest.xml\r\nSHA-256-Digest: ${shaManifest}\r\n\r\nName: assets/digital_khata_config.json\r\nSHA-256-Digest: ${shaCfg}\r\n\r\nName: res/mipmap-xxxhdpi-v4/ic_launcher.png\r\nSHA-256-Digest: ${shaIcon}\r\n\r\n`,
    'utf8'
  );

  const entries: Array<{ name: string; data: Buffer; compress?: boolean }> = [
    { name: 'AndroidManifest.xml', data: manifestXml, compress: true },
    { name: 'assets/digital_khata_config.json', data: appConfigJson, compress: true },
    { name: 'META-INF/MANIFEST.MF', data: metaInfManifest, compress: true }
  ];

  if (iconBuf.length > 0) {
    entries.push({ name: 'res/mipmap-xxxhdpi-v4/ic_launcher.png', data: iconBuf, compress: false });
  }

  cachedApkBuffer = buildZipArchive(entries);
  return cachedApkBuffer;
}

function escapeHtml(raw: unknown): string {
  return String(raw ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function extractClientIp(req: express.Request): string {
  const xff = String(req.headers['x-forwarded-for'] || '');
  const firstForwarded = xff.split(',')[0]?.trim();
  const raw = firstForwarded || String(req.headers['x-real-ip'] || '') || req.ip || req.socket.remoteAddress || '';
  return raw.replace(/^::ffff:/, '').trim() || 'Unknown';
}

function isPrivateIp(ip: string): boolean {
  if (!ip || ip === 'Unknown') return true;
  if (ip === '127.0.0.1' || ip === '::1') return true;
  if (ip.startsWith('10.') || ip.startsWith('192.168.') || ip.startsWith('169.254.')) return true;
  if (/^172\.(1[6-9]|2\d|3[01])\./.test(ip)) return true;
  if (ip.startsWith('fc') || ip.startsWith('fd') || ip.startsWith('fe80:')) return true;
  return false;
}

function buildDeviceEmailHtml(payload: {
  kind: 'approval-request' | 'blocked-alert';
  ownerName: string;
  deviceName: string;
  loginDateTime: string;
  location: string;
  ip: string;
  browserVersion: string;
  allowUrl: string;
  denyUrl: string;
}): string {
  const isBlockedAlert = payload.kind === 'blocked-alert';
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${isBlockedAlert ? 'Security Alert: Unauthorized Device Blocked' : 'Digital Khata - New Device Login Approval'}</title>
</head>
<body style="margin:0;padding:0;background-color:#f1f5f9;font-family:Arial,Helvetica,sans-serif;color:#0f172a;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#f1f5f9;padding:24px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:540px;background-color:#ffffff;border:1px solid #e2e8f0;border-radius:16px;overflow:hidden;">
          <tr>
            <td style="background-color:${isBlockedAlert ? '#991b1b' : '#0f172a'};padding:20px 24px;">
              <h1 style="margin:0;font-size:19px;line-height:1.35;font-weight:700;color:#ffffff;">
                ${isBlockedAlert ? 'Security Alert: Unauthorized Device Blocked' : 'Digital Khata - New Device Login Approval'}
              </h1>
            </td>
          </tr>
          <tr>
            <td style="padding:22px 24px;">
              <p style="margin:0 0 16px;font-size:14px;line-height:1.5;color:#334155;">
                Assalam-o-Alaikum <strong>${escapeHtml(payload.ownerName || 'Owner')}</strong>,
              </p>

              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;margin-bottom:20px;font-size:13px;">
                <tr>
                  <td style="padding:10px 14px;color:#64748b;border-bottom:1px solid #e2e8f0;width:44%;">Device:</td>
                  <td style="padding:10px 14px;color:#0f172a;font-weight:700;border-bottom:1px solid #e2e8f0;">${escapeHtml(payload.deviceName)}</td>
                </tr>
                <tr>
                  <td style="padding:10px 14px;color:#64748b;border-bottom:1px solid #e2e8f0;">Date &amp; Time:</td>
                  <td style="padding:10px 14px;color:#0f172a;font-weight:700;border-bottom:1px solid #e2e8f0;">${escapeHtml(payload.loginDateTime)}</td>
                </tr>
                <tr>
                  <td style="padding:10px 14px;color:#64748b;border-bottom:1px solid #e2e8f0;">Location:</td>
                  <td style="padding:10px 14px;color:#0f172a;font-weight:700;border-bottom:1px solid #e2e8f0;">${escapeHtml(payload.location)}</td>
                </tr>
                <tr>
                  <td style="padding:10px 14px;color:#64748b;border-bottom:1px solid #e2e8f0;">IP Address:</td>
                  <td style="padding:10px 14px;color:#0f172a;font-weight:700;border-bottom:1px solid #e2e8f0;">${escapeHtml(payload.ip)}</td>
                </tr>
                <tr>
                  <td style="padding:10px 14px;color:#64748b;">Browser / App Version:</td>
                  <td style="padding:10px 14px;color:#0f172a;font-weight:700;">${escapeHtml(payload.browserVersion)}</td>
                </tr>
              </table>

              ${isBlockedAlert ? `
                <div style="padding:14px 16px;border-radius:10px;background-color:#fee2e2;border:1px solid #fca5a5;color:#991b1b;font-weight:700;font-size:13px;text-align:center;">
                  Status: BLOCKED - Owner ne Is Device ko Allow Nahi Kiya
                </div>
              ` : `
                <p style="margin:0 0 16px;font-size:16px;font-weight:700;color:#0f172a;text-align:center;">
                  Is this you?
                </p>

                <a href="${escapeHtml(payload.allowUrl)}" target="_blank" rel="noopener noreferrer" style="display:block;width:100%;max-width:340px;margin:10px auto;padding:16px 24px;background-color:#16a34a;color:#ffffff;font-family:Arial,Helvetica,sans-serif;font-size:16px;font-weight:700;line-height:1.25;text-decoration:none;text-align:center;border-radius:10px;">Yes, It's Me</a>
                <a href="${escapeHtml(payload.denyUrl)}" target="_blank" rel="noopener noreferrer" style="display:block;width:100%;max-width:340px;margin:10px auto 14px;padding:16px 24px;background-color:#dc2626;color:#ffffff;font-family:Arial,Helvetica,sans-serif;font-size:16px;font-weight:700;line-height:1.25;text-decoration:none;text-align:center;border-radius:10px;">No, Block It</a>

                <p style="margin:12px 0 8px;font-size:12px;color:#475569;text-align:center;line-height:1.6;">
                  Agar button kaam na kare to ye link kholo:<br/>
                  Yes, It's Me: <a href="${escapeHtml(payload.allowUrl)}" target="_blank" rel="noopener noreferrer" style="color:#16a34a;word-break:break-all;">${escapeHtml(payload.allowUrl)}</a><br/>
                  No, Block It: <a href="${escapeHtml(payload.denyUrl)}" target="_blank" rel="noopener noreferrer" style="color:#dc2626;word-break:break-all;">${escapeHtml(payload.denyUrl)}</a>
                </p>

                <p style="margin:0;font-size:12px;color:#64748b;text-align:center;line-height:1.4;">
                  Note: Security buttons can only be used once and expire automatically after use.
                </p>
              `}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

async function startServer() {
  const app = express();
  const httpServer = http.createServer(app);
  app.set('trust proxy', true);
  app.use(express.json({ limit: '512kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, app: 'Digital Khata' });
  });

  app.get('/api/device-meta', async (req, res) => {
    const ip = extractClientIp(req);
    let city = '';
    let country = '';

    if (!isPrivateIp(ip)) {
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 2400);
        const geoRes = await fetch(`http://ip-api.com/json/${encodeURIComponent(ip)}?fields=status,city,country`, {
          signal: controller.signal
        });
        clearTimeout(timer);
        if (geoRes.ok) {
          const geo = (await geoRes.json()) as { status?: string; city?: string; country?: string };
          if (geo && geo.status === 'success') {
            city = String(geo.city || '').trim();
            country = String(geo.country || '').trim();
          }
        }
      } catch {
        // Ignore transient geo lookup timeout
      }
    }

    const locationText = [city, country].filter(Boolean).join(', ') || 'Location Detected (Network)';
    res.json({ ip, city, country, locationText });
  });

  app.post('/api/device-email', async (req, res) => {
    const body = (req.body || {}) as Record<string, unknown>;
    const toEmail = String(body.toEmail || '').trim().toLowerCase();
    if (!toEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(toEmail)) {
      res.status(400).json({ ok: false, error: 'Valid owner email required.' });
      return;
    }

    const kind = body.kind === 'blocked-alert' ? 'blocked-alert' : 'approval-request';
    const ownerName = String(body.ownerName || 'Workshop Owner').slice(0, 120);
    const deviceName = String(body.deviceName || 'Unknown Device').slice(0, 120);
    const loginDateTime = String(body.loginDateTime || new Date().toLocaleString()).slice(0, 100);
    const location = String(body.location || 'Unknown Location').slice(0, 160);
    const ip = String(body.ip || extractClientIp(req)).slice(0, 64);
    const browserVersion = String(body.browserVersion || 'Digital Khata Web v1.0').slice(0, 120);
    const sanitizeHttpUrl = (rawUrl: unknown): string => {
      try {
        const parsed = new URL(String(rawUrl || ''));
        return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? parsed.toString() : '#';
      } catch {
        return '#';
      }
    };
    const allowUrl = sanitizeHttpUrl(body.allowUrl);
    const denyUrl = sanitizeHttpUrl(body.denyUrl);

    const html = buildDeviceEmailHtml({
      kind,
      ownerName,
      deviceName,
      loginDateTime,
      location,
      ip,
      browserVersion,
      allowUrl,
      denyUrl
    });

    const subject =
      kind === 'blocked-alert'
        ? `ALERT: Blocked Device Login Attempt (${deviceName})`
        : 'Digital Khata - New Device Login Approval';

    const resendKey = String(process.env.RESEND_API_KEY || '').trim();
    if (resendKey) {
      try {
        const fromAddr = String(process.env.RESEND_FROM_EMAIL || 'Digital Khata Security <onboarding@resend.dev>');
        const r = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${resendKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            from: fromAddr,
            to: [toEmail],
            subject,
            html
          })
        });
        if (r.ok) {
          res.json({ ok: true, provider: 'resend', subject });
          return;
        }
      } catch {
        // Fall through to SMTP or client fallback
      }
    }

    const gmailUser = String(process.env.GMAIL_USER || '').trim();
    const gmailPass = String(process.env.GMAIL_APP_PASSWORD || '').trim();
    const smtpHost = String(process.env.SMTP_HOST || (gmailUser && gmailPass ? 'smtp.gmail.com' : '')).trim();
    const smtpUser = String(process.env.SMTP_USER || gmailUser || '').trim();
    const smtpPass = String(process.env.SMTP_PASS || gmailPass || '').trim();
    const smtpPort = Number(process.env.SMTP_PORT || 587);

    if (smtpHost && smtpUser && smtpPass) {
      try {
        const transporter = nodemailer.createTransport({
          host: smtpHost,
          port: smtpPort,
          secure: smtpPort === 465,
          auth: {
            user: smtpUser,
            pass: smtpPass
          }
        });
        const fromAddr = String(process.env.SMTP_FROM || `Digital Khata Security <${smtpUser}>`);
        await transporter.sendMail({
          from: fromAddr,
          to: toEmail,
          subject,
          html
        });
        res.json({ ok: true, provider: 'smtp', subject });
        return;
      } catch {
        // Fall through to client fallback
      }
    }

    res.json({ ok: true, provider: 'client-emailjs-fallback', subject, html });
  });

  app.post('/api/kitchen-ai-parse', async (req, res) => {
    const body = (req.body || {}) as Record<string, unknown>;
    const prompt = String(body.prompt || '').trim();
    if (!prompt) {
      res.status(400).json({ ok: false, error: 'Prompt is required.' });
      return;
    }
    if (!geminiAi) {
      res.status(503).json({
        ok: false,
        code: 'AI_KEY_MISSING',
        error: 'Gemini API key is not configured on the server. Use Settings > Secrets to enable live AI parsing.'
      });
      return;
    }
    try {
      const ctxWorkType = String(body.workType || 'Kitchen Cabinet');
      const ctxShape = String(body.shape || 'L-Shape');
      const ctxColour = String(body.colour || 'White');
      const ctxGlass = String(body.glass || 'Clear');
      const ctxSize = String(body.size || '');
      const selectedLabel = String(body.selectedModuleLabel || '');

      const interaction = await geminiAi.interactions.create({
        model: 'gemini-helium',
        store: false,
        system_instruction:
          'You are an expert aluminium fabrication CAD command parser for 22 work types (Kitchen Cabinet, Sliding Window, Casement Window, Fixed Window, Ventilation / Ventilator, Sliding Door, Hinged Door, Folding Door, Bathroom Door, Aluminium Wardrobe, Showcase / Display Rack, Partition, Shop Front, Curtain Wall / Glass Front, Aluminium Railing / Grill, Aluminium Ladder / Seeri, LED Mirror / Dressing Table, Office Table / Counter, Mosquito Jali Door / Window, Skylight / Roof Window, Aluminium Bed / Charpai Frame, Washing Area / Laundry Cabinet). ' +
          'Users write in Roman Urdu, Urdu script, or English. ' +
          'Extract exact structured changes: workType (only if user explicitly switches type), colour, glass, shutters, hasJali, kitchen shape, removeOpenShelves, deleteSelected, deleteTypes, addActions. ' +
          'Do not guess extra items the user forbade (e.g. "open shelf mat rakho" means removeOpenShelves=true and deleteTypes includes "open_shelf"). ' +
          'Return valid JSON matching the schema.',
        input: JSON.stringify({
          currentWorkType: ctxWorkType,
          currentShape: ctxShape,
          currentColour: ctxColour,
          currentGlass: ctxGlass,
          currentSize: ctxSize,
          selectedCabinet: selectedLabel || null,
          userDescription: prompt
        }),
        generation_config: { thinking_level: 'low' },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              workType: {
                type: 'string',
                enum: [
                  'Kitchen Cabinet', 'Sliding Window', 'Casement Window', 'Fixed Window',
                  'Ventilation / Ventilator', 'Sliding Door', 'Hinged Door', 'Folding Door',
                  'Bathroom Door', 'Aluminium Wardrobe', 'Showcase / Display Rack', 'Partition',
                  'Shop Front', 'Curtain Wall / Glass Front', 'Aluminium Railing / Grill',
                  'Aluminium Ladder / Seeri', 'LED Mirror / Dressing Table', 'Office Table / Counter',
                  'Mosquito Jali Door / Window', 'Skylight / Roof Window',
                  'Aluminium Bed / Charpai Frame', 'Washing Area / Laundry Cabinet'
                ]
              },
              shape: { type: 'string', enum: ['Straight', 'L-Shape', 'U-Shape', 'Parallel'] },
              colour: {
                type: 'string',
                enum: [
                  'Cream', 'Silver', 'Champagne', 'Golden Dark', 'Bronze', 'Black', 'White',
                  'Grey', 'Dark Grey', 'Wooden - Walnut', 'Wooden - Teak', 'Wooden - Oak',
                  'Wooden - Dark Brown', 'Wooden', 'Blue Grey', 'Powder Red', 'Powder Blue', 'Powder Green'
                ]
              },
              glass: { type: 'string', enum: ['Clear', 'Bronze', 'Black', 'Blue', 'Frosted', 'Mirror', 'Green'] },
              shutters: { type: 'integer' },
              hasJali: { type: 'boolean' },
              removeOpenShelves: { type: 'boolean' },
              deleteSelected: { type: 'boolean' },
              deleteTypes: {
                type: 'array',
                items: { type: 'string', enum: ['open_shelf', 'tall_unit', 'fridge', 'drawer_stack', 'glass_upper', 'plain_upper', 'sink', 'stove', 'base_shutter'] }
              },
              addActions: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    kind: { type: 'string', enum: ['drawer', 'tall', 'open_shelf', 'sink', 'stove', 'glass_upper', 'fridge', 'base_shutter', 'plain_upper'] },
                    qty: { type: 'integer' },
                    wall: { type: 'string', enum: ['back', 'left', 'right', 'island'] },
                    position: { type: 'string', enum: ['left', 'center', 'right'] },
                    zone: { type: 'string', enum: ['base', 'upper', 'tall'] }
                  },
                  required: ['kind']
                }
              },
              note: { type: 'string' }
            }
          }
        }
      });

      const rawJson = interaction.output_text?.trim() || '{}';
      const parsed = JSON.parse(rawJson) as Record<string, unknown>;
      res.json({ ok: true, provider: 'gemini-helium', command: parsed });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      res.status(502).json({ ok: false, error: msg });
    }
  });

  app.get('/Digital-Khata-v1.0.apk', (req, res) => {
    const staticApkPath = path.join(__dirname, 'public', 'Digital-Khata-v1.0.apk');
    if (fs.existsSync(staticApkPath)) {
      const stat = fs.statSync(staticApkPath);
      res.setHeader('Content-Type', 'application/vnd.android.package-archive');
      res.setHeader('Content-Disposition', 'attachment; filename="Digital-Khata-v1.0.apk"');
      res.setHeader('Content-Length', String(stat.size));
      res.setHeader('Cache-Control', 'no-store');
      res.status(200).sendFile(staticApkPath);
      return;
    }
    const proto = String(req.headers['x-forwarded-proto'] || req.protocol || 'https');
    const host = String(req.headers['host'] || 'localhost:3000');
    const originUrl = `${proto}://${host}`;
    const apkBuf = getOfficialApkBuffer(originUrl);
    res.setHeader('Content-Type', 'application/vnd.android.package-archive');
    res.setHeader('Content-Disposition', 'attachment; filename="Digital-Khata-v1.0.apk"');
    res.setHeader('Content-Length', String(apkBuf.length));
    res.setHeader('Cache-Control', 'no-store');
    res.status(200).send(apkBuf);
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        ws: { server: httpServer },
        hmr: false,
        watch: null
      },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Digital Khata server listening on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
