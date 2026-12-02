const SW_SLICE_COLORS = [
  '#2563EB', // Biru
  '#06B6D4', // Cyan / Toska
  '#84CC16', // Hijau Limau
  '#F43F5E', // Merah Koral
  '#8B5CF6', // Ungu
  '#F59E0B', // Amber / Kuning
  '#10B981', // Hijau Zamrud
  '#EC4899'  // Pink
];

function normalizeAngleRad(angle) {
  const twoPi = Math.PI * 2;
  return ((angle % twoPi) + twoPi) % twoPi;
}

function getWinningItemAtPointer(items, currentAngleRad) {
  if (!Array.isArray(items) || items.length === 0) return null;

  const sliceCount = items.length;
  const sliceAngle = (Math.PI * 2) / sliceCount;

  // Penunjuk ◀ berada di sisi kanan roda (posisi jam 3 = 0 radian pada koordinat canvas)
  const pointerAngle = normalizeAngleRad(0 - currentAngleRad);
  const winningIndex = Math.floor(pointerAngle / sliceAngle) % sliceCount;

  return {
    index: winningIndex,
    name: items[winningIndex]
  };
}

function getContrastingTextColor(hexColor) {
  const cleanHex = String(hexColor || '').replace('#', '');
  if (cleanHex.length !== 6) return '#FFFFFF';

  const r = parseInt(cleanHex.slice(0, 2), 16) / 255;
  const g = parseInt(cleanHex.slice(2, 4), 16) / 255;
  const b = parseInt(cleanHex.slice(4, 6), 16) / 255;

  const toLinear = (c) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  const luminance = 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);

  return luminance > 0.36 ? '#0F172A' : '#FFFFFF';
}

