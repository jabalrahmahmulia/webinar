/**
 * Google Apps Script Backend - Form Pendaftaran Event SD Parenting
 * Terhubung ke Spreadsheet ID: 1tQqQUJy9ZOqBP0Es0Wtmn39F8ewFIk4EiZvISlzgmac
 */

const SPREADSHEET_ID = '1tQqQUJy9ZOqBP0Es0Wtmn39F8ewFIk4EiZvISlzgmac';
const SHEET_NAME = 'Pendaftaran';
const CONFIG_SHEET_NAME = 'Pengaturan';
const WHATSAPP_GROUP_URL = 'https://chat.whatsapp.com/HfHCgk1GlMJATS12UwZ9Sz?s=cl&p=a&iam=2';

const DEFAULT_CONFIG = {
  eventName: 'Event SD Parenting — Jabal Rahmah Mulia',
  eventDate: 'Sabtu, 20 Desember 2026',
  logoUrl: 'https://i.ibb.co.com/b5s24dnG/logo-JRM-2.png',
  subtitle: 'Silakan lengkapi data diri Anda di bawah ini untuk mengikuti kegiatan Parenting SD Jabal Rahmah Mulia.'
};

const HEADERS = [
  'Timestamp',
  'Nama Lengkap',
  'Email',
  'No WhatsApp',
  'Pekerjaan',
  'Asal Instansi',
  'Sumber Informasi Event'
];

/**
 * Endpoint GET untuk mengambil konfigurasi event dari sheet Pengaturan & cek status API.
 */
function doGet() {
  try {
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const config = getEventConfig_(ss);
    return jsonResponse_({
      status: 'ok',
      message: 'API Form Pendaftaran Event SD Parenting aktif.',
      config: config
    });
  } catch (err) {
    return jsonResponse_({
      status: 'ok',
      message: 'API aktif (menggunakan konfigurasi default).',
      config: DEFAULT_CONFIG
    });
  }
}

/**
 * Endpoint POST untuk menerima data pendaftaran peserta.
 */
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);

    const data = parsePayload_(e);
    const validated = validateAndNormalize_(data);

    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const sheet = getOrCreateSheet_(ss);

    const timestamp = Utilities.formatDate(
      new Date(),
      'Asia/Jakarta',
      'yyyy-MM-dd HH:mm:ss'
    );

    const rowValues = [
      timestamp,
      validated.namaLengkap,
      validated.email,
      validated.whatsapp,
      validated.pekerjaan,
      validated.instansi,
      validated.sumberInfo
    ];

    const nextRow = sheet.getLastRow() + 1;
    sheet.getRange(nextRow, 1, 1, rowValues.length).setValues([rowValues]);
    // Format kolom No WhatsApp sebagai teks agar tidak berubah menjadi notasi ilmiah
    sheet.getRange(nextRow, 4).setNumberFormat('@');
    sheet.getRange(nextRow, 4).setValue(validated.whatsapp);

    return jsonResponse_({
      status: 'success',
      message: 'Pendaftaran berhasil disimpan.',
      whatsappGroupUrl: WHATSAPP_GROUP_URL
    });
  } catch (err) {
    return jsonResponse_({
      status: 'error',
      message: err.message || 'Terjadi kesalahan saat menyimpan data.'
    });
  } finally {
    lock.releaseLock();
  }
}

/**
 * Parse payload dari JSON body atau form-urlencoded parameter.
 */
function parsePayload_(e) {
  if (e && e.postData && e.postData.contents) {
    try {
      return JSON.parse(e.postData.contents);
    } catch (_) {
      // Fallback ke e.parameter jika bukan JSON
    }
  }
  return (e && e.parameter) ? e.parameter : {};
}

/**
 * Validasi dan normalisasi data peserta.
 */
function validateAndNormalize_(data) {
  const namaLengkap = String(data.namaLengkap || '').trim();
  const email = String(data.email || '').trim().toLowerCase();
  const rawWa = String(data.whatsapp || '').trim();
  const pekerjaan = String(data.pekerjaan || '').trim();
  const instansi = String(data.instansi || '').trim() || '-';
  const sumberInfo = String(data.sumberInfo || '').trim();

  if (!namaLengkap) {
    throw new Error('Nama lengkap wajib diisi.');
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email || !emailRegex.test(email)) {
    throw new Error('Format email tidak valid.');
  }

  const whatsapp = normalizeWhatsApp_(rawWa, data.countryCode);
  if (!whatsapp || whatsapp.length < 10 || whatsapp.length > 16) {
    throw new Error('Nomor WhatsApp tidak valid.');
  }

  if (!pekerjaan) {
    throw new Error('Pekerjaan wajib dipilih.');
  }

  if (!sumberInfo) {
    throw new Error('Sumber informasi event wajib dipilih.');
  }

  return {
    namaLengkap: namaLengkap,
    email: email,
    whatsapp: whatsapp,
    pekerjaan: pekerjaan,
    instansi: instansi,
    sumberInfo: sumberInfo
  };
}

