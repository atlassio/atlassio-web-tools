// =====================================================
// ATLASSIO AUTO PICK — CORE LOGIC
// =====================================================

function pickBatchFromPool(pool, batchSize) {
  if (!Array.isArray(pool) || pool.length === 0) {
    return {
      picked: [],
      remaining: [],
      isPartialBatch: false,
      requestedCount: 0
    };
  }

  const safeRequested = Math.max(1, Math.floor(Number(batchSize) || 1));
  const actualCount = Math.min(safeRequested, pool.length);
  const shuffled = shuffleArray(pool);
  const picked = shuffled.slice(0, actualCount);

  const remaining = [];
  const consumedCounts = new Map();

  for (const name of picked) {
    const key = name.toLowerCase();
    consumedCounts.set(key, (consumedCounts.get(key) || 0) + 1);
  }

  const usedToRemove = new Map();
  for (const item of pool) {
    const key = item.toLowerCase();
    const targetRemove = consumedCounts.get(key) || 0;
    const alreadyRemoved = usedToRemove.get(key) || 0;

    if (alreadyRemoved < targetRemove) {
      usedToRemove.set(key, alreadyRemoved + 1);
    } else {
      remaining.push(item);
    }
  }

  return {
    picked,
    remaining,
    isPartialBatch: actualCount < safeRequested,
    requestedCount: safeRequested
  };
}

function formatAutoPickForCopy(history) {
  if (!Array.isArray(history) || history.length === 0) {
    return '';
  }

  const lines = ['Hasil Auto Pick:', ''];

  history.forEach((entry) => {
    lines.push(`Pengambilan ke-${entry.roundNumber} (${entry.names.length} nama):`);
    entry.names.forEach((name) => {
      lines.push(`- ${name}`);
    });
    lines.push('');
  });

  lines.push('by Atlassio Web Tools');
  return lines.join('\n');
}

function renderAutoPickHistory(history, containerEl) {
  if (!containerEl) return;

  containerEl.innerHTML = '';

  if (!Array.isArray(history) || history.length === 0) {
    return;
  }

  history.forEach((entry) => {
    const roundCard = document.createElement('div');
    roundCard.className = 'ap-round';
    roundCard.dataset.round = String(entry.roundNumber);

    const badge = document.createElement('div');
    badge.className = 'ap-round-label';
    badge.textContent = `Pengambilan ke-${entry.roundNumber}`;

    const list = document.createElement('ul');
    list.className = 'ap-round-names';

    entry.names.forEach((name) => {
      const li = document.createElement('li');
      li.textContent = name;
      list.appendChild(li);
    });

    roundCard.appendChild(badge);
    roundCard.appendChild(list);
    containerEl.appendChild(roundCard);
  });
}