function drawSpinWheelCanvas(canvas, items, currentAngleRad, highlightedIndex = -1, highlightPulse = 1) {
  if (!canvas || typeof canvas.getContext !== 'function') return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const isCompactViewport = typeof window !== 'undefined' && window.innerWidth <= 420;
  const LOGICAL_SIZE = isCompactViewport ? 280 : 340;
  const dpr = Math.min((typeof window !== 'undefined' && window.devicePixelRatio) || 1, 2);
  const targetSize = Math.round(LOGICAL_SIZE * dpr);

  if (canvas.width !== targetSize || canvas.height !== targetSize) {
    canvas.width = targetSize;
    canvas.height = targetSize;
  }

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, LOGICAL_SIZE, LOGICAL_SIZE);

  const centerX = LOGICAL_SIZE / 2;
  const centerY = LOGICAL_SIZE / 2;
  const outerRingRadius = LOGICAL_SIZE / 2 - 10;
  const wheelRadius = outerRingRadius - 4;
  const centerHubRadius = isCompactViewport ? 28 : 32;

  ctx.beginPath();
  ctx.arc(centerX, centerY, outerRingRadius, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = '#CBD5E1';
  ctx.stroke();

  const list = Array.isArray(items) && items.length > 0 ? items : null;
  const sliceCount = list ? list.length : SW_SLICE_COLORS.length;
  const sliceAngle = (Math.PI * 2) / sliceCount;
  const clampedPulse = Math.max(0, Math.min(1, Number(highlightPulse) || 0));

  for (let i = 0; i < sliceCount; i += 1) {
    const startAngle = currentAngleRad + i * sliceAngle;
    const endAngle = startAngle + sliceAngle;
    const fillColor = SW_SLICE_COLORS[i % SW_SLICE_COLORS.length];
    const isHighlighted = list && i === highlightedIndex && clampedPulse > 0.01;

    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.arc(centerX, centerY, wheelRadius, startAngle, endAngle);
    ctx.closePath();

    ctx.fillStyle = fillColor;
    ctx.fill();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.lineWidth = 1.75;
    ctx.strokeStyle = '#FFFFFF';
    ctx.stroke();

    if (list) {
      const textColor = isHighlighted ? '#FEF08A' : getContrastingTextColor(fillColor);
      const arcSpanPx = sliceAngle * (wheelRadius * 0.65);
      const baseFontSize = Math.max(10, Math.min(14, Math.floor(arcSpanPx * 0.65), Math.floor(wheelRadius * 0.095)));
      const fontSize = isHighlighted ? Math.min(16, baseFontSize + 2) : baseFontSize;

      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.rotate(startAngle + sliceAngle / 2);
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = textColor;
      ctx.font = `${isHighlighted ? '800' : '700'} ${fontSize}px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`;

      const maxTextWidth = Math.max(24, wheelRadius - centerHubRadius - 20);
      const rawLabel = String(list[i]);
      let displayLabel = rawLabel;

      if (ctx.measureText(displayLabel).width > maxTextWidth) {
        while (displayLabel.length > 1 && ctx.measureText(`${displayLabel}…`).width > maxTextWidth) {
          displayLabel = displayLabel.slice(0, -1);
        }
        displayLabel = `${displayLabel}…`;
      }

      ctx.fillText(displayLabel, wheelRadius - 12, 0);
      ctx.restore();
    }
  }

  if (list && highlightedIndex >= 0 && highlightedIndex < sliceCount && clampedPulse > 0.01) {
    const startAngle = currentAngleRad + highlightedIndex * sliceAngle;
    const endAngle = startAngle + sliceAngle;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.arc(centerX, centerY, wheelRadius + 1 + clampedPulse * 2, startAngle, endAngle);
    ctx.closePath();

    ctx.fillStyle = `rgba(250, 204, 21, ${(clampedPulse * 0.22).toFixed(3)})`;
    ctx.fill();

    ctx.lineJoin = 'round';
    ctx.lineWidth = 2.5 + clampedPulse * 4;
    ctx.strokeStyle = `rgba(250, 204, 21, ${Math.max(0.35, clampedPulse).toFixed(3)})`;
    ctx.shadowColor = `rgba(250, 204, 21, ${(clampedPulse * 0.95).toFixed(3)})`;
    ctx.shadowBlur = clampedPulse * 14;
    ctx.stroke();
    ctx.restore();
  }

  ctx.beginPath();
  ctx.arc(centerX, centerY, centerHubRadius, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#E2E8F0';
  ctx.stroke();

  ctx.setTransform(1, 0, 0, 1, 0, 0);
}

function formatSpinWheelForCopy(history) {
  if (!Array.isArray(history) || history.length === 0) {
    return '';
  }

  const lines = ['Hasil Spin Wheel:', ''];
  history.forEach((entry) => {
    lines.push(`Putaran ke-${entry.roundNumber}: ${entry.winner}`);
  });
  lines.push('');
  lines.push('by Atlassio Web Tools');

  return lines.join('\n');
}

function renderSpinWheelHistory(history, containerEl) {
  if (!containerEl) return;
  containerEl.innerHTML = '';

  if (!Array.isArray(history) || history.length === 0) {
    return;
  }

  const list = document.createElement('ol');
  list.className = 'sw-history-list';

  history.forEach((entry) => {
    const li = document.createElement('li');
    li.className = 'sw-history-item';
    li.textContent = `Putaran ke-${entry.roundNumber}: ${entry.winner}`;
    list.appendChild(li);
  });

  containerEl.appendChild(list);
}

function initSpinWheel() {
  const sectionEl = document.getElementById('view-spin-wheel');
  const fullscreenBtn = document.getElementById('sw-fullscreen-btn');
  const exitFullscreenBtn = document.getElementById('sw-exit-fullscreen-btn');
  const namesInput = document.getElementById('sw-names');
  const removeToggleBtn = document.getElementById('sw-remove-toggle');
  const remainingEl = document.getElementById('sw-remaining');
  const spinBtn = document.getElementById('sw-spin-btn');
  const undoBtn = document.getElementById('sw-undo-btn');
  const restartBtn = document.getElementById('sw-restart-btn');
  const dedupBtn = document.getElementById('sw-dedup-btn');
  const copyBtn = document.getElementById('sw-copy-btn');
  const resetBtn = document.getElementById('sw-reset-btn');
  const statusEl = document.getElementById('sw-status');
  const dupWarningEl = document.getElementById('sw-dup-warning');
  const canvasEl = document.getElementById('sw-canvas');
  const winnerBoxEl = document.getElementById('sw-winner-box');
  const winnerNameEl = document.getElementById('sw-winner-name');
  const historyEl = document.getElementById('sw-history');

  if (!namesInput || !spinBtn || !canvasEl || !historyEl) {
    console.error('Spin Wheel: Elemen utama belum tersedia.');
    return;
  }

  let wheelItems = [];
  let spinHistory = [];
  let currentAngle = 0;
  let isSpinning = false;
  let pendingWinner = null;
  let removeWinnerAfterSpin = true;
  let hasStartedSession = false;
  let highlightedSliceIndex = -1;
  let highlightPulseValue = 0;
  let highlightRafId = null;
  let latestDuplicateSummary = '';
  let isWheelOnlyFullscreen = false;

  function isBrowserFullscreenActive() {
    const fsEl = document.fullscreenElement || document.webkitFullscreenElement || null;
    if (!fsEl || !sectionEl) return false;
    return fsEl === sectionEl || sectionEl.contains(fsEl) || fsEl === document.documentElement;
  }

  function syncFullscreenUI() {
    const active = Boolean(isWheelOnlyFullscreen || isBrowserFullscreenActive());

    if (!active && isWheelOnlyFullscreen) {
      isWheelOnlyFullscreen = false;
    }

    if (sectionEl) {
      sectionEl.classList.toggle('sw-wheel-only-mode', active);
    }

    if (document.body) {
      document.body.classList.toggle('sw-body-lock', active);
    }

    if (fullscreenBtn) {
      fullscreenBtn.setAttribute('aria-pressed', String(active));
      fullscreenBtn.setAttribute('title', active ? 'Keluar Layar Penuh' : 'Layar Penuh');
      fullscreenBtn.setAttribute('aria-label', active ? 'Keluar Layar Penuh' : 'Layar Penuh');
    }

    if (exitFullscreenBtn) {
      exitFullscreenBtn.hidden = !active;
    }

    drawSpinWheelCanvas(canvasEl, wheelItems, currentAngle, highlightedSliceIndex, highlightPulseValue);
  }

  async function enterWheelOnlyFullscreen() {
    isWheelOnlyFullscreen = true;
    syncFullscreenUI();

    try {
      const target = sectionEl || document.documentElement;
      if (target && typeof target.requestFullscreen === 'function' && !document.fullscreenElement) {
        await target.requestFullscreen();
      } else if (target && typeof target.webkitRequestFullscreen === 'function' && !document.webkitFullscreenElement) {
        target.webkitRequestFullscreen();
      }
    } catch (_) {
      // Tetap lanjutkan mode roda-saja berbasis CSS bila browser memblokir requestFullscreen
    }

    syncFullscreenUI();
  }

  async function exitWheelOnlyFullscreen() {
    isWheelOnlyFullscreen = false;
    syncFullscreenUI();

    try {
      const fsEl = document.fullscreenElement || document.webkitFullscreenElement || null;
      if (fsEl) {
        if (document.fullscreenElement && typeof document.exitFullscreen === 'function') {
          await document.exitFullscreen();
        } else if (document.webkitFullscreenElement && typeof document.webkitExitFullscreen === 'function') {
          document.webkitExitFullscreen();
        }
      }
    } catch (_) {
      // Abaikan jika sudah keluar
    }

    syncFullscreenUI();
  }

  if (fullscreenBtn) {
    fullscreenBtn.addEventListener('click', () => {
      if (isWheelOnlyFullscreen || isBrowserFullscreenActive()) {
        exitWheelOnlyFullscreen();
      } else {
        enterWheelOnlyFullscreen();
      }
    });
  }

  if (exitFullscreenBtn) {
    exitFullscreenBtn.addEventListener('click', () => {
      exitWheelOnlyFullscreen();
    });
  }

  document.addEventListener('fullscreenchange', syncFullscreenUI);
  document.addEventListener('webkitfullscreenchange', syncFullscreenUI);

  function stopContinuousPulse() {
    if (highlightRafId !== null) {
      cancelAnimationFrame(highlightRafId);
      highlightRafId = null;
    }
    highlightedSliceIndex = -1;
    highlightPulseValue = 0;
  }

  function startContinuousPulse(winnerIdx) {
    stopContinuousPulse();
    highlightedSliceIndex = winnerIdx;
    highlightPulseValue = 1;
    const pulsePeriodMs = 1100;
    const startPulseTime = performance.now();

    function pulseLoop(now) {
      if (!pendingWinner || highlightedSliceIndex !== winnerIdx) {
        highlightRafId = null;
        return;
      }

      const elapsed = now - startPulseTime;
      const phase = (elapsed % pulsePeriodMs) / pulsePeriodMs;
      highlightPulseValue = 0.35 + 0.65 * Math.abs(Math.cos(phase * Math.PI));

      drawSpinWheelCanvas(
        canvasEl,
        wheelItems,
        currentAngle,
        highlightedSliceIndex,
        highlightPulseValue
      );

      highlightRafId = requestAnimationFrame(pulseLoop);
    }

    drawSpinWheelCanvas(canvasEl, wheelItems, currentAngle, highlightedSliceIndex, 1);
    highlightRafId = requestAnimationFrame(pulseLoop);
  }

  function notifyStatus(symbol, messages) {
    if (typeof setStatusBar === 'function') {
      setStatusBar(statusEl, symbol, messages);
    } else if (statusEl) {
      statusEl.textContent = symbol ? `${symbol} ${messages.join(' | ')}` : messages.join(' | ');
    }
  }

  function focusAndPulseDuplicateAlert(dupSummaryText, showBlockedNotice = false) {
    if (!statusEl) return;

    if (dupSummaryText) {
      latestDuplicateSummary = dupSummaryText;
    }

    const mainText = latestDuplicateSummary
      ? `Nama duplikat terdeteksi: ${latestDuplicateSummary}`
      : 'Nama duplikat terdeteksi.';

    notifyStatus('✗', [mainText]);
    statusEl.classList.add('sw-dup-alert-box');

    if (dupWarningEl) {
      if (showBlockedNotice) {
        dupWarningEl.hidden = false;
        dupWarningEl.className = 'sw-dup-secondary-warn';
        dupWarningEl.textContent = '✗ Rapikan dulu nama duplikat sebelum memutar roda.';
      } else {
        dupWarningEl.hidden = true;
        dupWarningEl.className = '';
        dupWarningEl.textContent = '';
      }
    }

    if (typeof playSoftAlertChime === 'function') {
      playSoftAlertChime();
    }
  }

  function clearDuplicateAlert() {
    latestDuplicateSummary = '';
    if (statusEl) {
      statusEl.classList.remove('sw-dup-alert-box');
    }
    if (dupWarningEl) {
      dupWarningEl.hidden = true;
      dupWarningEl.className = '';
      dupWarningEl.textContent = '';
    }
  }

  function parseWheelNames(rawText, showCleanNotice = true) {
    if (typeof sanitizeAndInspectInput === 'function' && typeof parseNamesInput === 'function') {
      const inspection = sanitizeAndInspectInput(rawText);
      if (inspection.hasRemovedChars && namesInput.value !== inspection.cleanedText) {
        namesInput.value = inspection.cleanedText;
      }

      const parsed = parseNamesInput(namesInput.value);
      const duplicates = typeof findDuplicateNames === 'function' ? findDuplicateNames(parsed) : [];

      if (dedupBtn) {
        const hasDuplicates = duplicates.length > 0;
        dedupBtn.disabled = isSpinning || Boolean(pendingWinner) || !hasDuplicates;
        dedupBtn.hidden = !hasDuplicates;
      }

      if (showCleanNotice && inspection.hasRemovedChars) {
        clearDuplicateAlert();
        const removedText = inspection.removedChars.map((c) => `"${c}"`).join(', ');
        notifyStatus('✓', [`Karakter tidak jelas dihapus otomatis (${removedText})`]);
      }

      return { parsed, duplicates };
    }

    const fallbackParsed = String(rawText || '')
      .split(/[\n,]+/)
      .map((s) => s.trim())
      .filter(Boolean);

    return { parsed: fallbackParsed, duplicates: [] };
  }

  function syncRemoveToggleUI() {
    if (!removeToggleBtn) return;
    removeToggleBtn.textContent = removeWinnerAfterSpin ? 'ON' : 'OFF';
    removeToggleBtn.setAttribute('aria-pressed', String(removeWinnerAfterSpin));
  }

  function syncWinnerDisplay() {
    if (!winnerBoxEl || !winnerNameEl) return;
    if (spinHistory.length === 0) {
      winnerBoxEl.hidden = true;
      winnerNameEl.textContent = '-';
      return;
    }

    const latest = spinHistory[spinHistory.length - 1];
    winnerBoxEl.hidden = false;
    winnerNameEl.textContent = latest.winner;
  }

  function syncControls() {
    const isBusy = isSpinning;
    const isAwaitingClear = Boolean(pendingWinner) && !isSpinning;

    if (remainingEl) {
      remainingEl.textContent = `Peserta di roda: ${wheelItems.length}`;
    }

    if (namesInput) {
      namesInput.disabled = isBusy || isAwaitingClear;
    }

    if (removeToggleBtn) {
      removeToggleBtn.disabled = isBusy || isAwaitingClear;
    }

    if (isAwaitingClear) {
      spinBtn.textContent = pendingWinner.removedFromWheel ? 'HAPUS' : 'LANJUT';
      spinBtn.disabled = false;
    } else {
      spinBtn.textContent = 'START';
      spinBtn.disabled = isBusy || wheelItems.length === 0;
    }

    if (undoBtn) {
      undoBtn.disabled = isBusy || isAwaitingClear || spinHistory.length === 0;
    }

    if (restartBtn) {
      const canRestart = spinHistory.length > 0 || hasStartedSession || isAwaitingClear;
      restartBtn.disabled = isBusy || !canRestart;
    }

    if (copyBtn) {
      const hasHistory = spinHistory.length > 0;
      copyBtn.hidden = !hasHistory;
      copyBtn.disabled = isBusy || !hasHistory;
    }

    if (resetBtn) {
      resetBtn.disabled = isBusy;
    }

    drawSpinWheelCanvas(canvasEl, wheelItems, currentAngle, highlightedSliceIndex, highlightPulseValue);
    syncWinnerDisplay();
  }

  function refreshHistoryAndUI() {
    renderSpinWheelHistory(spinHistory, historyEl);
    syncControls();
  }

  function startNewWheelSpin() {
    if (isSpinning || pendingWinner) return;

    const { parsed, duplicates } = parseWheelNames(namesInput.value, false);
    if (spinHistory.length === 0 && parsed.length > 0) {
      wheelItems = parsed;
    }

    if (duplicates.length > 0) {
      const dupDetail = duplicates
        .map((group) => group.map((n) => `"${n}"`).join(' & '))
        .join('; ');
      focusAndPulseDuplicateAlert(`${dupDetail} (${parsed.length} nama)`, true);
      return;
    }

    clearDuplicateAlert();

    if (wheelItems.length === 0) {
      notifyStatus('✗', ['Masukkan minimal 1 nama sebelum memutar roda.']);
      syncControls();
      return;
    }

    isSpinning = true;
    hasStartedSession = true;
    stopContinuousPulse();
    syncControls();
    notifyStatus('✓', ['Roda sedang berputar...']);

    const startAngle = currentAngle;
    const extraSpins = 5 + Math.floor(Math.random() * 4);
    const randomOffset = Math.random() * Math.PI * 2;
    const targetAngle = startAngle + extraSpins * Math.PI * 2 + randomOffset;
    const durationMs = 3400;
    const startTime = performance.now();

    function animateStep(now) {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);

      currentAngle = startAngle + (targetAngle - startAngle) * eased;
      drawSpinWheelCanvas(canvasEl, wheelItems, currentAngle, -1, 0);

      if (progress < 1) {
        requestAnimationFrame(animateStep);
        return;
      }

      try {
        currentAngle = normalizeAngleRad(targetAngle);
        const winnerInfo = getWinningItemAtPointer(wheelItems, currentAngle);
        const winnerName = winnerInfo ? winnerInfo.name : wheelItems[0];
        const winnerIdx = winnerInfo ? winnerInfo.index : 0;

        const roundNumber = spinHistory.length + 1;
        const shouldRemove = removeWinnerAfterSpin;

        spinHistory.push({
          roundNumber,
          winner: winnerName,
          removedFromWheel: shouldRemove
        });

        pendingWinner = {
          name: winnerName,
          index: winnerIdx,
          roundNumber,
          removedFromWheel: shouldRemove
        };

        renderSpinWheelHistory(spinHistory, historyEl);
        startContinuousPulse(winnerIdx);

        notifyStatus('✓', [
          `Putaran ke-${roundNumber}: "${winnerName}" terpilih & masuk daftar. Klik ${shouldRemove ? 'HAPUS' : 'LANJUT'} sekali untuk memproses, lalu klik START lagi untuk putaran baru.`
        ]);
      } catch (err) {
        console.error('Spin Wheel akhir putaran error:', err);
        notifyStatus('✗', ['Terjadi kendala saat menampilkan hasil putaran. Coba klik START atau Mulai Ulang.']);
      } finally {
        isSpinning = false;
        syncControls();
      }
    }

    requestAnimationFrame(animateStep);
  }

  function consumePendingWinner() {
    if (!pendingWinner || isSpinning) return;

    const currentPending = pendingWinner;
    pendingWinner = null;
    stopContinuousPulse();

    const statusMsgs = [];

    if (currentPending.removedFromWheel) {
      wheelItems = wheelItems.filter((_, idx) => idx !== currentPending.index);
      namesInput.value = wheelItems.join('\n');
      statusMsgs.push(`Nama "${currentPending.name}" dihapus dari roda`);
    } else {
      statusMsgs.push(`Kedipan "${currentPending.name}" dihentikan`);
    }

    if (wheelItems.length === 0) {
      statusMsgs.push('semua nama di roda sudah terpilih');
    } else {
      statusMsgs.push('klik START untuk memulai putaran baru');
    }

    notifyStatus('✓', statusMsgs);
    refreshHistoryAndUI();
  }

  if (removeToggleBtn) {
    removeToggleBtn.addEventListener('click', () => {
      if (isSpinning || pendingWinner) return;
      removeWinnerAfterSpin = !removeWinnerAfterSpin;
      syncRemoveToggleUI();
    });
  }

  namesInput.addEventListener('input', () => {
    if (isSpinning || pendingWinner) return;
    const { parsed, duplicates } = parseWheelNames(namesInput.value, true);
    wheelItems = parsed;

    if (spinHistory.length === 0) {
      hasStartedSession = false;
    }

    if (duplicates.length > 0) {
      const dupDetail = duplicates
        .map((group) => group.map((n) => `"${n}"`).join(' & '))
        .join('; ');
      focusAndPulseDuplicateAlert(`${dupDetail} (${parsed.length} nama)`, false);
    } else {
      clearDuplicateAlert();
      if (parsed.length > 0) {
        notifyStatus('✓', [`${parsed.length} nama siap diputar di roda`]);
      } else {
        notifyStatus('', []);
      }
    }

    syncControls();
  });

  if (dedupBtn) {
    dedupBtn.addEventListener('click', () => {
      if (isSpinning || pendingWinner) return;
      const current = typeof parseNamesInput === 'function'
        ? parseNamesInput(namesInput.value)
        : namesInput.value.split(/[\n,]+/).map((s) => s.trim()).filter(Boolean);

      const unique = typeof removeDuplicateKeepOne === 'function'
        ? removeDuplicateKeepOne(current)
        : Array.from(new Set(current));

      namesInput.value = unique.join('\n');
      wheelItems = unique;
      dedupBtn.disabled = true;
      dedupBtn.hidden = true;
      clearDuplicateAlert();

      notifyStatus('✓', [`Duplikat dirapikan, tersisa ${unique.length} nama di roda.`]);
      syncControls();
    });
  }

  spinBtn.addEventListener('click', () => {
    if (isSpinning) return;

    if (pendingWinner) {
      consumePendingWinner();
      return;
    }

    startNewWheelSpin();
  });

  if (undoBtn) {
    undoBtn.addEventListener('click', () => {
      if (isSpinning || pendingWinner || spinHistory.length === 0) return;
      stopContinuousPulse();

      const lastEntry = spinHistory.pop();
      if (lastEntry.removedFromWheel) {
        wheelItems = [...wheelItems, lastEntry.winner];
        namesInput.value = wheelItems.join('\n');
      }

      if (spinHistory.length === 0) {
        hasStartedSession = false;
      }

      notifyStatus('✓', [
        `Putaran ke-${lastEntry.roundNumber} ("${lastEntry.winner}") dibatalkan.`
      ]);
      refreshHistoryAndUI();
    });
  }

  if (restartBtn) {
    restartBtn.addEventListener('click', () => {
      if (isSpinning) return;
      pendingWinner = null;
      stopContinuousPulse();
      clearDuplicateAlert();

      const removedWinners = spinHistory
        .filter((entry) => entry.removedFromWheel)
        .map((entry) => entry.winner);

      const restoredPool = [...wheelItems, ...removedWinners];
      wheelItems = restoredPool;
      spinHistory = [];
      hasStartedSession = false;

      namesInput.value = restoredPool.join('\n');
      refreshHistoryAndUI();
      notifyStatus('✓', [
        `Sesi Spin Wheel dimulai ulang (${restoredPool.length} nama siap diputar kembali).`
      ]);
    });
  }

  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      if (isSpinning || spinHistory.length === 0) return;

      const textToCopy = formatSpinWheelForCopy(spinHistory);
      if (!textToCopy) return;

      const ok = typeof copyTextToClipboard === 'function'
        ? await copyTextToClipboard(textToCopy)
        : false;

      if (ok) {
        notifyStatus('✓', [`Hasil (${spinHistory.length} putaran) berhasil disalin ke clipboard.`]);
      } else {
        notifyStatus('✗', ['Gagal menyalin otomatis. Silakan salin manual.']);
      }
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      if (isSpinning) return;
      pendingWinner = null;
      stopContinuousPulse();
      clearDuplicateAlert();

      namesInput.value = '';
      wheelItems = [];
      spinHistory = [];
      hasStartedSession = false;

      if (dedupBtn) {
        dedupBtn.disabled = true;
        dedupBtn.hidden = true;
      }

      refreshHistoryAndUI();
      notifyStatus('', []);
    });
  }

  const initial = parseWheelNames(namesInput.value, false);
  wheelItems = initial.parsed;
  syncRemoveToggleUI();
  refreshHistoryAndUI();
  syncFullscreenUI();
}

document.addEventListener('DOMContentLoaded', initSpinWheel);