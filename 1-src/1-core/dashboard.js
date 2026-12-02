const DashboardState = {
  currentView: 'dashboard',
  views: ['dashboard', 'random-group', 'auto-pick', 'spin-wheel', 'converter'],
  themeKey: 'atlassio_theme',
  supportEmail: 'atlassiotech@gmail.com',
  // Kontrol khusus admin/owner (tidak ditampilkan sebagai kontrol ubah data ke user)
  dashboardMeta: {
    visitorStats: {
      isPublic: false,
      countText: '',
      labelText: 'Total Pengunjung',
      hiddenText: ''
    },
    popularFeature: {
      name: '',
      labelText: '',
      targetView: 'spin-wheel'
    },
    updateBar: {
      badge: 'Update',
      title: 'Dapatkan update terbaru seputar Atlassio!',
      desc: 'Penyelarasan tampilan dashboard, Light/Dark mode, dan persiapan UI fitur.',
      version: 'ATLASSIO TECHNOLOGY'
    }
  },
  converterPresets: {
    length: { title: 'Panjang', units: ['km', 'm', 'cm', 'mm'] },
    mass: { title: 'Berat & Massa', units: ['kg', 'g', 'mg', 'lb'] },
    temperature: { title: 'Suhu', units: ['C', 'F', 'K'] },
    area: { title: 'Luas Area', units: ['km2', 'ha', 'm2', 'cm2'] },
    volume: { title: 'Volume & Kapasitas', units: ['m3', 'L', 'mL'] },
    speed: { title: 'Kecepatan', units: ['km/h', 'm/s', 'mph'] },
    pressure: { title: 'Tekanan', units: ['bar', 'atm', 'kPa', 'psi'] },
    'energy-power': { title: 'Energi & Daya', units: ['kJ', 'kcal', 'W', 'kW'] },
    time: { title: 'Waktu', units: ['hari', 'jam', 'menit', 'detik'] },
    storage: { title: 'Penyimpanan Data', units: ['TB', 'GB', 'MB', 'KB'] },
    'net-speed': { title: 'Kecepatan Internet', units: ['Gbps', 'Mbps', 'Kbps', 'MB/s'] },
    'number-base': { title: 'Sistem Bilangan', units: ['Desimal', 'Biner', 'Heksadesimal', 'Oktal'] },
    color: { title: 'Kode Warna', units: ['HEX', 'RGB', 'HSL'] },
    'css-unit': { title: 'Tipografi & Layar CSS', units: ['px', 'rem', 'em', 'vw'] },
    'code-time': { title: 'Format Waktu Coding', units: ['ms', 's', 'epoch'] },
    'cooking-volume': { title: 'Takaran Masak (Volume)', units: ['cup', 'sdm', 'sdt', 'mL'] },
    timezone: { title: 'Zona Waktu', units: ['WIB (UTC+7)', 'WITA (UTC+8)', 'WIT (UTC+9)', 'UTC'] },
    fuel: { title: 'Konsumsi BBM', units: ['km/L', 'L/100km', 'mpg'] },
    'cooking-mass': { title: 'Takaran Masak (Vol ↔ Berat)', units: ['gram', 'sdm', 'cup', 'mL'] },
    angle: { title: 'Sudut', units: ['deg', 'rad', 'grad'] },
    frequency: { title: 'Frekuensi', units: ['GHz', 'MHz', 'kHz', 'Hz'] },
    'calendar-number': { title: 'Kalender & Angka', units: ['Romawi', 'Arab', 'Hari'] }
  }
};

function renderDashboardExtras() {
  const { updateBar } = DashboardState.dashboardMeta;

  const updateBadgeEl = document.getElementById('dash-update-badge');
  const updateTitleEl = document.getElementById('dash-update-title');
  const updateDescEl = document.getElementById('dash-update-desc');
  const updateVersionEl = document.getElementById('dash-update-version');
  if (updateBar) {
    if (updateBadgeEl) updateBadgeEl.textContent = updateBar.badge;
    if (updateTitleEl) updateTitleEl.textContent = updateBar.title;
    if (updateDescEl) updateDescEl.textContent = updateBar.desc;
    if (updateVersionEl) updateVersionEl.textContent = updateBar.version;
  }
}

function applyTheme(theme) {
  const normalized = theme === 'dark' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', normalized);

  const themeMeta = document.querySelector('meta[name="theme-color"]');
  if (themeMeta) {
    themeMeta.setAttribute('content', normalized === 'dark' ? '#060b19' : '#edf3ff');
  }

  const iconEl = document.getElementById('theme-icon');
  const labelEl = document.getElementById('theme-label');
  if (iconEl) {
    iconEl.textContent = normalized === 'dark' ? '☀️' : '🌙';
  }
  if (labelEl) {
    labelEl.textContent = normalized === 'dark' ? 'Light' : 'Dark';
  }

  try {
    localStorage.setItem(DashboardState.themeKey, normalized);
  } catch (err) {
    // Abaikan jika akses storage dibatasi browser
  }
}

function initThemeToggle() {
  let savedTheme = 'light';
  try {
    const stored = localStorage.getItem(DashboardState.themeKey);
    if (stored === 'dark' || stored === 'light') {
      savedTheme = stored;
    }
  } catch (err) {
    savedTheme = 'light';
  }
  applyTheme(savedTheme);

  const toggleBtn = document.getElementById('btn-theme-toggle');
  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme') || 'light';
      applyTheme(current === 'dark' ? 'light' : 'dark');
    });
  }
}

