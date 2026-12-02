(function () {
  const ConverterConfig = {
    length: {
      title: 'Panjang',
      units: ['km', 'm', 'cm', 'mm'],
      toBase: { km: 1000, m: 1, cm: 0.01, mm: 0.001 },
      formula: '1 km = 1.000 m = 100.000 cm = 1.000.000 mm'
    },
    mass: {
      title: 'Berat & Massa',
      units: ['kg', 'g', 'mg', 'lb'],
      toBase: { kg: 1000, g: 1, mg: 0.001, lb: 453.59237 },
      formula: '1 kg = 1.000 g = 1.000.000 mg | 1 lb ≈ 453,59 g'
    },
    temperature: {
      title: 'Suhu',
      units: ['C', 'F', 'K'],
      isTemp: true,
      formula: '°F = (°C × 9/5) + 32 | K = °C + 273,15'
    },
    area: {
      title: 'Luas Area',
      units: ['km2', 'ha', 'm2', 'cm2'],
      toBase: { km2: 1000000, ha: 10000, m2: 1, cm2: 0.0001 },
      formula: '1 km² = 100 ha = 1.000.000 m² | 1 m² = 10.000 cm²'
    },
    volume: {
      title: 'Volume & Kapasitas',
      units: ['m3', 'L', 'mL'],
      toBase: { m3: 1000, L: 1, mL: 0.001 },
      formula: '1 m³ = 1.000 L = 1.000.000 mL'
    },
    speed: {
      title: 'Kecepatan',
      units: ['km/h', 'm/s', 'mph'],
      toBase: { 'km/h': 1 / 3.6, 'm/s': 1, mph: 0.44704 },
      formula: '1 m/s = 3,6 km/h ≈ 2,237 mph'
    },
    pressure: {
      title: 'Tekanan',
      units: ['bar', 'atm', 'kPa', 'psi'],
      toBase: { bar: 100, atm: 101.325, kPa: 1, psi: 6.894757 },
      formula: '1 bar = 100 kPa | 1 atm = 101,325 kPa | 1 psi ≈ 6,895 kPa'
    },
    'energy-power': {
      title: 'Energi & Daya',
      units: ['kJ', 'kcal', 'W', 'kW'],
      toBase: { kJ: 1000, kcal: 4184, W: 1, kW: 1000 },
      formula: '1 kcal ≈ 4,184 kJ | 1 kW = 1.000 W'
    },
    time: {
      title: 'Waktu',
      units: ['hari', 'jam', 'menit', 'detik'],
      toBase: { hari: 86400, jam: 3600, menit: 60, detik: 1 },
      formula: '1 hari = 24 jam = 1.440 menit = 86.400 detik'
    },
    storage: {
      title: 'Penyimpanan Data',
      units: ['TB', 'GB', 'MB', 'KB'],
      toBase: { TB: 1024 ** 3, GB: 1024 ** 2, MB: 1024, KB: 1 },
      formula: 'Basis biner (1024): 1 TB = 1.024 GB, 1 GB = 1.024 MB, 1 MB = 1.024 KB'
    },
    'net-speed': {
      title: 'Kecepatan Internet',
      units: ['Gbps', 'Mbps', 'Kbps', 'MB/s'],
      toBase: { Gbps: 1000, Mbps: 1, Kbps: 0.001, 'MB/s': 8 },
      formula: '1 Gbps = 1.000 Mbps | 1 MB/s = 8 Mbps'
    },
    'number-base': {
      title: 'Sistem Bilangan',
      units: ['Desimal', 'Biner', 'Heksadesimal', 'Oktal'],
      isNumberBase: true,
      formula: 'Konversi antar basis: Desimal (10), Biner (2), Oktal (8), Heksadesimal (16)'
    },
    color: {
      title: 'Kode Warna',
      units: ['HEX', 'RGB', 'HSL'],
      isColor: true,
      formula: 'Contoh HEX: #1d4ed8 atau RGB: 29, 78, 216'
    },
    'css-unit': {
      title: 'Tipografi & Layar CSS',
      units: ['px', 'rem', 'em'],
      toBase: { px: 1, rem: 16, em: 16 },
      formula: 'Asumsi root font-size default: 1 rem = 1 em = 16 px'
    },
    'code-time': {
      title: 'Format Waktu Coding',
      units: ['ms', 's', 'menit'],
      toBase: { ms: 0.001, s: 1, menit: 60 },
      formula: '1 detik (s) = 1.000 milidetik (ms)'
    },
    'cooking-volume': {
      title: 'Takaran Masak (Volume)',
      units: ['cup', 'sdm', 'sdt', 'mL'],
      toBase: { cup: 240, sdm: 15, sdt: 5, mL: 1 },
      formula: '1 cup = 240 mL | 1 sdm = 15 mL | 1 sdt = 5 mL'
    },
    timezone: {
      title: 'Zona Waktu',
      units: ['WIB', 'WITA', 'WIT', 'UTC'],
      offsetHours: { WIB: 7, WITA: 8, WIT: 9, UTC: 0 },
      formula: 'WIB = UTC+7 | WITA = UTC+8 | WIT = UTC+9'
    },
    fuel: {
      title: 'Konsumsi BBM',
      units: ['km/L', 'mpg'],
      toBase: { 'km/L': 1, mpg: 0.425144 },
      formula: '1 mpg (US) ≈ 0,425 km/L | 1 km/L ≈ 2,352 mpg'
    },
    'cooking-mass': {
      title: 'Takaran Masak (Vol ↔ Berat)',
      units: ['mL', 'gram'],
      toBase: { mL: 1, gram: 1 },
      formula: 'Referensi air/cairan standar: 1 mL ≈ 1 gram'
    },
    angle: {
      title: 'Sudut',
      units: ['deg', 'rad', 'grad'],
      toBase: { deg: 1, rad: 180 / Math.PI, grad: 0.9 },
      formula: '180° = π radian ≈ 200 gradian'
    },
    frequency: {
      title: 'Frekuensi',
      units: ['GHz', 'MHz', 'kHz', 'Hz'],
      toBase: { GHz: 1e9, MHz: 1e6, kHz: 1e3, Hz: 1 },
      formula: '1 GHz = 1.000 MHz = 1.000.000 kHz = 1.000.000.000 Hz'
    },
    'calendar-number': {
      title: 'Kalender & Angka',
      units: ['Arab', 'Romawi'],
      isRoman: true,
      formula: 'Angka bulat positif 1–3999 dikonversi ke angka Romawi dan sebaliknya'
    }
  };

  let activeChoiceKey = 'length';

  function formatNum(num) {
    if (!Number.isFinite(num)) return '-';
    return Number(num.toPrecision(8)).toString();
  }

  function convertTemperature(val, fromUnit, toUnit) {
    let celsius;
    if (fromUnit === 'C') celsius = val;
    else if (fromUnit === 'F') celsius = ((val - 32) * 5) / 9;
    else if (fromUnit === 'K') celsius = val - 273.15;
    else return null;

    if (toUnit === 'C') return celsius;
    if (toUnit === 'F') return (celsius * 9) / 5 + 32;
    if (toUnit === 'K') return celsius + 273.15;
    return null;
  }

  function convertNumberBase(rawVal, fromUnit, toUnit) {
    const baseMap = { Desimal: 10, Biner: 2, Oktal: 8, Heksadesimal: 16 };
    const fromBase = baseMap[fromUnit];
    const toBase = baseMap[toUnit];
    if (!fromBase || !toBase) return null;

    const clean = rawVal.trim();
    if (!clean) return null;
    const parsed = parseInt(clean, fromBase);
    if (Number.isNaN(parsed)) return null;
    return parsed.toString(toBase).toUpperCase();
  }

  function parseHexColor(hexStr) {
    const cleaned = hexStr.trim().replace(/^#/, '');
    if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
      return {
        r: parseInt(cleaned[0] + cleaned[0], 16),
        g: parseInt(cleaned[1] + cleaned[1], 16),
        b: parseInt(cleaned[2] + cleaned[2], 16)
      };
    }
    if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
      return {
        r: parseInt(cleaned.slice(0, 2), 16),
        g: parseInt(cleaned.slice(2, 4), 16),
        b: parseInt(cleaned.slice(4, 6), 16)
      };
    }
    return null;
  }

  function rgbToHex(r, g, b) {
    const clamp = (n) => Math.max(0, Math.min(255, Math.round(n)));
    return (
      '#' +
      [clamp(r), clamp(g), clamp(b)]
        .map((x) => x.toString(16).padStart(2, '0'))
        .join('')
        .toUpperCase()
    );
  }

  function rgbToHsl(r, g, b) {
    const rn = Math.max(0, Math.min(255, r)) / 255;
    const gn = Math.max(0, Math.min(255, g)) / 255;
    const bn = Math.max(0, Math.min(255, b)) / 255;
    const max = Math.max(rn, gn, bn);
    const min = Math.min(rn, gn, bn);
    const d = max - min;
    let h = 0;
    const l = (max + min) / 2;
    const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));

    if (d !== 0) {
      if (max === rn) h = ((gn - bn) / d) % 6;
      else if (max === gn) h = (bn - rn) / d + 2;
      else h = (rn - gn) / d + 4;
      h = Math.round(h * 60);
      if (h < 0) h += 360;
    }

    return `hsl(${h}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)`;
  }

  function convertColor(rawVal, fromUnit, toUnit) {
    const text = rawVal.trim();
    if (!text) return null;

    let rgb = null;
    if (fromUnit === 'HEX') {
      rgb = parseHexColor(text);
    } else if (fromUnit === 'RGB') {
      const parts = text.replace(/[^\d,]/g, '').split(',').map(Number);
      if (parts.length === 3 && parts.every((n) => Number.isFinite(n))) {
        rgb = { r: parts[0], g: parts[1], b: parts[2] };
      }
    }
    if (!rgb) return null;

    if (toUnit === 'HEX') return rgbToHex(rgb.r, rgb.g, rgb.b);
    if (toUnit === 'RGB') return `rgb(${Math.round(rgb.r)}, ${Math.round(rgb.g)}, ${Math.round(rgb.b)})`;
    if (toUnit === 'HSL') return rgbToHsl(rgb.r, rgb.g, rgb.b);
    return null;
  }

  function toRoman(num) {
    if (!Number.isInteger(num) || num < 1 || num > 3999) return null;
    const map = [
      [1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'],
      [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'],
      [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']
    ];
    let n = num;
    let out = '';
    for (const [val, sym] of map) {
      while (n >= val) {
        out += sym;
        n -= val;
      }
    }
    return out;
  }

  function fromRoman(str) {
    const clean = str.trim().toUpperCase();
    if (!/^[MDCLXVI]+$/.test(clean)) return null;
    const vals = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
    let total = 0;
    for (let i = 0; i < clean.length; i += 1) {
      const curr = vals[clean[i]];
      const next = vals[clean[i + 1]] || 0;
      total += curr < next ? -curr : curr;
    }
    return total > 0 ? total : null;
  }

  function calculateConversion() {
    const cfg = ConverterConfig[activeChoiceKey];
    const valInput = document.getElementById('conv-value-input');
    const fromInput = document.getElementById('conv-from-input');
    const toInput = document.getElementById('conv-to-input');
    const resultEl = document.getElementById('conv-result');
    const statusEl = document.getElementById('conv-status');
    const formulaEl = document.querySelector('#conv-formula small');

    if (!cfg || !valInput || !fromInput || !toInput || !resultEl) return;

    if (formulaEl) {
      formulaEl.textContent = cfg.formula || '';
    }

    const rawVal = valInput.value.trim();
    const fromUnit = fromInput.value.trim();
    const toUnit = toInput.value.trim();

    if (!rawVal || !fromUnit || !toUnit) {
      resultEl.textContent = '';
      return;
    }

    if (cfg.isNumberBase) {
      const converted = convertNumberBase(rawVal, fromUnit, toUnit);
      if (converted === null) {
        resultEl.textContent = 'Format bilangan tidak sesuai untuk satuan asal.';
      } else {
        resultEl.textContent = `${rawVal} (${fromUnit}) = ${converted} (${toUnit})`;
      }
      return;
    }

    if (cfg.isColor) {
      const converted = convertColor(rawVal, fromUnit, toUnit);
      if (!converted) {
        resultEl.textContent = 'Masukkan kode warna valid (contoh: #1d4ed8 atau 29, 78, 216).';
      } else {
        resultEl.textContent = `${rawVal} (${fromUnit}) = ${converted} (${toUnit})`;
      }
      return;
    }

    if (cfg.isRoman) {
      if (fromUnit === 'Arab' && toUnit === 'Romawi') {
        const roman = toRoman(Number(rawVal));
        resultEl.textContent = roman
          ? `${rawVal} = ${roman}`
          : 'Masukkan angka bulat 1 sampai 3999.';
        return;
      }
      if (fromUnit === 'Romawi' && toUnit === 'Arab') {
        const arab = fromRoman(rawVal);
        resultEl.textContent = arab !== null
          ? `${rawVal.toUpperCase()} = ${arab}`
          : 'Masukkan angka Romawi valid (contoh: XIV, MMXXVI).';
        return;
      }
    }

    const num = Number(rawVal.replace(',', '.'));
    if (!Number.isFinite(num)) {
      resultEl.textContent = 'Masukkan angka yang valid.';
      return;
    }

    if (cfg.isTemp) {
      const tempOut = convertTemperature(num, fromUnit, toUnit);
      if (tempOut === null) {
        resultEl.textContent = 'Pilih satuan suhu yang valid (C, F, atau K).';
      } else {
        resultEl.textContent = `${formatNum(num)} ${fromUnit} = ${formatNum(tempOut)} ${toUnit}`;
      }
      return;
    }

    if (cfg.offsetHours) {
      const fromOff = cfg.offsetHours[fromUnit];
      const toOff = cfg.offsetHours[toUnit];
      if (fromOff === undefined || toOff === undefined) {
        resultEl.textContent = 'Pilih zona waktu yang valid (WIB, WITA, WIT, UTC).';
      } else {
        const diff = toOff - fromOff;
        const outHour = (((num + diff) % 24) + 24) % 24;
        resultEl.textContent = `${formatNum(num)}:00 ${fromUnit} = ${formatNum(outHour)}:00 ${toUnit}`;
      }
      return;
    }

    if (cfg.toBase) {
      const fromFactor = cfg.toBase[fromUnit];
      const toFactor = cfg.toBase[toUnit];
      if (!fromFactor || !toFactor) {
        resultEl.textContent = `Satuan belum dikenali. Pilihan: ${cfg.units.join(', ')}`;
        return;
      }
      const baseVal = num * fromFactor;
      const converted = baseVal / toFactor;
      resultEl.textContent = `${formatNum(num)} ${fromUnit} = ${formatNum(converted)} ${toUnit}`;
      if (statusEl) {
        statusEl.textContent = `Kategori aktif: ${cfg.title}`;
      }
    }
  }

  function resetConverterChoiceButtons() {
    const buttons = document.querySelectorAll(
      '#conv-choice-list button, #conv-choice-list-digital button, #conv-choice-list-lifestyle button, #conv-choice-list-technical button, [data-conv-choice]'
    );

    buttons.forEach((btn) => {
      btn.classList.remove('is-active-choice', 'active', 'selected');
      btn.removeAttribute('aria-pressed');
      btn.style.color = '';
      btn.style.background = '';
      if (document.activeElement === btn) {
        btn.blur();
      }
    });
  }

  function selectConverterCategory(choiceKey, btnEl) {
    activeChoiceKey = choiceKey;
    const cfg = ConverterConfig[choiceKey] || {
      title: (btnEl && btnEl.textContent && btnEl.textContent.trim()) || choiceKey,
      units: [],
      formula: ''
    };

    const choiceWrap = document.getElementById('conv-choice-wrap');
    const activePanel = document.getElementById('conv-active-panel');
    const titleEl = document.getElementById('conv-active-title');
    const fromInput = document.getElementById('conv-from-input');
    const toInput = document.getElementById('conv-to-input');
    const valInput = document.getElementById('conv-value-input');
    const datalistEl = document.getElementById('conv-unit-datalist');
    const statusEl = document.getElementById('conv-status');
    const wipNoteEl = document.getElementById('conv-wip-note');

    resetConverterChoiceButtons();
    if (btnEl) {
      btnEl.classList.add('is-active-choice');
    }

    if (titleEl) titleEl.textContent = cfg.title;

    if (datalistEl) {
      datalistEl.innerHTML = '';
      (cfg.units || []).forEach((unit) => {
        const opt = document.createElement('option');
        opt.value = unit;
        datalistEl.appendChild(opt);
      });
    }

    if (fromInput && cfg.units && cfg.units[0]) {
      fromInput.value = cfg.units[0];
    }
    if (toInput && cfg.units && cfg.units[1]) {
      toInput.value = cfg.units[1];
    }
    if (valInput && (!valInput.value || valInput.value.trim() === '')) {
      valInput.value = '1';
    }
    if (wipNoteEl) {
      wipNoteEl.hidden = true;
    }
    if (statusEl) {
      statusEl.textContent = `Kategori aktif: ${cfg.title}`;
    }

    if (choiceWrap) choiceWrap.hidden = true;
    if (activePanel) activePanel.hidden = false;

    calculateConversion();
  }

  function backToConverterChoices() {
    const choiceWrap = document.getElementById('conv-choice-wrap');
    const activePanel = document.getElementById('conv-active-panel');
    const statusEl = document.getElementById('conv-status');

    resetConverterChoiceButtons();

    if (activePanel) activePanel.hidden = true;
    if (choiceWrap) choiceWrap.hidden = false;
    if (statusEl) statusEl.textContent = '';
  }

  function initConverterFeature() {
    const section = document.getElementById('view-converter');
    if (!section || section.dataset.converterBound === 'true') return;
    section.dataset.converterBound = 'true';

    section.addEventListener('click', (event) => {
      const choiceBtn = event.target.closest('[data-conv-choice]');
      if (choiceBtn && section.contains(choiceBtn)) {
        const key = choiceBtn.getAttribute('data-conv-choice');
        selectConverterCategory(key, choiceBtn);
        return;
      }

      const backBtn = event.target.closest('#conv-back-choices-btn');
      if (backBtn && section.contains(backBtn)) {
        backToConverterChoices();
        return;
      }

      const swapBtn = event.target.closest('#conv-swap-btn');
      if (swapBtn && section.contains(swapBtn)) {
        const fromInput = document.getElementById('conv-from-input');
        const toInput = document.getElementById('conv-to-input');
        if (fromInput && toInput) {
          const temp = fromInput.value;
          fromInput.value = toInput.value;
          toInput.value = temp;
          calculateConversion();
        }
        return;
      }

      const copyBtn = event.target.closest('#conv-copy-btn');
      if (copyBtn && section.contains(copyBtn)) {
        const resultEl = document.getElementById('conv-result');
        const statusEl = document.getElementById('conv-status');
        const text = resultEl ? resultEl.textContent.trim() : '';
        if (text && navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(() => {
            if (statusEl) statusEl.textContent = 'Hasil konversi disalin ke clipboard.';
          }).catch(() => {
            if (statusEl) statusEl.textContent = text;
          });
        }
      }
    });

    ['conv-value-input', 'conv-from-input', 'conv-to-input'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener('input', calculateConversion);
        el.addEventListener('change', calculateConversion);
      }
    });
  }

  document.addEventListener('DOMContentLoaded', initConverterFeature);
})();