/**
 * Normalisasi nomor WhatsApp ke format internasional (default Indonesia 628xxx).
 */
function normalizeWhatsApp_(rawWa, countryCode) {
  let digits = rawWa.replace(/\D/g, '');
  const code = String(countryCode || '62').replace(/\D/g, '') || '62';

  if (!digits) {
    return '';
  }

  if (code === '62') {
    if (digits.startsWith('62')) {
      digits = digits.slice(2);
    }
    if (digits.startsWith('0')) {
      digits = digits.slice(1);
    }
    return '62' + digits;
  }

  if (digits.startsWith(code)) {
    return digits;
  }
  if (digits.startsWith('0')) {
    digits = digits.slice(1);
  }
  return code + digits;
}

/**
 * Ambil atau buat sheet Pendaftaran dan pastikan header tersedia.
 */
function getOrCreateSheet_(ss) {
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    const firstSheet = ss.getSheets()[0];
    if (firstSheet && firstSheet.getLastRow() === 0) {
      firstSheet.setName(SHEET_NAME);
      sheet = firstSheet;
    } else {
      sheet = ss.insertSheet(SHEET_NAME);
    }
  }

  if (sheet.getLastRow() === 0) {
    const headerRange = sheet.getRange(1, 1, 1, HEADERS.length);
    headerRange.setValues([HEADERS]);
    headerRange.setFontWeight('bold');
    headerRange.setBackground('#ea580c');
    headerRange.setFontColor('#ffffff');
    sheet.setFrozenRows(1);
  }

  return sheet;
}

/**
 * Ambil konfigurasi event (Nama Event, Tanggal Event, URL Logo, Subjudul) dari sheet Pengaturan.
 * Jika sheet Pengaturan belum ada, otomatis dibuat dengan nilai default.
 */
function getEventConfig_(ss) {
  let configSheet = ss.getSheetByName(CONFIG_SHEET_NAME);
  if (!configSheet) {
    configSheet = ss.insertSheet(CONFIG_SHEET_NAME);
    const rows = [
      ['Pengaturan', 'Nilai'],
      ['Nama Event', DEFAULT_CONFIG.eventName],
      ['Tanggal Event', DEFAULT_CONFIG.eventDate],
      ['URL Logo', DEFAULT_CONFIG.logoUrl],
      ['Subjudul', DEFAULT_CONFIG.subtitle]
    ];
    configSheet.getRange(1, 1, rows.length, 2).setValues(rows);
    const header = configSheet.getRange(1, 1, 1, 2);
    header.setFontWeight('bold');
    header.setBackground('#ea580c');
    header.setFontColor('#ffffff');
    configSheet.setColumnWidth(1, 180);
    configSheet.setColumnWidth(2, 420);
    return DEFAULT_CONFIG;
  }

  const lastRow = configSheet.getLastRow();
  if (lastRow < 2) {
    return DEFAULT_CONFIG;
  }

  const values = configSheet.getRange(2, 1, lastRow - 1, 2).getDisplayValues();
  const map = {};
  values.forEach(function (row) {
    const key = String(row[0] || '').trim().toLowerCase();
    const val = String(row[1] || '').trim();
    if (key) {
      map[key] = val;
    }
  });

  return {
    eventName: map['nama event'] || DEFAULT_CONFIG.eventName,
    eventDate: map['tanggal event'] || DEFAULT_CONFIG.eventDate,
    logoUrl: normalizeLogoUrl_(map['url logo'] || ''),
    subtitle: map['subjudul'] || DEFAULT_CONFIG.subtitle
  };
}

/**
 * Konversi link Google Drive menjadi URL gambar langsung agar bisa tampil di tag <img>.
 */
function normalizeLogoUrl_(url) {
  if (!url) return '';
  const driveMatch = url.match(/\/file\/d\/([a-zA-Z0-9_-]+)/) || url.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (url.indexOf('drive.google.com') !== -1 && driveMatch && driveMatch[1]) {
    return 'https://lh3.googleusercontent.com/d/' + driveMatch[1];
  }
  return url;
}

/**
 * Helper untuk mengembalikan response JSON.
 */
function jsonResponse_(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}
