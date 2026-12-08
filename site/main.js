// Demo memakai paket asli dari npm lewat CDN (versi dipin).
const LIB_URL = 'https://esm.sh/@dmsandhika/kepo@0.4.0/nik';
const PHONE_LIB_URL = 'https://esm.sh/@dmsandhika/kepo@0.4.0/phone';
const NPWP_LIB_URL = 'https://esm.sh/@dmsandhika/kepo@0.4.0/npwp';
const CURRENCY_LIB_URL = 'https://esm.sh/@dmsandhika/kepo@0.4.0/currency';

// Hanya untuk demo: library mengembalikan kode wilayah, bukan nama.
const PROVINCES = {
  11: 'Aceh',
  12: 'Sumatera Utara',
  13: 'Sumatera Barat',
  14: 'Riau',
  15: 'Jambi',
  16: 'Sumatera Selatan',
  17: 'Bengkulu',
  18: 'Lampung',
  19: 'Kepulauan Bangka Belitung',
  21: 'Kepulauan Riau',
  31: 'DKI Jakarta',
  32: 'Jawa Barat',
  33: 'Jawa Tengah',
  34: 'DI Yogyakarta',
  35: 'Jawa Timur',
  36: 'Banten',
  51: 'Bali',
  52: 'Nusa Tenggara Barat',
  53: 'Nusa Tenggara Timur',
  61: 'Kalimantan Barat',
  62: 'Kalimantan Tengah',
  63: 'Kalimantan Selatan',
  64: 'Kalimantan Timur',
  65: 'Kalimantan Utara',
  71: 'Sulawesi Utara',
  72: 'Sulawesi Tengah',
  73: 'Sulawesi Selatan',
  74: 'Sulawesi Tenggara',
  75: 'Gorontalo',
  76: 'Sulawesi Barat',
  81: 'Maluku',
  82: 'Maluku Utara',
  91: 'Papua',
  92: 'Papua Barat',
  93: 'Papua Selatan',
  94: 'Papua Tengah',
  95: 'Papua Pegunungan',
  96: 'Papua Barat Daya',
};

const SAMPLES = [
  ['Laki-laki', '3204110609970001'],
  ['Perempuan (+40)', '3204114609970001'],
  ['31 Februari', '3204113102970001'],
  ['Provinsi tak dikenal', '9904110609970001'],
  ['Kurang digit', '320411060997'],
];

const PHONE_SAMPLES = [
  ['Telkomsel', '0812-3456-7890'],
  ['Format +62', '+62 857 1234 5678'],
  ['Tri', '0896 1234 5678'],
  ['Prefix belum dikenal', '082012345678'],
  ['Bukan seluler', '021 5551234'],
  ['Terlalu pendek', '0812'],
];

const NPWP_SAMPLES = [
  ['Badan (pusat)', '01.312.166.0-091.000'],
  ['Cabang', '01.312.166.0-091.002'],
  ['Format 16 digit', '0013121660091000'],
  ['NIK sebagai NPWP', '3204110609970001'],
  ['Digit pengaman salah', '01.312.166.1-091.000', true],
  ['Terlalu pendek', '0131216600'],
];

const RUPIAH_SAMPLES = [
  ['Rp1.250.000', 'Rp1.250.000'],
  ['Satuan: 1,2 jt', '1,2 jt'],
  ['Dengan desimal', 'Rp1.250.000,50'],
  ['Gaya "Rp…,-"', 'Rp25.000,-'],
  ['2,5 miliar', '2,5 miliar'],
  ['Gaya Inggris (ditolak)', '1,250,000.50'],
];

const MONTHS = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

const $ = (selector) => document.querySelector(selector);

function el(tag, props = {}, children = []) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (key === 'class') node.className = value;
    else if (key === 'text') node.textContent = value;
    else node.setAttribute(key, value);
  }
  for (const child of [].concat(children)) node.append(child);
  return node;
}

function formatDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

function field(label, value, note) {
  const dd = el('dd', { text: value });
  if (note) dd.append(' ', el('small', { text: note }));
  return [el('dt', { text: label }), dd];
}

