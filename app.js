const APPS_SCRIPT_URL =
  'https://script.google.com/macros/s/AKfycbzP9zn1bpHWaoi9UEwXpmMF7X6vIcIMO87sjEJOrHDWpoDY23SrXQX2WaRBseXYAhn9/exec';
const WHATSAPP_GROUP_URL =
  'https://chat.whatsapp.com/HfHCgk1GlMJATS12UwZ9Sz?s=cl&p=a&iam=2';
const CONFIG_CACHE_KEY = 'event_sd_config_v1';

const eventLogoWrap = document.getElementById('event-logo-wrap');
const eventLogoEl = document.getElementById('event-logo');
const eventNameEl = document.getElementById('event-name');
const eventDateWrap = document.getElementById('event-date-wrap');
const eventDateEl = document.getElementById('event-date');
const eventSubtitleEl = document.getElementById('event-subtitle');

function applyEventConfig(config) {
  if (!config) return;

  if (config.eventName) {
    eventNameEl.textContent = config.eventName;
    document.title = `Pendaftaran — ${config.eventName}`;
  }

  if (config.eventDate) {
    eventDateEl.textContent = config.eventDate;
    eventDateWrap.hidden = false;
  } else {
    eventDateWrap.hidden = true;
  }

  if (config.subtitle) {
    eventSubtitleEl.textContent = config.subtitle;
  }

  if (config.logoUrl) {
    eventLogoEl.src = config.logoUrl;
    eventLogoEl.alt = config.eventName ? `Logo ${config.eventName}` : 'Logo Event';
    eventLogoWrap.hidden = false;
  } else {
    eventLogoWrap.hidden = true;
  }
}

eventLogoEl.addEventListener('error', () => {
  eventLogoWrap.hidden = true;
});

async function loadEventConfig() {
  try {
    const cached = localStorage.getItem(CONFIG_CACHE_KEY);
    if (cached) {
      applyEventConfig(JSON.parse(cached));
    }
  } catch (_) {
    // Abaikan error cache
  }

  try {
    const res = await fetch(APPS_SCRIPT_URL, { method: 'GET' });
    if (!res.ok) return;
    const data = await res.json();
    if (data && data.config) {
      applyEventConfig(data.config);
      try {
        localStorage.setItem(CONFIG_CACHE_KEY, JSON.stringify(data.config));
      } catch (_) {
        // Abaikan error storage
      }
    }
  } catch (_) {
    // Tetap gunakan tampilan default/cache jika offline atau belum diotorisasi
  }
}

document.addEventListener('DOMContentLoaded', loadEventConfig);

const form = document.getElementById('registration-form');
const successPanel = document.getElementById('success-panel');
const submitBtn = document.getElementById('submit-btn');
const btnText = submitBtn.querySelector('.btn-text');
const spinner = submitBtn.querySelector('.spinner');
const formError = document.getElementById('form-error');
const resetBtn = document.getElementById('reset-btn');
const waGroupBtn = document.getElementById('wa-group-btn');

const countryCodeEl = document.getElementById('countryCode');
const whatsappEl = document.getElementById('whatsapp');
const waPreviewEl = document.getElementById('wa-preview');
const pekerjaanEl = document.getElementById('pekerjaan');
const pekerjaanLainnyaEl = document.getElementById('pekerjaanLainnya');
const sumberLainnyaEl = document.getElementById('sumberLainnya');
const sumberRadios = document.querySelectorAll('input[name="sumberInfo"]');

/**
 * Membersihkan input WhatsApp agar mulai dari 8xxx (untuk Indonesia +62)
 * dan menampilkan pratinjau format internasional.
 */
function sanitizeWhatsAppInput() {
  const code = countryCodeEl.value;
  let digits = whatsappEl.value.replace(/\D/g, '');

  if (code === '62') {
    if (digits.startsWith('628')) {
      digits = digits.slice(2);
    }
    digits = digits.replace(/^0+/, '');
  } else {
    if (digits.startsWith(code)) {
      digits = digits.slice(code.length);
    }
    digits = digits.replace(/^0+/, '');
  }

  whatsappEl.value = digits;

  if (digits.length > 0) {
    waPreviewEl.textContent = `Format internasional tersimpan: ${code}${digits}`;
    waPreviewEl.hidden = false;
  } else {
    waPreviewEl.hidden = true;
  }
}

whatsappEl.addEventListener('input', sanitizeWhatsAppInput);
countryCodeEl.addEventListener('change', () => {
  whatsappEl.placeholder = countryCodeEl.value === '62' ? '81234567890' : '8123456789';
  sanitizeWhatsAppInput();
});

pekerjaanEl.addEventListener('change', () => {
  const isOther = pekerjaanEl.value === 'Lainnya';
  pekerjaanLainnyaEl.hidden = !isOther;
  if (!isOther) {
    pekerjaanLainnyaEl.value = '';
  } else {
    pekerjaanLainnyaEl.focus();
  }
});