async function exportAutoPickToExcel(history) {
  if (!Array.isArray(history) || history.length === 0) {
    return { ok: false, message: 'Belum ada hasil Auto Pick untuk diunduh.' };
  }

  if (!window.ExcelJS || typeof window.ExcelJS.Workbook !== 'function') {
    return {
      ok: false,
      message: 'Library ExcelJS belum termuat. Periksa koneksi atau tag skrip ExcelJS.'
    };
  }

  const workbook = new window.ExcelJS.Workbook();
  workbook.creator = 'Atlassio Web Tools';
  workbook.created = new Date();

  const sheet = workbook.addWorksheet('Hasil Auto Pick', {
    views: [{ showGridLines: true }]
  });

  sheet.columns = [
    { header: 'Pengambilan Ke-', key: 'roundLabel', width: 24 },
    { header: 'Jumlah Terambil', key: 'roundCount', width: 18 },
    { header: 'Nama Terpilih', key: 'pickedName', width: 36 }
  ];

  const thinBorder = {
    top: { style: 'thin', color: { argb: 'FFCBD5E1' } },
    bottom: { style: 'thin', color: { argb: 'FFCBD5E1' } },
    left: { style: 'thin', color: { argb: 'FFCBD5E1' } },
    right: { style: 'thin', color: { argb: 'FFCBD5E1' } }
  };

  const headerRow = sheet.getRow(1);
  headerRow.font = { name: 'Calibri', size: 11, bold: true, color: { argb: 'FFFFFFFF' } };
  headerRow.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF1E293B' }
  };
  headerRow.height = 28;

  headerRow.eachCell((cell) => {
    cell.border = thinBorder;
    cell.alignment = {
      vertical: 'middle',
      horizontal: 'center',
      wrapText: true,
      textRotation: 0
    };
  });

  let currentRowIndex = 2;

  history.forEach((entry, roundIdx) => {
    const names = Array.isArray(entry.names) && entry.names.length > 0 ? entry.names : ['-'];
    const roundLabel = `Pengambilan ke-${entry.roundNumber}`;
    const roundCount = entry.names ? entry.names.length : 0;
    const startRow = currentRowIndex;
    const rowFillColor = roundIdx % 2 === 0 ? 'FFFFFFFF' : 'FFF8FAFC';

    names.forEach((name) => {
      const row = sheet.getRow(currentRowIndex);
      row.getCell(1).value = roundLabel;
      row.getCell(2).value = roundCount;
      row.getCell(3).value = name;
      row.height = 24;

      for (let col = 1; col <= 3; col += 1) {
        const cell = row.getCell(col);
        cell.font = {
          name: 'Calibri',
          size: 11,
          bold: col === 1,
          color: { argb: 'FF0F172A' }
        };
        cell.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: rowFillColor }
        };
        cell.border = thinBorder;
        cell.alignment =
          col === 3
            ? {
                vertical: 'middle',
                horizontal: 'left',
                indent: 1,
                wrapText: true,
                textRotation: 0
              }
            : {
                vertical: 'middle',
                horizontal: 'center',
                wrapText: true,
                textRotation: 0
              };
      }

      currentRowIndex += 1;
    });

    const endRow = currentRowIndex - 1;
    if (endRow > startRow) {
      sheet.mergeCells(`A${startRow}:A${endRow}`);
      sheet.mergeCells(`B${startRow}:B${endRow}`);

      ['A', 'B'].forEach((colLetter) => {
        const mergedCell = sheet.getCell(`${colLetter}${startRow}`);
        mergedCell.alignment = {
          vertical: 'middle',
          horizontal: 'center',
          wrapText: true,
          textRotation: 0
        };
      });
    }
  });

  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  const fileName = `hasil-auto-pick-${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}.xlsx`;

  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);

  return { ok: true, fileName };
}

