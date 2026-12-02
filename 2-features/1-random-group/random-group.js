// =====================================================
// ATLASSIO RANDOM GROUP
// Updated: Print System, Simulation Integration & Liquid Glass Leader Count
// =====================================================

// Karakter yang diizinkan
const SINGLE_FORBIDDEN_REGEX = /[^\p{L}\p{N}\s,.'\n]/u;

// Contoh nama untuk placeholder
const INPUT_PLACEHOLDER_NAMES = [
  'amel', 'andre', 'iqbal', 'iki', 'dewo', 'kaput'
];

// 25 contoh nama untuk simulasi otomatis (5 kelompok x 5 anggota)
const SIMULATION_SAMPLE_NAMES = [
  'Amel', 'Andre', 'Iqbal', 'Iki', 'Dewo',
  'Kaput', 'Rina', 'Budi', 'Siti', 'Fajar',
  'Nadia', 'Rizky', 'Tari', 'Gilang', 'Putri',
  'Dimas', 'Maya', 'Hendra', 'Laras', 'Bagas',
  'Citra', 'Bayu', 'Wulan', 'Arif', 'Dina'
];

function sanitizeAndInspectInput(rawText) {
  if (!rawText) {
    return {
      cleanedText: '',
      removedChars: [],
      hasRemovedChars: false
    };
  }

  const removedSet = new Set();
  let cleanedText = '';

  for (const ch of rawText) {
    if (SINGLE_FORBIDDEN_REGEX.test(ch)) {
      removedSet.add(ch);
    } else {
      cleanedText += ch;
    }
  }

  return {
    cleanedText,
    removedChars: Array.from(removedSet),
    hasRemovedChars: removedSet.size > 0
  };
}

function parseNamesInput(cleanedText) {
  if (!cleanedText) return [];

  return cleanedText
    .split(/[\n,]+/)
    .map(item => item.trim())
    .filter(item => item.length > 0);
}

function findDuplicateNames(names) {
  const seenMap = new Map();
  const duplicateMap = new Map();

  names.forEach(name => {
    const normalizedKey = name.toLowerCase();

    if (!seenMap.has(normalizedKey)) {
      seenMap.set(normalizedKey, [name]);
    } else {
      seenMap.get(normalizedKey).push(name);
      duplicateMap.set(normalizedKey, seenMap.get(normalizedKey));
    }
  });

  return Array.from(duplicateMap.values());
}

function removeDuplicateKeepOne(names) {
  const seenKeys = new Set();
  const uniqueNames = [];

  names.forEach(name => {
    const key = name.toLowerCase();

    if (!seenKeys.has(key)) {
      seenKeys.add(key);
      uniqueNames.push(name);
    }
  });

  return uniqueNames;
}

function shuffleArray(items) {
  const copy = [...items];

  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }

  return copy;
}

function createRandomGroups(names, mode, size) {
  const shuffled = shuffleArray(names);
  const groups = [];

  if (shuffled.length === 0) return groups;

  if (mode === 'per-group') {
    const perGroup = Math.max(1, Math.floor(size));

    for (let i = 0; i < shuffled.length; i += perGroup) {
      groups.push(shuffled.slice(i, i + perGroup));
    }

    return groups;
  }

  const groupCount = Math.max(
    1,
    Math.min(Math.floor(size), shuffled.length)
  );

  for (let g = 0; g < groupCount; g += 1) {
    groups.push([]);
  }

  shuffled.forEach((person, index) => {
    groups[index % groupCount].push(person);
  });

  return groups;
}

function getMemberRoleLabel(memberIndex, leaderConfig) {
  if (!leaderConfig || !leaderConfig.enabled) return '';

  if (memberIndex === 0) return 'Ketua';

  if (memberIndex === 1 && leaderConfig.count >= 2) {
    return 'Wakil';
  }

  return '';
}

function formatGroupsForCopy(groups, leaderConfig) {
  const lines = [];

  groups.forEach((members, idx) => {
    lines.push(`Kelompok ${idx + 1} (${members.length} orang):`);

    members.forEach((member, memberIdx) => {
      const role = getMemberRoleLabel(memberIdx, leaderConfig);
      const labelText = role ? `${member} (${role})` : member;

      lines.push(`- ${labelText}`);
    });

    lines.push('');
  });

  lines.push('');
  lines.push('by Atlassio Web Tools');

  return lines.join('\n');
}