sumberRadios.forEach((radio) => {
  radio.addEventListener('change', () => {
    const isOther = radio.value === 'Lainnya' && radio.checked;
    sumberLainnyaEl.hidden = !isOther;
    if (!isOther) {
      sumberLainnyaEl.value = '';
    } else {
      sumberLainnyaEl.focus();
    }
  });
});

function clearErrors() {
  formError.hidden = true;
  formError.textContent = '';
  document.querySelectorAll('.error-msg').forEach((el) => {
    el.textContent = '';
  });
  document.querySelectorAll('.invalid').forEach((el) => {
    el.classList.remove('invalid');
  });
}

function setFieldError(fieldId, message) {
  const errorEl = document.getElementById(`error-${fieldId}`);
  const inputEl = document.getElementById(fieldId);
  if (errorEl) errorEl.textContent = message;
  if (inputEl) inputEl.classList.add('invalid');
}

function validateForm() {
  clearErrors();
  let isValid = true;

  const namaLengkap = document.getElementById('namaLengkap').value.trim();
  const email = document.getElementById('email').value.trim();
  const waDigits = whatsappEl.value.trim();
  const code = countryCodeEl.value;
  const pekerjaan = pekerjaanEl.value;
  const selectedSumber = document.querySelector('input[name="sumberInfo"]:checked');

  if (!namaLengkap) {
    setFieldError('namaLengkap', 'Nama lengkap wajib diisi.');
    isValid = false;
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email || !emailRegex.test(email)) {
    setFieldError('email', 'Masukkan alamat email yang valid.');
    isValid = false;
  }

  if (!waDigits) {
    setFieldError('whatsapp', 'Nomor WhatsApp wajib diisi.');
    isValid = false;
  } else if (code === '62' && !waDigits.startsWith('8')) {
    setFieldError('whatsapp', 'Nomor WhatsApp Indonesia harus diawali angka 8.');
    isValid = false;
  } else if (waDigits.length < 8 || waDigits.length > 13) {
    setFieldError('whatsapp', 'Panjang nomor WhatsApp tidak valid (8–13 digit).');
    isValid = false;
  }

  if (!pekerjaan) {
    setFieldError('pekerjaan', 'Silakan pilih pekerjaan Anda.');
    isValid = false;
  }

  if (!selectedSumber) {
    setFieldError('sumberInfo', 'Silakan pilih sumber informasi event.');
    isValid = false;
  }

  return isValid;
}

function setLoading(isLoading) {
  submitBtn.disabled = isLoading;
  btnText.textContent = isLoading ? 'Mengirim Pendaftaran...' : 'Daftar Sekarang';
  spinner.hidden = !isLoading;
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!validateForm()) return;

  setLoading(true);
  formError.hidden = true;

  const selectedSumber = document.querySelector('input[name="sumberInfo"]:checked').value;
  const pekerjaanVal =
    pekerjaanEl.value === 'Lainnya' && pekerjaanLainnyaEl.value.trim()
      ? `Lainnya: ${pekerjaanLainnyaEl.value.trim()}`
      : pekerjaanEl.value;
  const sumberVal =
    selectedSumber === 'Lainnya' && sumberLainnyaEl.value.trim()
      ? `Lainnya: ${sumberLainnyaEl.value.trim()}`
      : selectedSumber;

  const payload = {
    namaLengkap: document.getElementById('namaLengkap').value.trim(),
    email: document.getElementById('email').value.trim(),
    countryCode: countryCodeEl.value,
    whatsapp: `${countryCodeEl.value}${whatsappEl.value.trim()}`,
    pekerjaan: pekerjaanVal,
    instansi: document.getElementById('instansi').value.trim(),
    sumberInfo: sumberVal
  };

  try {
    const response = await fetch(APPS_SCRIPT_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8'
      },
      body: JSON.stringify(payload)
    });

    const result = await response.json();
    if (result.status !== 'success') {
      throw new Error(result.message || 'Gagal menyimpan pendaftaran.');
    }

    waGroupBtn.href = result.whatsappGroupUrl || WHATSAPP_GROUP_URL;
    form.hidden = true;
    successPanel.hidden = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } catch (err) {
    formError.textContent =
      err.message || 'Terjadi kendala koneksi. Silakan coba beberapa saat lagi.';
    formError.hidden = false;
  } finally {
    setLoading(false);
  }
});

resetBtn.addEventListener('click', () => {
  form.reset();
  pekerjaanLainnyaEl.hidden = true;
  sumberLainnyaEl.hidden = true;
  waPreviewEl.hidden = true;
  clearErrors();
  successPanel.hidden = true;
  form.hidden = false;
});
