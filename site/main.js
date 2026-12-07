// Demo memakai paket asli dari npm lewat CDN (versi dipin).
const LIB_URL = 'https://esm.sh/@dmsandhika/kepo@0.1.1/nik';

// Hanya untuk demo: library 0.1 mengembalikan kode wilayah, bukan nama.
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

setupInstall();
setupPlayground();