// Install command
function setupInstall() {
  const cmd = $('#install-cmd');
  const buttons = document.querySelectorAll('.pm button');
  let prefix = 'npm i';

  for (const button of buttons) {
    button.addEventListener('click', () => {
      prefix = button.dataset.pm;
      for (const b of buttons) b.setAttribute('aria-selected', String(b === button));
      cmd.textContent = `${prefix} @dmsandhika/kepo`;
    });
  }

  const copy = $('#copy');
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(cmd.textContent);
      copy.textContent = 'Tersalin';
    } catch {
      copy.textContent = 'Gagal';
    }
    setTimeout(() => {
      copy.textContent = 'Salin';
    }, 1500);
  });
}

// Playground
async function setupPlayground() {
  const input = $('#nik');
  const out = $('#out');
  const samples = $('#samples');

  let lib;
  try {
    lib = await import(LIB_URL);
  } catch {
    out.replaceChildren(
      el('p', {
        class: 'muted',
        text: 'Library gagal dimuat dari CDN. Periksa koneksimu lalu muat ulang halaman.',
      }),
    );
    return;
  }

  const { parseNik, maskNik } = lib;

  const render = () => {
    const locale = document.querySelector('input[name="locale"]:checked').value;
    const raw = input.value;
    const result = parseNik(raw, { locale });
    const nodes = [];

    if (result.ok) {
      const v = result.value;
      nodes.push(el('span', { class: 'badge ok', text: 'Valid' }));
      nodes.push(
        el('dl', { class: 'fields' }, [
          ...field('Provinsi', v.provinceCode, PROVINCES[v.provinceCode]),
          ...field('Kab/Kota', v.regencyCode),
          ...field('Kecamatan', v.districtCode),
          ...field('Tanggal lahir', formatDate(v.birthDate), v.birthDate),
          ...field('Gender', v.gender === 'female' ? 'Perempuan' : 'Laki-laki', v.gender),
          ...field('Nomor urut', v.serial),
          ...field('Tersamar', maskNik(v.nik)),
        ]),
      );
    } else {
      nodes.push(el('span', { class: 'badge bad', text: 'Tidak valid' }));
      nodes.push(el('p', { class: 'err-code', text: result.error.code }));
      nodes.push(el('p', { class: 'err-msg', text: result.error.message }));
    }

    nodes.push(
      el('details', {}, [
        el('summary', { text: 'Lihat Result mentah' }),
        el('pre', { text: JSON.stringify(result, null, 2) }),
      ]),
    );
    out.replaceChildren(...nodes);
  };

  for (const [label, value] of SAMPLES) {
    const button = el('button', { type: 'button', text: label });
    button.addEventListener('click', () => {
      input.value = value;
      render();
      input.focus();
    });
    samples.append(button);
  }

  input.addEventListener('input', render);
  for (const radio of document.querySelectorAll('input[name="locale"]')) {
    radio.addEventListener('change', render);
  }
  render();
}

