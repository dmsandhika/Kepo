// Demo memakai paket asli dari npm lewat CDN (versi dipin).
const LIB_URL = 'https://esm.sh/@dmsandhika/kepo@0.6.0/nik';
const PHONE_LIB_URL = 'https://esm.sh/@dmsandhika/kepo@0.6.0/phone';
const NPWP_LIB_URL = 'https://esm.sh/@dmsandhika/kepo@0.6.0/npwp';
const CURRENCY_LIB_URL = 'https://esm.sh/@dmsandhika/kepo@0.6.0/currency';
const REGION_LIB_URL = 'https://esm.sh/@dmsandhika/kepo@0.6.0/region';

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

const REGION_SAMPLES = [
  ['NIK Kab. Bandung', '3204110609970001'],
  ['Kode 6 digit', '317101'],
  ['Kode lama (Papua)', '9101011234567890'],
  ['Provinsi tak dikenal', '9904110609970001'],
  ['Kurang digit', '3204'],
];

const POSTAL_SAMPLES = ['40921', '10110', '99999'];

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

// Modul wilayah dimuat sekali dan dipakai bersama demo NIK, NPWP, dan Wilayah.
let regionPromise;
function loadRegion() {
  regionPromise ??= import(REGION_LIB_URL).catch(() => null);
  return regionPromise;
}