function openFeedbackMailto() {
  const activeFeature = DashboardState.currentView;
  const subjectText = `[Atlassio Web Tools] Lapor Bug / Saran (${activeFeature})`;
  const bodyText =
    `Halo Tim Atlassio Technology,\n\n` +
    `Jenis masukan (Bug / Saran): \n` +
    `Fitur terkait: ${activeFeature}\n` +
    `Detail:\n`;

  const gmailUrl =
    `https://mail.google.com/mail/?view=cm&fs=1` +
    `&to=${encodeURIComponent(DashboardState.supportEmail)}` +
    `&su=${encodeURIComponent(subjectText)}` +
    `&body=${encodeURIComponent(bodyText)}`;

  window.open(gmailUrl, '_blank', 'noopener,noreferrer');

  const topbar = document.getElementById('feature-topbar');
  if (topbar) {
    let notice = document.getElementById('feedback-inline-notice');
    if (!notice) {
      notice = document.createElement('span');
      notice.id = 'feedback-inline-notice';
      notice.style.marginLeft = '8px';
      notice.style.fontSize = '12px';
      topbar.appendChild(notice);
    }
    notice.textContent = `Kontak: ${DashboardState.supportEmail}`;
  }
}

function initFeedbackButton() {
  const feedbackBtn = document.getElementById('btn-feedback-open');
  if (feedbackBtn) {
    feedbackBtn.addEventListener('click', openFeedbackMailto);
  }
}

function openConverterChoicePanel(choiceKey, btnEl) {
  const choiceWrap = document.getElementById('conv-choice-wrap');
  const activePanel = document.getElementById('conv-active-panel');
  const titleEl = document.getElementById('conv-active-title');
  const fromInput = document.getElementById('conv-from-input');
  const toInput = document.getElementById('conv-to-input');
  const datalistEl = document.getElementById('conv-unit-datalist');
  const statusEl = document.getElementById('conv-status');

  document.querySelectorAll('#conv-choice-wrap [data-conv-choice]').forEach((el) => {
    el.classList.remove('is-active-choice');
  });
  if (btnEl) {
    btnEl.classList.add('is-active-choice');
  }

  const preset = DashboardState.converterPresets[choiceKey] || {
    title: (btnEl && btnEl.textContent && btnEl.textContent.trim()) || choiceKey,
    units: []
  };

  if (titleEl) {
    titleEl.textContent = preset.title;
  }

  if (datalistEl) {
    datalistEl.innerHTML = '';
    preset.units.forEach((u) => {
      const opt = document.createElement('option');
      opt.value = u;
      datalistEl.appendChild(opt);
    });
  }

  if (fromInput && preset.units[0]) {
    fromInput.value = preset.units[0];
  }
  if (toInput && preset.units[1]) {
    toInput.value = preset.units[1];
  }
  if (statusEl) {
    statusEl.textContent = `Kategori dipilih: ${preset.title}`;
  }

  if (choiceWrap) {
    choiceWrap.hidden = true;
  }
  if (activePanel) {
    activePanel.hidden = false;
  }
}

function closeConverterChoicePanel() {
  const choiceWrap = document.getElementById('conv-choice-wrap');
  const activePanel = document.getElementById('conv-active-panel');
  const statusEl = document.getElementById('conv-status');

  if (activePanel) {
    activePanel.hidden = true;
  }
  if (choiceWrap) {
    choiceWrap.hidden = false;
  }
  if (statusEl) {
    statusEl.textContent = '';
  }
}

function initConverterChoicesFallback() {
  const converterSection = document.getElementById('view-converter');
  if (!converterSection || converterSection.dataset.convFallbackBound === 'true') return;
  converterSection.dataset.convFallbackBound = 'true';

  converterSection.addEventListener(
    'click',
    (event) => {
      const choiceBtn = event.target.closest('[data-conv-choice]');
      if (choiceBtn && converterSection.contains(choiceBtn)) {
        const key = choiceBtn.getAttribute('data-conv-choice');
        openConverterChoicePanel(key, choiceBtn);
        return;
      }

      const backBtn = event.target.closest('#conv-back-choices-btn');
      if (backBtn && converterSection.contains(backBtn)) {
        closeConverterChoicePanel();
      }
    },
    true
  );
}

function switchView(targetView) {
  if (!DashboardState.views.includes(targetView)) return;

  DashboardState.currentView = targetView;

  DashboardState.views.forEach((viewId) => {
    const sectionEl = document.getElementById(`view-${viewId}`);
    if (sectionEl) {
      sectionEl.hidden = viewId !== targetView;
    }
  });

  const featureTopbar = document.getElementById('feature-topbar');
  if (featureTopbar) {
    featureTopbar.hidden = targetView === 'dashboard';
  }

  window.scrollTo({ top: 0, behavior: 'smooth' });
  onViewEntered(targetView);
}

function onViewEntered(viewId) {
  switch (viewId) {
    case 'spin-wheel':
      if (typeof window.syncSpinWheel === 'function') {
        window.syncSpinWheel();
      }
      break;
    case 'converter':
      closeConverterChoicePanel();
      break;
    default:
      break;
  }
}

function initDashboard() {
  renderDashboardExtras();
  initThemeToggle();
  initFeedbackButton();
  initConverterChoicesFallback();

  document.querySelectorAll('[data-nav-target]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-nav-target');
      switchView(target);
    });
  });

  switchView('dashboard');
}

document.addEventListener('DOMContentLoaded', initDashboard);