// Playground nomor HP
async function setupPhonePlayground() {
  const input = $('#phone');
  const out = $('#phone-out');
  const samples = $('#phone-samples');

  let lib;
  try {
    lib = await import(PHONE_LIB_URL);
  } catch {
    out.replaceChildren(
      el('p', {
        class: 'muted',
        text: 'Library gagal dimuat dari CDN. Periksa koneksimu lalu muat ulang halaman.',
      }),
    );
    return;
  }

  const { normalizePhone, detectOperator, formatPhone } = lib;

  const render = () => {
    const locale = document.querySelector('input[name="locale-phone"]:checked').value;
    const raw = input.value;
    const phone = normalizePhone(raw, { locale });
    const nodes = [];
    // Hasil mentah dari tiap fungsi, supaya terlihat dari mana setiap bagian berasal.
    const rawResults = { normalizePhone: phone };

    if (phone.ok) {
      const op = detectOperator(raw, { locale });
      const info = op.ok ? op.value : null;
      const style = (s) => formatPhone(raw, { style: s }).value;
      rawResults.detectOperator = op;
      rawResults.formatPhone = {
        national: formatPhone(raw, { style: 'national' }),
        international: formatPhone(raw, { style: 'international' }),
        e164: formatPhone(raw, { style: 'e164' }),
      };
      nodes.push(el('span', { class: 'badge ok', text: 'Valid' }));
      nodes.push(
        el('dl', { class: 'fields' }, [
          ...field('Nasional', style('national')),
          ...field('Internasional', style('international')),
          ...field('E.164', phone.value.e164),
          ...field('NDC', phone.value.ndc),
          ...field(
            'Operator',
            info ? info.operatorName : 'Tidak dikenal',
            info?.brand ? `merek ${info.brand}` : 'tebakan dari prefix',
          ),
        ]),
      );
    } else {
      nodes.push(el('span', { class: 'badge bad', text: 'Tidak valid' }));
      nodes.push(el('p', { class: 'err-code', text: phone.error.code }));
      nodes.push(el('p', { class: 'err-msg', text: phone.error.message }));
    }

    nodes.push(
      el('details', {}, [
        el('summary', { text: 'Lihat Result mentah' }),
        el('pre', { text: JSON.stringify(rawResults, null, 2) }),
      ]),
    );
    out.replaceChildren(...nodes);
  };

  for (const [label, value] of PHONE_SAMPLES) {
    const button = el('button', { type: 'button', text: label });
    button.addEventListener('click', () => {
      input.value = value;
      render();
      input.focus();
    });
    samples.append(button);
  }

  input.addEventListener('input', render);
  for (const radio of document.querySelectorAll('input[name="locale-phone"]')) {
    radio.addEventListener('change', render);
  }
  render();
}

// Playground NPWP
async function setupNpwpPlayground() {
  const input = $('#npwp');
  const out = $('#npwp-out');
  const samples = $('#npwp-samples');
  const check = $('#npwp-check');

  let lib;
  try {
    lib = await import(NPWP_LIB_URL);
  } catch {
    out.replaceChildren(
      el('p', {
        class: 'muted',
        text: 'Library gagal dimuat dari CDN. Periksa koneksimu lalu muat ulang halaman.',
      }),
    );
    return;
  }

  const { validateNpwp, toNpwp16, formatNpwp } = lib;

  const render = () => {
    const locale = document.querySelector('input[name="locale-npwp"]:checked').value;
    const raw = input.value;
    const opts = { locale, checkDigit: check.checked };
    const npwp = validateNpwp(raw, opts);
    const nodes = [];
    const rawResults = { validateNpwp: npwp };

    if (npwp.ok) {
      const v = npwp.value;
      const to16 = toNpwp16(raw, opts);
      const dotted = formatNpwp(raw, { ...opts, style: 'dotted' });
      rawResults.toNpwp16 = to16;
      rawResults.formatNpwp = dotted;
      nodes.push(el('span', { class: 'badge ok', text: 'Valid' }));
      const rows =
        v.kind === 'legacy'
          ? [
              ...field('Jenis', 'Bentuk lama', 'badan / instansi / OP bukan penduduk'),
              ...field('15 digit', v.npwp15),
              ...field('16 digit', v.npwp16),
              ...field('Bertitik', dotted.value),
              ...field('Jenis WP', v.entityType),
              ...field('Registrasi', v.registration),
              ...field(
                'Digit pengaman',
                v.checkDigit,
                check.checked ? 'sudah diperiksa' : 'tidak diperiksa',
              ),
              ...field('Kode KPP', v.kppCode),
              ...field('Status', v.isBranch ? 'Cabang' : 'Pusat / tunggal', v.branchCode),
            ]
          : [
              ...field('Jenis', 'NIK sebagai NPWP', 'OP penduduk'),
              ...field('16 digit', v.npwp16),
              ...field('Tanggal lahir', formatDate(v.nik.birthDate), v.nik.birthDate),
              ...field(
                'Gender',
                v.nik.gender === 'female' ? 'Perempuan' : 'Laki-laki',
                v.nik.gender,
              ),
              ...field('Provinsi', v.nik.provinceCode, PROVINCES[v.nik.provinceCode]),
            ];
      nodes.push(el('dl', { class: 'fields' }, rows));
    } else {
      nodes.push(el('span', { class: 'badge bad', text: 'Tidak valid' }));
      nodes.push(el('p', { class: 'err-code', text: npwp.error.code }));
      nodes.push(el('p', { class: 'err-msg', text: npwp.error.message }));
    }

    nodes.push(
      el('details', {}, [
        el('summary', { text: 'Lihat Result mentah' }),
        el('pre', { text: JSON.stringify(rawResults, null, 2) }),
      ]),
    );
    out.replaceChildren(...nodes);
  };

  for (const [label, value, withCheck] of NPWP_SAMPLES) {
    const button = el('button', { type: 'button', text: label });
    button.addEventListener('click', () => {
      input.value = value;
      check.checked = Boolean(withCheck);
      render();
      input.focus();
    });
    samples.append(button);
  }

  input.addEventListener('input', render);
  check.addEventListener('change', render);
  for (const radio of document.querySelectorAll('input[name="locale-npwp"]')) {
    radio.addEventListener('change', render);
  }
  render();
}