function initAutoPick() {
  const namesInput = document.getElementById('ap-names');
  const countInput = document.getElementById('ap-count');
  const pickBtn = document.getElementById('ap-pick-btn');
  const undoBtn = document.getElementById('ap-undo-btn');
  const restartBtn = document.getElementById('ap-restart-btn');
  const resetBtn = document.getElementById('ap-reset-btn');
  const dedupBtn = document.getElementById('ap-dedup-btn');
  const copyBtn = document.getElementById('ap-copy-btn');
  const exportExcelBtn = document.getElementById('ap-export-excel-btn');
  const printBtn = document.getElementById('ap-print-btn');
  const remainingEl = document.getElementById('ap-remaining');
  const statusEl = document.getElementById('ap-status');
  const historyEl = document.getElementById('ap-history');

  if (!namesInput || !countInput || !pickBtn || !historyEl) {
    console.error('Auto Pick: Elemen utama belum tersedia.');
    return;
  }

  let availableNames = [];
  let pickHistory = [];
  let hasStartedSession = false;

  function notifyStatus(symbol, messages) {
    if (typeof setStatusBar === 'function') {
      setStatusBar(statusEl, symbol, messages);
    } else if (statusEl) {
      statusEl.textContent = symbol ? `${symbol} ${messages.join(' | ')}` : messages.join(' | ');
    }
  }

  function getInitialPoolFromInput(showCleanNotice = true) {
    const raw = namesInput.value;

    if (typeof sanitizeAndInspectInput === 'function' && typeof parseNamesInput === 'function') {
      const inspection = sanitizeAndInspectInput(raw);
      if (inspection.hasRemovedChars && namesInput.value !== inspection.cleanedText) {
        namesInput.value = inspection.cleanedText;
      }

      const parsed = parseNamesInput(namesInput.value);
      const duplicates = typeof findDuplicateNames === 'function' ? findDuplicateNames(parsed) : [];

      if (dedupBtn) {
        dedupBtn.disabled = duplicates.length === 0;
      }

      if (showCleanNotice && inspection.hasRemovedChars) {
        const removedText = inspection.removedChars.map((c) => `"${c}"`).join(', ');
        notifyStatus('✓', [`Karakter tidak jelas dihapus otomatis (${removedText})`]);
      }

      return { parsed, duplicates };
    }

    const fallbackParsed = raw
      .split(/[\n,]+/)
      .map((s) => s.trim())
      .filter(Boolean);

    return { parsed: fallbackParsed, duplicates: [] };
  }

  function syncControlsAndCounters() {
    if (remainingEl) {
      remainingEl.textContent = `Sisa peserta: ${availableNames.length}`;
    }

    pickBtn.disabled = availableNames.length === 0;

    if (undoBtn) {
      undoBtn.disabled = pickHistory.length === 0;
    }

    if (restartBtn) {
      const canRestart = pickHistory.length > 0 || hasStartedSession;
      restartBtn.disabled = !canRestart;
      restartBtn.textContent = 'Mulai Ulang';
    }

    if (copyBtn) {
      const hasHistory = pickHistory.length > 0;
      copyBtn.hidden = !hasHistory;
      copyBtn.disabled = !hasHistory;
    }

    if (exportExcelBtn) {
      const hasHistory = pickHistory.length > 0;
      exportExcelBtn.hidden = !hasHistory;
      exportExcelBtn.disabled = !hasHistory;
    }

    if (printBtn) {
      const hasHistory = pickHistory.length > 0;
      printBtn.hidden = !hasHistory;
      printBtn.disabled = !hasHistory;
}
  }

  function refreshHistoryView() {
    renderAutoPickHistory(pickHistory, historyEl);
    syncControlsAndCounters();
  }

  namesInput.addEventListener('input', () => {
    const { parsed, duplicates } = getInitialPoolFromInput(true);
    availableNames = parsed;

    if (pickHistory.length === 0) {
      hasStartedSession = false;
    }

    if (duplicates.length > 0) {
      const dupDetail = duplicates
        .map((group) => group.map((n) => `"${n}"`).join(' & '))
        .join('; ');
      notifyStatus('✗', [`Nama duplikat terdeteksi: ${dupDetail} (${parsed.length} nama)`]);
    } else if (parsed.length > 0) {
      notifyStatus('✓', [`${parsed.length} nama siap diambil`]);
    } else {
      notifyStatus('', []);
    }

    syncControlsAndCounters();
  });

  if (dedupBtn) {
    dedupBtn.addEventListener('click', () => {
      const current = typeof parseNamesInput === 'function'
        ? parseNamesInput(namesInput.value)
        : namesInput.value.split(/[\n,]+/).map((s) => s.trim()).filter(Boolean);

      const unique = typeof removeDuplicateKeepOne === 'function'
        ? removeDuplicateKeepOne(current)
        : Array.from(new Set(current));

      namesInput.value = unique.join('\n');
      availableNames = unique;
      dedupBtn.disabled = true;

      notifyStatus('✓', [`Duplikat dirapikan, tersisa ${unique.length} nama siap diambil.`]);
      syncControlsAndCounters();
    });
  }

  pickBtn.addEventListener('click', () => {
    const { parsed, duplicates } = getInitialPoolFromInput(false);

    if (pickHistory.length === 0 && parsed.length > 0) {
      availableNames = parsed;
    }

    if (duplicates.length > 0) {
      notifyStatus('✗', ['Rapikan dulu nama duplikat sebelum memulai pengambilan.']);
      return;
    }

    if (availableNames.length === 0) {
      notifyStatus('✗', ['Tidak ada sisa nama untuk diambil.']);
      syncControlsAndCounters();
      return;
    }

    const rawCount = Number(countInput.value);
    if (!Number.isFinite(rawCount) || rawCount < 1) {
      notifyStatus('✗', ['Jumlah nama per pengambilan minimal 1.']);
      return;
    }

    const { picked, remaining, isPartialBatch, requestedCount } = pickBatchFromPool(
      availableNames,
      rawCount
    );

    availableNames = remaining;
    namesInput.value = remaining.join('\n');

    const roundNumber = pickHistory.length + 1;
    pickHistory.push({
      roundNumber,
      names: picked
    });
    hasStartedSession = true;

    const infoMessages = [
      `Pengambilan ke-${roundNumber}: terpilih ${picked.length} nama (${picked.join(', ')})`
    ];

    if (isPartialBatch) {
      infoMessages.push(
        `Diminta ${requestedCount}, tetapi sisa hanya ${picked.length} sehingga seluruh sisa diambil`
      );
    }

    if (availableNames.length === 0) {
      infoMessages.push('Semua nama sudah terambil');
    }

    notifyStatus('✓', infoMessages);
    refreshHistoryView();
  });

  if (undoBtn) {
    undoBtn.addEventListener('click', () => {
      if (pickHistory.length === 0) return;

      const lastRound = pickHistory.pop();
      availableNames = [...availableNames, ...lastRound.names];
      namesInput.value = availableNames.join('\n');

      if (pickHistory.length === 0) {
        hasStartedSession = false;
      }

      notifyStatus('✓', [
        `Pengambilan ke-${lastRound.roundNumber} dibatalkan; ${lastRound.names.length} nama dikembalikan ke daftar input.`
      ]);
      refreshHistoryView();
    });
  }

  if (restartBtn) {
    restartBtn.addEventListener('click', () => {
      const pickedNames = pickHistory.flatMap((entry) => entry.names);
      const restoredPool = [...availableNames, ...pickedNames];

      availableNames = restoredPool;
      pickHistory = [];
      hasStartedSession = false;

      namesInput.value = restoredPool.join('\n');
      refreshHistoryView();

      const { duplicates } = getInitialPoolFromInput(false);
      if (duplicates.length > 0) {
        notifyStatus('✓', [
          `Sesi dimulai ulang (${restoredPool.length} nama dikembalikan). Catatan: masih ada nama duplikat.`
        ]);
      } else {
        notifyStatus('✓', [
          `Sesi dimulai ulang (${restoredPool.length} nama siap diambil kembali).`
        ]);
      }
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      namesInput.value = '';
      availableNames = [];
      pickHistory = [];
      hasStartedSession = false;

      if (dedupBtn) {
        dedupBtn.disabled = true;
      }

      refreshHistoryView();
      notifyStatus('', []);
    });
  }

  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      if (pickHistory.length === 0) return;

      const textToCopy = formatAutoPickForCopy(pickHistory);
      if (!textToCopy) return;

      const ok = typeof copyTextToClipboard === 'function'
        ? await copyTextToClipboard(textToCopy)
        : false;

      if (ok) {
        const roundRange =
          pickHistory.length === 1
            ? 'Pengambilan ke-1'
            : `Pengambilan ke-1 s/d ke-${pickHistory.length}`;
        notifyStatus('✓', [`Hasil (${roundRange}) berhasil disalin ke clipboard.`]);
      } else {
        notifyStatus('✗', ['Gagal menyalin otomatis. Silakan salin manual.']);
      }
    });
  }

  if (exportExcelBtn) {
    exportExcelBtn.addEventListener('click', async () => {
      if (pickHistory.length === 0) return;

      const result = await exportAutoPickToExcel(pickHistory);
      if (result.ok) {
        notifyStatus('✓', [`File Excel (${result.fileName}) berhasil diunduh.`]);
      } else {
        notifyStatus('✗', [result.message]);
      }
    });
  }

  const initial = getInitialPoolFromInput(false);
  availableNames = initial.parsed;
  refreshHistoryView();
}

document.addEventListener('DOMContentLoaded', initAutoPick);