function triggerBlobDownload(blob, fileName) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');

  link.href = url;
  link.download = fileName;

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function exportGroupsToExcel(groups, leaderConfig) {
  if (!window.ExcelJS || !window.ExcelJS.Workbook) {
    return {
      ok: false,
      message: 'Library ExcelJS belum termuat. Pastikan koneksi internet aktif saat membuka halaman.'
    };
  }

  const workbook = new window.ExcelJS.Workbook();

  workbook.creator = 'Atlassio Web Tools';

  const worksheet = workbook.addWorksheet('Hasil Kelompok', {
    views: [{ showGridLines: true }]
  });

  const thinBorder = {
    top: { style: 'thin', color: { argb: 'FFCBD5E1' } },
    left: { style: 'thin', color: { argb: 'FFCBD5E1' } },
    bottom: { style: 'thin', color: { argb: 'FFCBD5E1' } },
    right: { style: 'thin', color: { argb: 'FFCBD5E1' } }
  };

  const headers = [
    'Kelompok',
    'Jumlah Anggota',
    'Nama Anggota',
    'Jabatan'
  ];

  const maxLengths = headers.map(h => h.length);

  const headerRow = worksheet.addRow(headers);

  headerRow.height = 24;

  headerRow.eachCell(cell => {
    cell.font = {
      name: 'Calibri',
      size: 11,
      bold: true,
      color: { argb: 'FF0F172A' }
    };

    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFE2E8F0' }
    };

    cell.alignment = {
      horizontal: 'center',
      vertical: 'middle'
    };

    cell.border = thinBorder;
  });

  let currentRowNumber = 2;

  groups.forEach((members, idx) => {
    if (members.length === 0) return;

    const groupLabel = `Kelompok ${idx + 1}`;
    const memberCount = members.length;
    const startRow = currentRowNumber;

    const zebraFill = idx % 2 === 1
      ? {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FFF8FAFC' }
        }
      : null;

    maxLengths[0] = Math.max(maxLengths[0], groupLabel.length);
    maxLengths[1] = Math.max(
      maxLengths[1],
      String(memberCount).length
    );

    members.forEach((member, memberIdx) => {
      const role =
        getMemberRoleLabel(memberIdx, leaderConfig) || 'Anggota';

      maxLengths[2] = Math.max(maxLengths[2], member.length);
      maxLengths[3] = Math.max(maxLengths[3], role.length);

      const row = worksheet.addRow([
        memberIdx === 0 ? groupLabel : null,
        memberIdx === 0 ? memberCount : null,
        member,
        role
      ]);

      row.height = 21;

      row.eachCell((cell, colNumber) => {
        cell.font = {
          name: 'Calibri',
          size: 11,
          bold:
            (colNumber === 1 || colNumber === 2) &&
            memberIdx === 0
        };

        if (zebraFill) {
          cell.fill = zebraFill;
        }

        cell.border = thinBorder;

        cell.alignment = {
          horizontal: 'center',
          vertical: 'middle'
        };
      });

      currentRowNumber += 1;
    });

    const endRow = currentRowNumber - 1;

    if (endRow > startRow) {
      worksheet.mergeCells(startRow, 1, endRow, 1);
      worksheet.mergeCells(startRow, 2, endRow, 2);

      worksheet.getCell(startRow, 1).alignment = {
        horizontal: 'center',
        vertical: 'middle'
      };

      worksheet.getCell(startRow, 2).alignment = {
        horizontal: 'center',
        vertical: 'middle'
      };
    }
  });

  worksheet.columns = [
    { key: 'kelompok', width: maxLengths[0] + 4 },
    { key: 'jumlah', width: maxLengths[1] + 3 },
    { key: 'nama', width: Math.max(maxLengths[2] + 4, 15) },
    { key: 'jabatan', width: maxLengths[3] + 4 }
  ];

  const today = new Date().toISOString().slice(0, 10);
  const fileName = `hasil-kelompok-${today}.xlsx`;

  const buffer = await workbook.xlsx.writeBuffer();

  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  });

  triggerBlobDownload(blob, fileName);

  return { ok: true, fileName };
}