// Playground Rupiah
async function setupRupiahPlayground() {
  const input = $('#rupiah');
  const out = $('#rupiah-out');
  const samples = $('#rupiah-samples');
  const space = $('#rupiah-space');

  let lib;
  try {
    lib = await import(CURRENCY_LIB_URL);
  } catch {
    out.replaceChildren(
      el('p', {
        class: 'muted',
        text: 'Library gagal dimuat dari CDN. Periksa koneksimu lalu muat ulang halaman.',
      }),
    );
    return;
  }

  const { parseRupiah, formatRupiah, abbreviateRupiah, terbilang } = lib;
  const text = (result, fallback) => (result.ok ? result.value : fallback);

  const render = () => {
    const locale = document.querySelector('input[name="locale-rupiah"]:checked').value;
    const parsed = parseRupiah(input.value, { locale });
    const nodes = [];
    const rawResults = { parseRupiah: parsed };

    if (parsed.ok) {
      const n = parsed.value;
      const decimals = Number.isInteger(n) ? 0 : 2;
      const opts = { locale, space: space.checked };
      const formatted = formatRupiah(n, { ...opts, decimals });
      const short = abbreviateRupiah(n, opts);
      const words = terbilang(n, { locale, rupiah: true });
      rawResults.formatRupiah = formatted;
      rawResults.abbreviateRupiah = short;
      rawResults.terbilang = words;
      nodes.push(el('span', { class: 'badge ok', text: 'Valid' }));
      nodes.push(
        el('dl', { class: 'fields' }, [
          ...field('Nilai', String(n)),
          ...field('Format', text(formatted, '-'), 'formatRupiah'),
          ...field('Singkatan', text(short, '-'), 'abbreviateRupiah'),
          ...field('Terbilang', text(words, `tidak tersedia (${words.error?.code})`), 'terbilang'),
        ]),
      );
    } else {
      nodes.push(el('span', { class: 'badge bad', text: 'Tidak valid' }));
      nodes.push(el('p', { class: 'err-code', text: parsed.error.code }));
      nodes.push(el('p', { class: 'err-msg', text: parsed.error.message }));
    }

    nodes.push(
      el('details', {}, [
        el('summary', { text: 'Lihat Result mentah' }),
        el('pre', { text: JSON.stringify(rawResults, null, 2) }),
      ]),
    );
    out.replaceChildren(...nodes);
  };

  for (const [label, value] of RUPIAH_SAMPLES) {
    const button = el('button', { type: 'button', text: label });
    button.addEventListener('click', () => {
      input.value = value;
      render();
      input.focus();
    });
    samples.append(button);
  }

  input.addEventListener('input', render);
  space.addEventListener('change', render);
  for (const radio of document.querySelectorAll('input[name="locale-rupiah"]')) {
    radio.addEventListener('change', render);
  }
  render();
}

// Tab NIK / Nomor HP / NPWP / Rupiah
function setupTabs() {
  const tabs = [...document.querySelectorAll('.tabs button')];
  for (const tab of tabs) {
    tab.addEventListener('click', () => {
      for (const t of tabs) {
        const active = t === tab;
        t.setAttribute('aria-selected', String(active));
        document.getElementById(t.getAttribute('aria-controls')).hidden = !active;
      }
    });
  }
}

setupInstall();
setupTabs();
setupPlayground();
setupPhonePlayground();
setupNpwpPlayground();
setupRupiahPlayground();