// Catatan di samping nama wilayah: kosong kalau modul wilayah belum/gagal dimuat.
function regionNote(region, found) {
  if (!region) return undefined;
  return found ? found.name : 'tidak ada di data terkini';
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
  let region = null;

  const render = () => {
    const locale = document.querySelector('input[name="locale"]:checked').value;
    const raw = input.value;
    const result = parseNik(raw, { locale });
    const nodes = [];

    if (result.ok) {
      const v = result.value;
      const where = region?.lookupNik(v.nik, { locale }).value;
      nodes.push(el('span', { class: 'badge ok', text: 'Valid' }));
      nodes.push(
        el('dl', { class: 'fields' }, [
          ...field('Provinsi', v.provinceCode, regionNote(region, where?.province)),
          ...field('Kab/Kota', v.regencyCode, regionNote(region, where?.regency)),
          ...field('Kecamatan', v.districtCode, regionNote(region, where?.district)),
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
  loadRegion().then((lib) => {
    region = lib;
    render();
  });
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
  let region = null;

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
              ...field(
                'Provinsi',
                v.nik.provinceCode,
                regionNote(region, region?.lookupNik(v.nik.nik).value?.province),
              ),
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
  loadRegion().then((lib) => {
    region = lib;
    render();
  });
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

// Combobox yang bisa dicari (pola ARIA combobox + listbox, tanpa dependency).
// Daftar disaring dengan mengetik; panah, Enter, Escape, dan klik bekerja seperti <select>.
function createCombobox(root, { label, placeholder, onChange }) {
  const listId = `${root.id}-list`;
  const input = el('input', {
    id: `${root.id}-input`,
    class: 'combo-input',
    type: 'text',
    role: 'combobox',
    autocomplete: 'off',
    spellcheck: 'false',
    placeholder,
    'aria-label': label,
    'aria-autocomplete': 'list',
    'aria-expanded': 'false',
    'aria-controls': listId,
  });
  const list = el('ul', { id: listId, class: 'combo-list', role: 'listbox', 'aria-label': label });
  list.hidden = true;
  input.disabled = true;
  root.replaceChildren(input, list);

  let items = [];
  let selected = null;
  let shown = [];
  let active = -1;
  let typing = false;

  const isOpen = () => !list.hidden;
  const setActive = (index) => {
    active = index;
    for (const [i, node] of [...list.children].entries())
      node.classList.toggle('active', i === index);
    const node = list.children[index];
    if (node) {
      input.setAttribute('aria-activedescendant', node.id);
      node.scrollIntoView({ block: 'nearest' });
    } else {
      input.removeAttribute('aria-activedescendant');
    }
  };
  const close = () => {
    list.hidden = true;
    input.setAttribute('aria-expanded', 'false');
    input.removeAttribute('aria-activedescendant');
  };
  const revert = () => {
    input.value = selected ? selected.name : '';
    typing = false;
  };
  const choose = (item) => {
    selected = item;
    input.value = item.name;
    typing = false;
    close();
    onChange(item.code);
  };
  const open = () => {
    const query = typing ? input.value.trim().toLowerCase() : '';
    shown = query
      ? items.filter((i) => i.name.toLowerCase().includes(query) || i.code.startsWith(query))
      : items;
    const nodes = shown.map((item, i) => {
      const node = el(
        'li',
        { id: `${listId}-${i}`, role: 'option', 'aria-selected': String(item === selected) },
        [el('span', { text: item.name }), el('small', { text: item.note ?? item.code })],
      );
      node.addEventListener('mousedown', (event) => {
        event.preventDefault(); // jaga fokus tetap di input
        choose(item);
      });
      return node;
    });
    if (nodes.length === 0) nodes.push(el('li', { class: 'empty', text: 'Tidak ada hasil' }));
    list.replaceChildren(...nodes);
    list.hidden = false;
    input.setAttribute('aria-expanded', 'true');
    const current = selected && !typing ? shown.indexOf(selected) : -1;
    setActive(current >= 0 ? current : typing && shown.length > 0 ? 0 : -1);
  };

  input.addEventListener('focus', () => {
    if (items.length > 0) open();
  });
  input.addEventListener('click', () => {
    if (items.length > 0 && !isOpen()) open();
  });
  input.addEventListener('input', () => {
    typing = true;
    if (input.value === '' && selected) {
      selected = null;
      onChange('');
    }
    open();
  });
  input.addEventListener('blur', () => {
    close();
    revert();
  });
  input.addEventListener('keydown', (event) => {
    if (items.length === 0) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (!isOpen()) return open();
      const last = shown.length - 1;
      if (last < 0) return;
      const step = event.key === 'ArrowDown' ? 1 : -1;
      setActive(active < 0 ? (step === 1 ? 0 : last) : Math.min(last, Math.max(0, active + step)));
    } else if (event.key === 'Enter' && isOpen() && shown[active]) {
      event.preventDefault();
      choose(shown[active]);
    } else if (event.key === 'Escape' && isOpen()) {
      event.preventDefault();
      close();
      revert();
    }
  });

  return {
    get value() {
      return selected?.code ?? '';
    },
    /** Ganti daftar pilihan; pilihan lama dihapus. Daftar kosong menonaktifkan kolom. */
    setItems(next) {
      items = next;
      selected = null;
      input.value = '';
      typing = false;
      input.placeholder = placeholder;
      input.disabled = next.length === 0;
      close();
    },
    /** Pilih item berdasarkan kode (memicu onChange); diabaikan kalau kode tidak ada di daftar. */
    select(code) {
      const item = items.find((i) => i.code === code);
      if (item) choose(item);
    },
    /** Kolom nonaktif dengan pesan di placeholder (mis. saat data sedang dimuat). */
    setBusy(message) {
      this.setItems([]);
      input.placeholder = message;
    },
  };
}

// Playground Wilayah: lookup NIK, jelajah bertingkat, dan cari kode pos
async function setupRegionPlayground() {
  const input = $('#region');
  const out = $('#region-out');
  const samples = $('#region-samples');
  const detail = $('#region-detail');
  const postalInput = $('#region-postal');
  const postalOut = $('#region-postal-out');
  const postalSamples = $('#region-postal-samples');
  const COMBO_LABELS = {
    province: ['Provinsi', 'Pilih provinsi'],
    regency: ['Kabupaten/kota', 'Pilih kab/kota'],
    district: ['Kecamatan', 'Pilih kecamatan'],
    postal: ['Kode pos', 'Semua kode pos di kecamatan'],
    village: ['Desa/kelurahan', 'Pilih desa/kelurahan'],
  };
  const combos = {};
  const onPick = {};
  for (const [key, id] of [
    ['province', '#region-prov'],
    ['regency', '#region-reg'],
    ['district', '#region-dis'],
    ['postal', '#region-pos'],
    ['village', '#region-vil'],
  ]) {
    const [label, placeholder] = COMBO_LABELS[key];
    combos[key] = createCombobox($(id), {
      label,
      placeholder,
      onChange: (code) => onPick[key](code),
    });
  }

  const lib = await loadRegion();
  if (!lib) {
    const failed = el('p', {
      class: 'muted',
      text: 'Library gagal dimuat dari CDN. Periksa koneksimu lalu muat ulang halaman.',
    });
    out.replaceChildren(failed);
    return;
  }

  const {
    lookupNik,
    listProvinces,
    listRegencies,
    listDistricts,
    listVillages,
    getProvince,
    getRegency,
    getDistrict,
    getVillage,
    findByPostalCode,
  } = lib;
  const locale = () => document.querySelector('input[name="locale-region"]:checked').value;
  const rawDetails = (value) =>
    el('details', {}, [
      el('summary', { text: 'Lihat Result mentah' }),
      el('pre', { text: JSON.stringify(value, null, 2) }),
    ]);

  // 1. lookupNik
  const renderLookup = () => {
    const result = lookupNik(input.value, { locale: locale() });
    const nodes = [];
    if (result.ok) {
      const { province, regency, district } = result.value;
      const row = (label, found, code) =>
        field(label, found ? found.name : 'null', found ? found.code : code);
      nodes.push(el('span', { class: 'badge ok', text: 'Hasil lookup' }));
      nodes.push(
        el('dl', { class: 'fields' }, [
          ...row('Provinsi', province),
          ...row('Kab/Kota', regency),
          ...row('Kecamatan', district),
        ]),
      );
      if (!province || !regency || !district) {
        nodes.push(
          el('p', {
            class: 'hint',
            text: 'null bukan berarti NIK tidak sah: 6 digit pertama NIK adalah kode wilayah saat NIK diterbitkan, dan kode itu bisa hilang setelah pemekaran.',
          }),
        );
      }
    } else {
      nodes.push(el('span', { class: 'badge bad', text: 'Tidak valid' }));
      nodes.push(el('p', { class: 'err-code', text: result.error.code }));
      nodes.push(el('p', { class: 'err-msg', text: result.error.message }));
    }
    nodes.push(rawDetails({ lookupNik: result }));
    out.replaceChildren(...nodes);
  };

  for (const [label, value] of REGION_SAMPLES) {
    const button = el('button', { type: 'button', text: label });
    button.addEventListener('click', () => {
      input.value = value;
      renderLookup();
      input.focus();
    });
    samples.append(button);
  }

  // 2. jelajah bertingkat
  const reset = (...keys) => {
    for (const key of keys) combos[key].setItems([]);
  };
  const itemsOf = (result) => (result.ok ? (result.value ?? []) : []);

  const renderDetail = async () => {
    const chosen = {
      province: combos.province.value,
      regency: combos.regency.value,
      district: combos.district.value,
      village: combos.village.value,
    };
    const deepest = chosen.village
      ? ['Desa/kelurahan', await getVillage(chosen.village, { locale: locale() })]
      : chosen.district
        ? ['Kecamatan', getDistrict(chosen.district, { locale: locale() })]
        : chosen.regency
          ? ['Kab/Kota', getRegency(chosen.regency, { locale: locale() })]
          : chosen.province
            ? ['Provinsi', getProvince(chosen.province, { locale: locale() })]
            : null;
    if (!deepest?.[1].ok || !deepest[1].value) {
      detail.replaceChildren(el('p', { class: 'muted', text: 'Pilih wilayah di sebelah kiri.' }));
      return;
    }
    const [level, result] = deepest;
    const v = result.value;
    const rows = [...field(level, v.name, v.code)];
    if (v.type) rows.push(...field('Tipe', v.type));
    if (v.postalCode !== undefined) rows.push(...field('Kode pos', v.postalCode ?? 'tidak ada'));
    if (!chosen.village && combos.postal.value) {
      const n = districtVillages.filter((x) => x.postalCode === combos.postal.value).length;
      rows.push(...field('Kode pos', combos.postal.value, `${n} desa`));
    }
    detail.replaceChildren(el('dl', { class: 'fields' }, rows), rawDetails(result));
  };

  onPick.province = (code) => {
    reset('regency', 'district', 'postal', 'village');
    if (code) combos.regency.setItems(itemsOf(listRegencies(code)));
    renderDetail();
  };
  onPick.regency = (code) => {
    reset('district', 'postal', 'village');
    if (code) combos.district.setItems(itemsOf(listDistricts(code)));
    renderDetail();
  };
  // Desa-desa kecamatan terpilih; dropdown kode pos menyaring daftar ini.
  let districtVillages = [];
  onPick.district = async (code) => {
    districtVillages = [];
    reset('postal', 'village');
    renderDetail();
    if (!code) return;
    // Desa/kelurahan async: data satu provinsi diunduh saat pertama dibutuhkan.
    combos.postal.setBusy('Memuat kode pos…');
    combos.village.setBusy('Memuat desa/kelurahan…');
    const result = await listVillages(code, { locale: locale() });
    if (combos.district.value !== code) return;
    if (!result.ok) {
      combos.postal.setBusy(result.error.message);
      combos.village.setBusy(result.error.message);
      return;
    }
    districtVillages = result.value ?? [];
    const counts = new Map();
    for (const v of districtVillages) {
      if (v.postalCode) counts.set(v.postalCode, (counts.get(v.postalCode) ?? 0) + 1);
    }
    combos.postal.setItems(
      [...counts].sort().map(([postal, n]) => ({ code: postal, name: postal, note: `${n} desa` })),
    );
    combos.village.setItems(districtVillages);
  };
  onPick.postal = (code) => {
    combos.village.setItems(
      code ? districtVillages.filter((v) => v.postalCode === code) : districtVillages,
    );
    if (code) {
      postalInput.value = code;
      renderPostal();
    }
    renderDetail();
  };
  onPick.village = async (code) => {
    renderDetail();
    if (!code) return;
    const village = await getVillage(code);
    if (combos.village.value !== code || !village.ok || !village.value?.postalCode) return;
    postalInput.value = village.value.postalCode;
    renderPostal();
  };

  // Klik hasil kode pos -> buka wilayahnya di dropdown di atas.
  const openDistrict = (hit) => {
    combos.province.select(hit.province.code);
    combos.regency.select(hit.regency.code);
    combos.district.select(hit.district.code);
  };

  combos.province.setItems(listProvinces());
  renderDetail();

  // 3. kode pos -> kecamatan
  let postalRun = 0;
  const renderPostal = async () => {
    const run = ++postalRun;
    const text = postalInput.value.trim();
    if (text === '') {
      postalOut.replaceChildren();
      return;
    }
    const result = await findByPostalCode(text, { locale: locale() });
    if (run !== postalRun) return;
    const nodes = [];
    if (!result.ok) {
      nodes.push(el('p', { class: 'err-code', text: result.error.code }));
      nodes.push(el('p', { class: 'err-msg', text: result.error.message }));
    } else if (result.value.length === 0) {
      nodes.push(el('p', { class: 'muted', text: 'Tidak ada kecamatan dengan kode pos itu.' }));
    } else {
      nodes.push(
        el(
          'ul',
          { class: 'hits' },
          result.value.map((hit) => {
            const button = el('button', {
              type: 'button',
              class: 'hit-link',
              text: `${hit.district.name}, ${hit.regency.name}, ${hit.province.name}`,
            });
            button.addEventListener('click', () => openDistrict(hit));
            return el('li', {}, button);
          }),
        ),
        el('p', { class: 'hint', text: 'Klik hasil untuk membuka wilayahnya di dropdown.' }),
      );
    }
    postalOut.replaceChildren(
      el('p', { class: 'hint', text: `findByPostalCode('${text}')` }),
      ...nodes,
    );
  };

  for (const value of POSTAL_SAMPLES) {
    const button = el('button', { type: 'button', text: value });
    button.addEventListener('click', () => {
      postalInput.value = value;
      renderPostal();
      postalInput.focus();
    });
    postalSamples.append(button);
  }

  input.addEventListener('input', renderLookup);
  postalInput.addEventListener('input', renderPostal);
  for (const radio of document.querySelectorAll('input[name="locale-region"]')) {
    radio.addEventListener('change', () => {
      renderLookup();
      renderPostal();
    });
  }
  renderLookup();
  renderPostal();
}

// Tab (demo dan contoh pemakaian): tiap daftar tab mengatur panelnya sendiri
function setupTabs() {
  for (const list of document.querySelectorAll('.tabs')) {
    const tabs = [...list.querySelectorAll('button')];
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
}

// Contoh pemakaian: komentar hasil diredupkan, string dan kata kunci diberi warna, plus tombol Salin
function highlightCode(code) {
  const nodes = [];
  for (const [i, line] of code.textContent.split('\n').entries()) {
    if (i > 0) nodes.push('\n');
    const at = line.indexOf('//');
    const body = at === -1 ? line : line.slice(0, at);
    let last = 0;
    for (const m of body.matchAll(/'[^']*'|\b(?:import|from|const|await|if|else|as)\b/g)) {
      if (m.index > last) nodes.push(body.slice(last, m.index));
      nodes.push(el('span', { class: m[0].startsWith("'") ? 's' : 'k', text: m[0] }));
      last = m.index + m[0].length;
    }
    if (last < body.length) nodes.push(body.slice(last));
    if (at !== -1) nodes.push(el('span', { class: 'c', text: line.slice(at) }));
  }
  code.replaceChildren(...nodes);
}

function setupUsage() {
  for (const code of document.querySelectorAll('#pakai pre code')) highlightCode(code);
  for (const figure of document.querySelectorAll('#pakai figure')) {
    const button = el('button', { type: 'button', class: 'snip-copy', text: 'Salin' });
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(figure.querySelector('code').textContent);
        button.textContent = 'Tersalin';
      } catch {
        button.textContent = 'Gagal';
      }
      setTimeout(() => {
        button.textContent = 'Salin';
      }, 1500);
    });
    figure.querySelector('figcaption').append(button);
  }
}

setupInstall();
setupTabs();
setupUsage();
setupPlayground();
setupPhonePlayground();
setupNpwpPlayground();
setupRupiahPlayground();
setupRegionPlayground();