function renderRandomGroups(groups, resultContainer, leaderConfig) {
  if (!resultContainer) return;

  resultContainer.innerHTML = '';

  if (groups.length === 0) return;

  groups.forEach((members, idx) => {
    const groupBox = document.createElement('div');
    const title = document.createElement('h3');

    title.textContent = `Kelompok ${idx + 1} (${members.length} orang)`;

    const list = document.createElement('ul');

    members.forEach((member, memberIdx) => {
      const li = document.createElement('li');
      const role = getMemberRoleLabel(memberIdx, leaderConfig);

      li.textContent = role
        ? `${member} — ${role}`
        : member;

      list.appendChild(li);
    });

    groupBox.appendChild(title);
    groupBox.appendChild(list);

    resultContainer.appendChild(groupBox);
  });
}

function setStatusBar(statusEl, symbol, messages) {
  if (!statusEl) return;

  const joined = messages.join(' | ');

  statusEl.textContent = symbol
    ? `${symbol} ${joined}`
    : joined;

  statusEl.dataset.statusType =
    symbol === '✗' ? 'error' :
    symbol === '✓' ? 'ok' : 'idle';
}

async function copyTextToClipboard(text) {
  if (
    navigator.clipboard &&
    typeof navigator.clipboard.writeText === 'function'
  ) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (_) {
      // Gunakan fallback
    }
  }

  const helperTextarea = document.createElement('textarea');

  helperTextarea.value = text;
  helperTextarea.setAttribute('readonly', '');

  helperTextarea.style.position = 'fixed';
  helperTextarea.style.opacity = '0';

  document.body.appendChild(helperTextarea);
  helperTextarea.select();

  let copied = false;

  try {
    copied = document.execCommand('copy');
  } catch (_) {
    copied = false;
  }

  document.body.removeChild(helperTextarea);

  return copied;
}

// =====================================================
// INITIALIZE RANDOM GROUP
// =====================================================

function initRandomGroup() {

  const namesInput = document.getElementById('rg-names');
  const modeSelect = document.getElementById('rg-mode');
  const sizeInput = document.getElementById('rg-size');

  const leaderToggleBtn =
    document.getElementById('rg-leader-toggle');

  const leaderOptionsEl =
    document.getElementById('rg-leader-options');

  const leaderCountSelect =
    document.getElementById('rg-leader-count');

  const generateBtn =
    document.getElementById('rg-generate-btn');

  const simulateBtn =
    document.getElementById('rg-simulate-btn');

  const dedupBtn =
    document.getElementById('rg-dedup-btn');

  const copyBtn =
    document.getElementById('rg-copy-btn');

  const excelBtn =
    document.getElementById('rg-export-excel-btn');

  // TOMBOL PRINT BARU
  const printBtn =
    document.getElementById('rg-print-btn');

  const clearBtn =
    document.getElementById('rg-clear-btn');

  const statusEl =
    document.getElementById('rg-status');

  const resultEl =
    document.getElementById('rg-result');

  if (!generateBtn || !namesInput || !sizeInput || !resultEl) {
    console.error('Random Group: Elemen utama tidak ditemukan.');
    return;
  }

  if (!namesInput.placeholder) {
    namesInput.placeholder = INPUT_PLACEHOLDER_NAMES.join('\n');
  }

  let isLeaderEnabled = false;
  let lastFormattedText = '';
  let lastGroups = [];

  let lastLeaderConfig = {
    enabled: false,
    count: 1
  };

  // ===================================================
  // SINKRONISASI TOMBOL OUTPUT
  // ===================================================

  function syncOutputActionButtons() {

    const hasResult = lastGroups.length > 0;

    if (copyBtn) {
      copyBtn.hidden = !hasResult;
    }

    if (excelBtn) {
      excelBtn.hidden = !hasResult;
    }

    // TOMBOL CETAK MENGIKUTI HASIL PENGACAKAN
    if (printBtn) {
      printBtn.hidden = !hasResult;
    }
  }

  function clearResultAndActions() {

    resultEl.innerHTML = '';

    lastFormattedText = '';
    lastGroups = [];

    syncOutputActionButtons();
  }

  // ===================================================
  // LEADER UI & LIQUID GLASS OPTION BUTTONS
  // ===================================================

  let syncLeaderCountLiquidGlass = () => {};

  function initLeaderCountLiquidGlass() {
    if (!leaderCountSelect || leaderCountSelect.dataset.lgEnhanced === 'true') {
      return;
    }
    leaderCountSelect.dataset.lgEnhanced = 'true';

    const wrap = document.createElement('div');
    wrap.className = 'rg-lg-choice-group';
    wrap.setAttribute('role', 'group');
    wrap.setAttribute('aria-label', 'Jumlah Ketua / Perwakilan per Tim');

    const buttons = Array.from(leaderCountSelect.options).map((opt) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'rg-lg-choice-btn';
      btn.dataset.value = opt.value;
      btn.textContent = opt.textContent.trim();

      btn.addEventListener('click', () => {
        leaderCountSelect.value = opt.value;
        leaderCountSelect.dispatchEvent(new Event('change', { bubbles: true }));
        syncLeaderCountLiquidGlass();
      });

      wrap.appendChild(btn);
      return btn;
    });

    syncLeaderCountLiquidGlass = () => {
      buttons.forEach((btn) => {
        const active = btn.dataset.value === leaderCountSelect.value;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      });
    };

    leaderCountSelect.classList.add('rg-lg-select-native');
    leaderCountSelect.insertAdjacentElement('afterend', wrap);
    leaderCountSelect.addEventListener('change', syncLeaderCountLiquidGlass);
    syncLeaderCountLiquidGlass();
  }

  function syncLeaderUI() {

    if (leaderToggleBtn) {
      leaderToggleBtn.textContent =
        isLeaderEnabled ? 'ON' : 'OFF';

      leaderToggleBtn.setAttribute(
        'aria-pressed',
        String(isLeaderEnabled)
      );
    }

    if (leaderOptionsEl) {
      leaderOptionsEl.hidden = !isLeaderEnabled;
    }
  }

  if (leaderToggleBtn) {
    leaderToggleBtn.addEventListener('click', () => {
      isLeaderEnabled = !isLeaderEnabled;
      syncLeaderUI();
    });
  }

  syncLeaderUI();
  initLeaderCountLiquidGlass();
  syncOutputActionButtons();

  // ===================================================
  // DUPLICATE STATE
  // ===================================================

  function setDedupState(hasDuplicate) {
    if (!dedupBtn) return;

    dedupBtn.disabled = !hasDuplicate;
  }

  // ===================================================
  // VALIDATION
  // ===================================================

  function validateAndSyncInput(showCleanNotice = true) {

    const inspection =
      sanitizeAndInspectInput(namesInput.value);

    if (inspection.hasRemovedChars) {
      namesInput.value = inspection.cleanedText;
    }

    const names = parseNamesInput(namesInput.value);
    const duplicates = findDuplicateNames(names);
    const notices = [];

    if (inspection.hasRemovedChars && showCleanNotice) {
      const charsList = inspection.removedChars
        .map(c => `"${c}"`)
        .join(', ');

      notices.push(
        `Karakter tidak jelas dihapus otomatis (${charsList})`
      );
    }

    if (duplicates.length > 0) {

      setDedupState(true);

      const dupDetail = duplicates
        .map(group => group.map(n => `"${n}"`).join(' & '))
        .join('; ');

      notices.push(`Status karakter duplikat: ${dupDetail}`);

      setStatusBar(statusEl, '✗', notices);

      return {
        isValid: false,
        names
      };
    }

    setDedupState(false);

    if (names.length > 0) {

      notices.push(`Input valid (${names.length} nama siap)`);

      setStatusBar(statusEl, '✓', notices);

    } else if (inspection.hasRemovedChars) {

      setStatusBar(statusEl, '✓', notices);

    } else {

      setStatusBar(statusEl, '', []);

    }

    return {
      isValid: true,
      names
    };
  }

  namesInput.addEventListener('input', () => {
    validateAndSyncInput(true);
  });

  // ===================================================
  // REMOVE DUPLICATES
  // ===================================================

  if (dedupBtn) {

    dedupBtn.addEventListener('click', () => {

      const currentNames =
        parseNamesInput(namesInput.value);

      const uniqueNames =
        removeDuplicateKeepOne(currentNames);

      namesInput.value = uniqueNames.join('\n');

      const { names } =
        validateAndSyncInput(false);

      setStatusBar(statusEl, '✓', [
        `Nama duplikat dihapus, tersisa 1 nama per orang (${names.length} nama siap)`
      ]);

    });

  }

  // ===================================================
  // GENERATE GROUPS
  // ===================================================

  generateBtn.addEventListener('click', () => {

    const { isValid, names } =
      validateAndSyncInput(true);

    const mode = modeSelect
      ? modeSelect.value
      : 'group-count';

    const size = Number(sizeInput.value);

    if (!isValid) {
      clearResultAndActions();
      return;
    }

    if (names.length < 2) {

      setStatusBar(statusEl, '✗', [
        'Masukkan minimal 2 nama terlebih dahulu.'
      ]);

      clearResultAndActions();
      return;
    }

    if (!Number.isFinite(size) || size < 1) {

      setStatusBar(statusEl, '✗', [
        'Jumlah kelompok/anggota harus minimal 1.'
      ]);

      clearResultAndActions();
      return;
    }

    const leaderConfig = {
      enabled: isLeaderEnabled,
      count: leaderCountSelect
        ? Number(leaderCountSelect.value)
        : 1
    };

    const groups =
      createRandomGroups(names, mode, size);

    renderRandomGroups(groups, resultEl, leaderConfig);

    lastGroups = groups;
    lastLeaderConfig = leaderConfig;

    lastFormattedText =
      formatGroupsForCopy(groups, leaderConfig);

    // TAMPILKAN SEMUA TOMBOL OUTPUT
    syncOutputActionButtons();

    const roleInfo = leaderConfig.enabled
      ? ` (Ketua${leaderConfig.count >= 2 ? ' & Wakil' : ''} aktif)`
      : '';

    setStatusBar(statusEl, '✓', [
      `Berhasil membagi ${names.length} nama menjadi ${groups.length} kelompok${roleInfo}.`
    ]);

  });

  // ===================================================
  // SIMULATION (5 KELOMPOK x 5 ANGGOTA + KETUA & WAKIL)
  // ===================================================

  if (simulateBtn) {

    simulateBtn.addEventListener('click', () => {

      namesInput.value = SIMULATION_SAMPLE_NAMES.join('\n');

      if (modeSelect) {
        modeSelect.value = 'group-count';
      }

      sizeInput.value = '5';

      isLeaderEnabled = true;
      if (leaderCountSelect) {
        leaderCountSelect.value = '2';
        syncLeaderCountLiquidGlass();
      }
      syncLeaderUI();

      generateBtn.click();

      setStatusBar(statusEl, '✓', [
        'Simulasi aktif: 25 nama dibagi ke 5 kelompok (5 anggota/kelompok, Ketua & Wakil aktif).'
      ]);

    });

  }

  // ===================================================
  // COPY RESULT
  // ===================================================

  if (copyBtn) {

    copyBtn.addEventListener('click', async () => {

      if (!lastFormattedText) return;

      const ok =
        await copyTextToClipboard(lastFormattedText);

      if (ok) {

        setStatusBar(statusEl, '✓', [
          'Hasil pengacakan berhasil disalin (siap ditempel ke WA / Word).'
        ]);

      } else {

        setStatusBar(statusEl, '✗', [
          'Gagal menyalin otomatis. Coba blok hasil secara manual.'
        ]);

      }

    });

  }

  // ===================================================
  // EXPORT EXCEL
  // ===================================================

  if (excelBtn) {

    excelBtn.addEventListener('click', async () => {

      if (lastGroups.length === 0) return;

      try {

        const result =
          await exportGroupsToExcel(
            lastGroups,
            lastLeaderConfig
          );

        if (result.ok) {

          setStatusBar(statusEl, '✓', [
            `File Excel (${result.fileName}) berhasil diunduh.`
          ]);

        } else {

          setStatusBar(statusEl, '✗', [
            result.message
          ]);

        }

      } catch (error) {

        console.error('Excel export error:', error);

        setStatusBar(statusEl, '✗', [
          'Terjadi kesalahan saat membuat file Excel.'
        ]);

      }

    });

  }

  // ===================================================
  // CLEAR
  // ===================================================

  if (clearBtn) {

    clearBtn.addEventListener('click', () => {

      namesInput.value = '';

      clearResultAndActions();

      setDedupState(false);

      setStatusBar(statusEl, '', []);

    });

  }

  console.log('Atlassio Random Group initialized.');

}

// =====================================================
// START
// =====================================================

document.addEventListener(
  'DOMContentLoaded',
  initRandomGroup
);