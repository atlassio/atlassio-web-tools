
/* =====================================================
   ATLASSIO UNIVERSAL PRINT SYSTEM
   Version: 2.0
   Module: Random Group
   Design: Universal Professional
   ===================================================== */

const AtlassioPrint = (() => {

  const CONFIG = {
    resultId: "rg-result",
    buttonId: "rg-print-btn",
    brandName: "ATLASSIO TECHNOLOGY",
    toolName: "ATLASSIO WEB TOOLS"
  };

  let modal = null;

  let settings = {
    paper: "A4",
    orientation: "portrait",
    showDate: true,
    showPageNumber: true,
    showBrand: true,
    showSignature: false,
    title: "Hasil Pembagian Kelompok",
    signatureLeft: "Mengetahui",
    signatureRight: "Ketua Kelompok"
  };

  // ===================================================
  // 1. UTILITIES
  // ===================================================

  function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[char]);
  }

  function getTodayDate() {
    return new Date().toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric"
    });
  }

  // ===================================================
  // 2. READ RANDOM GROUP DATA
  // ===================================================

  function getGroupData() {

    const result = document.getElementById(CONFIG.resultId);

    if (!result || !result.innerHTML.trim()) {
      return null;
    }

    const groupElements = Array.from(result.children);

    const groups = [];

    groupElements.forEach((element, index) => {

      const heading = element.querySelector("h3");
      const list = element.querySelector("ul");

      if (!heading || !list) return;

      const members = Array.from(list.querySelectorAll("li"))
        .map(item => {

          const text = item.textContent.trim();

          const separator = text.lastIndexOf("—");

          let name = text;
          let role = "Anggota";

          if (separator !== -1) {
            name = text.slice(0, separator).trim();
            role = text.slice(separator + 1).trim() || "Anggota";
          }

          return {
            name,
            role
          };

        })
        .filter(member => member.name);

      if (members.length > 0) {
        groups.push({
          number: groups.length + 1,
          members
        });
      }

    });

    if (groups.length === 0) {
      return null;
    }

    const totalParticipants = groups.reduce(
      (total, group) => total + group.members.length,
      0
    );

    const memberCounts = groups.map(group => group.members.length);

    const allGroupsEqual = memberCounts.every(
      count => count === memberCounts[0]
    );

    const averageMembers =
      totalParticipants / groups.length;

    return {
      groups,
      totalParticipants,
      totalGroups: groups.length,
      allGroupsEqual,
      membersPerGroup: allGroupsEqual
        ? String(memberCounts[0])
        : averageMembers.toFixed(1).replace(".", ",")
    };
  }

  // ===================================================
  // 3. BUILD GROUP TABLES
  // ===================================================

  function buildGroupTables(data) {

    return data.groups.map(group => {

      const rows = group.members.map((member, index) => `
        <tr>
          <td class="number-cell">${index + 1}</td>
          <td class="name-cell">${escapeHTML(member.name)}</td>
          <td class="role-cell">${escapeHTML(member.role)}</td>
        </tr>
      `).join("");

      return `
        <section class="group-section">

          <div class="group-heading">
            <h2>Kelompok ${group.number}</h2>
            <span>${group.members.length} anggota</span>
          </div>

          <table>
            <thead>
              <tr>
                <th class="number-cell">No.</th>
                <th>Nama</th>
                <th class="role-cell">Jabatan</th>
              </tr>
            </thead>

            <tbody>
              ${rows}
            </tbody>
          </table>

        </section>
      `;

    }).join("");
  }

  // ===================================================
  // 4. GENERATE DOCUMENT
  // ===================================================

  function generateDocument() {

    const data = getGroupData();

    if (!data) {
      alert("Belum ada hasil pembagian kelompok untuk dicetak.");
      return null;
    }

    const title = escapeHTML(settings.title);
    const date = getTodayDate();

    const brandHTML = settings.showBrand
      ? `
        <header class="document-brand">
          <div class="brand-mark">AT</div>

          <div class="brand-information">
            <strong>${CONFIG.brandName}</strong>
            <span>${CONFIG.toolName}</span>
          </div>
        </header>
      `
      : "";

    const dateHTML = settings.showDate
      ? `
        <div class="document-date">
          Tanggal cetak: ${date}
        </div>
      `
      : "";

    const pageNumberCSS = settings.showPageNumber
      ? `
        @bottom-right {
          content: "Halaman " counter(page) " dari " counter(pages);
          font-family: Arial, sans-serif;
          font-size: 9px;
          color: #64748b;
        }
      `
      : "";

    const signatureHTML = settings.showSignature
      ? `
        <section class="signature-area">

          <div class="signature-block">
            <p>${escapeHTML(settings.signatureLeft)}</p>
            <div class="signature-space"></div>
            <div class="signature-line"></div>
          </div>

          <div class="signature-block">
            <p>${escapeHTML(settings.signatureRight)}</p>
            <div class="signature-space"></div>
            <div class="signature-line"></div>
          </div>

        </section>
      `
      : "";

    const footerHTML = settings.showBrand
      ? `
        <footer>
          Generated by ${CONFIG.toolName}
        </footer>
      `
      : "";

    const groupTables = buildGroupTables(data);

    const memberLabel = data.allGroupsEqual
      ? "Anggota/kelompok"
      : "Rata-rata anggota/kelompok";

    return `
<!DOCTYPE html>
<html lang="id">

<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">

  <title>${title}</title>

  <style>

    @page {
      size: ${settings.paper} ${settings.orientation};
      margin: 16mm 15mm 20mm;

      ${pageNumberCSS}
    }

    * {
      box-sizing: border-box;
    }

    body {
      margin: 0;
      background: #f1f5f9;
      color: #1e293b;
      font-family: Arial, Helvetica, sans-serif;
      font-size: 12px;
      line-height: 1.5;
    }

    /* PREVIEW TOOLBAR */

    .preview-toolbar {
      position: sticky;
      top: 0;
      z-index: 100;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      flex-wrap: wrap;
      padding: 13px 20px;
      background: #ffffff;
      border-bottom: 1px solid #e2e8f0;
      box-shadow: 0 2px 8px rgba(15, 23, 42, .06);
    }

    .toolbar-title {
      font-size: 13px;
      font-weight: bold;
      color: #334155;
    }

    .toolbar-actions {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
    }

    .toolbar-actions button {
      border: 1px solid #cbd5e1;
      border-radius: 7px;
      padding: 9px 14px;
      background: #ffffff;
      color: #334155;
      font-size: 12px;
      font-weight: bold;
      cursor: pointer;
    }

    .toolbar-actions .primary-button {
      background: #1e293b;
      color: #ffffff;
      border-color: #1e293b;
    }

    .toolbar-actions button:active {
      opacity: .75;
    }

    .preview-hint {
      width: 100%;
      color: #64748b;
      font-size: 11px;
    }

    /* DOCUMENT */

    .document {
      width: 100%;
      max-width: 850px;
      min-height: 1000px;
      margin: 24px auto;
      padding: 48px 54px;
      background: #ffffff;
      box-shadow: 0 3px 20px rgba(15, 23, 42, .09);
    }

    /* BRAND HEADER */

    .document-brand {
      display: flex;
      align-items: center;
      gap: 12px;
      padding-bottom: 17px;
      margin-bottom: 28px;
      border-bottom: 2px solid #1e293b;
    }

    .brand-mark {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 39px;
      height: 39px;
      flex-shrink: 0;
      border: 2px solid #1e293b;
      border-radius: 7px;
      color: #1e293b;
      font-size: 15px;
      font-weight: bold;
      letter-spacing: -1px;
    }

    .brand-information strong {
      display: block;
      font-size: 13px;
      letter-spacing: 1px;
    }

    .brand-information span {
      display: block;
      margin-top: 2px;
      color: #64748b;
      font-size: 10px;
      letter-spacing: .5px;
    }

    /* TITLE */

    .document-label {
      margin-bottom: 8px;
      color: #64748b;
      font-size: 10px;
      font-weight: bold;
      letter-spacing: 2px;
      text-align: center;
    }

    .document-title {
      margin: 0;
      color: #0f172a;
      font-size: 23px;
      line-height: 1.3;
      text-align: center;
      overflow-wrap: anywhere;
    }

    .document-subtitle {
      margin: 8px 0 0;
      color: #64748b;
      font-size: 11px;
      text-align: center;
    }

    .document-date {
      margin-top: 13px;
      color: #64748b;
      font-size: 10px;
      text-align: center;
    }

    /* SUMMARY */

    .summary-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 10px;
      margin: 28px 0 30px;
    }

    .summary-card {
      padding: 13px 10px;
      border: 1px solid #e2e8f0;
      border-top: 3px solid #334155;
      border-radius: 5px;
      text-align: center;
    }

    .summary-value {
      display: block;
      color: #0f172a;
      font-size: 22px;
      font-weight: bold;
      line-height: 1.3;
    }

    .summary-label {
      display: block;
      margin-top: 5px;
      color: #64748b;
      font-size: 10px;
    }

    /* GROUP TABLES */

    .group-section {
      margin-bottom: 25px;
      break-inside: avoid;
      page-break-inside: avoid;
    }

    .group-heading {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 10px;
      margin-bottom: 9px;
      padding-bottom: 7px;
      border-bottom: 1px solid #cbd5e1;
      break-after: avoid;
      page-break-after: avoid;
    }

    .group-heading h2 {
      margin: 0;
      color: #1e293b;
      font-size: 14px;
    }

    .group-heading span {
      color: #64748b;
      font-size: 10px;
      white-space: nowrap;
    }

    table {
      width: 100%;
      border-collapse: collapse;
      table-layout: fixed;
    }

    th,
    td {
      padding: 8px 10px;
      border: 1px solid #cbd5e1;
      text-align: left;
      vertical-align: middle;
      overflow-wrap: anywhere;
    }

    th {
      background: #f1f5f9;
      color: #334155;
      font-size: 10px;
      font-weight: bold;
    }

    td {
      color: #334155;
      font-size: 11px;
    }

    tbody tr:nth-child(even) {
      background: #f8fafc;
    }

    .number-cell {
      width: 48px;
      text-align: center;
    }

    .role-cell {
      width: 115px;
      text-align: center;
    }

    /* SIGNATURE */

    .signature-area {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 35px;
      margin-top: 55px;
      break-inside: avoid;
      page-break-inside: avoid;
    }

    .signature-block {
      text-align: center;
      font-size: 11px;
    }

    .signature-block p {
      margin: 0;
    }

    .signature-space {
      height: 65px;
    }

    .signature-line {
      width: 85%;
      margin: 0 auto;
      border-bottom: 1px solid #64748b;
    }

    /* FOOTER */

    .document-footer {
      margin-top: 35px;
      padding-top: 10px;
      border-top: 1px solid #e2e8f0;
      color: #64748b;
      font-size: 9px;
      text-align: center;
    }

    /* MOBILE PREVIEW */

    @media screen and (max-width: 600px) {

      .preview-toolbar {
        padding: 12px;
      }

      .toolbar-actions {
        width: 100%;
      }

      .toolbar-actions button {
        flex: 1;
        padding: 10px 7px;
      }

      .document {
        width: calc(100% - 20px);
        min-height: auto;
        margin: 12px auto;
        padding: 25px 18px;
      }

      .document-title {
        font-size: 19px;
      }

      .summary-grid {
        gap: 6px;
      }

      .summary-card {
        padding: 10px 5px;
      }

      .summary-value {
        font-size: 19px;
      }

      .summary-label {
        font-size: 9px;
      }

      th,
      td {
        padding: 7px 5px;
        font-size: 10px;
      }

      .number-cell {
        width: 34px;
      }

      .role-cell {
        width: 85px;
      }

    }

    /* PRINT */

    @media print {

      body {
        background: #ffffff;
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }

      .preview-toolbar {
        display: none !important;
      }

      .document {
        width: 100%;
        max-width: none;
        min-height: 0;
        margin: 0;
        padding: 0;
        box-shadow: none;
      }

      .group-section {
        break-inside: avoid;
        page-break-inside: avoid;
      }

      .group-heading {
        break-after: avoid;
        page-break-after: avoid;
      }

      .signature-area {
        break-inside: avoid;
        page-break-inside: avoid;
      }

      thead {
        display: table-header-group;
      }

      tr {
        break-inside: avoid;
        page-break-inside: avoid;
      }

    }

  </style>
</head>

<body>

  <div class="preview-toolbar">

    <div class="toolbar-title">
      Pratinjau Dokumen
    </div>

    <div class="toolbar-actions">

      <button type="button" id="ap-close-preview">
        Kembali
      </button>

      <button type="button" id="ap-save-pdf">
        Simpan PDF
      </button>

      <button
        type="button"
        class="primary-button"
        id="ap-print"
      >
        Cetak
      </button>

    </div>

    <div class="preview-hint">
      Untuk menyimpan PDF, pilih "Simpan sebagai PDF" pada pilihan tujuan di dialog cetak browser.
    </div>

  </div>

  <main class="document">

    ${brandHTML}

    <section class="document-heading">

      <div class="document-label">
        DOKUMEN
      </div>

      <h1 class="document-title">
        ${title}
      </h1>

      <p class="document-subtitle">
        Dokumen hasil pengacakan anggota
      </p>

      ${dateHTML}

    </section>

    <section class="summary-grid">

      <div class="summary-card">
        <span class="summary-value">
          ${data.totalParticipants}
        </span>
        <span class="summary-label">
          Total peserta
        </span>
      </div>

      <div class="summary-card">
        <span class="summary-value">
          ${data.totalGroups}
        </span>
        <span class="summary-label">
          Kelompok
        </span>
      </div>

      <div class="summary-card">
        <span class="summary-value">
          ${data.membersPerGroup}
        </span>
        <span class="summary-label">
          ${memberLabel}
        </span>
      </div>

    </section>

    <section class="group-list">
      ${groupTables}
    </section>

    ${signatureHTML}

    ${footerHTML ? `
      <div class="document-footer">
        ${footerHTML}
      </div>
    ` : ""}

  </main>

  <script>

    document.getElementById("ap-print").addEventListener(
      "click",
      function() {
        window.print();
      }
    );

    document.getElementById("ap-save-pdf").addEventListener(
      "click",
      function() {
        window.print();
      }
    );

    document.getElementById("ap-close-preview").addEventListener(
      "click",
      function() {
        window.close();
      }
    );

  <\/script>

</body>
</html>
    `;
  }

  // ===================================================
  // 5. CREATE SETTINGS MODAL
  // ===================================================

  function createModal() {

    if (modal) return;

    modal = document.createElement("div");
    modal.id = "atlassio-print-modal";

    modal.innerHTML = `
      <div class="print-overlay"></div>

      <div class="print-panel">

        <div class="print-header">
          <div>
            <h2>Pengaturan Cetak</h2>
            <p>Atur tampilan dokumen sebelum mencetak.</p>
          </div>

          <button type="button" id="ap-close" aria-label="Tutup">
            ✕
          </button>
        </div>

        <div class="print-body">

          <label for="ap-title">Nama Dokumen</label>

          <input
            type="text"
            id="ap-title"
            maxlength="120"
            value="${escapeHTML(settings.title)}"
            placeholder="Masukkan judul dokumen"
          >

          <label for="ap-paper">Ukuran Kertas</label>

          <select id="ap-paper">
            <option value="A4">A4</option>
            <option value="A5">A5</option>
            <option value="Letter">Letter</option>
            <option value="Legal">Legal</option>
          </select>

          <label for="ap-orientation">Orientasi Kertas</label>

          <select id="ap-orientation">
            <option value="portrait">Portrait</option>
            <option value="landscape">Landscape</option>
          </select>

          <div class="print-options">

            <label>
              <input type="checkbox" id="ap-date">
              Sertakan tanggal cetak
            </label>

            <label>
              <input type="checkbox" id="ap-page">
              Sertakan nomor halaman
            </label>

            <label>
              <input type="checkbox" id="ap-brand">
              Sertakan identitas Atlassio
            </label>

            <label>
              <input type="checkbox" id="ap-signature">
              Sertakan tempat tanda tangan
            </label>

          </div>

          <div id="ap-signature-options" class="signature-options">

            <label for="ap-signature-left">
              Label tanda tangan kiri
            </label>

            <input
              type="text"
              id="ap-signature-left"
              maxlength="60"
              placeholder="Contoh: Mengetahui"
            >

            <label for="ap-signature-right">
              Label tanda tangan kanan
            </label>

            <input
              type="text"
              id="ap-signature-right"
              maxlength="60"
              placeholder="Contoh: Ketua Kelompok"
            >

          </div>

        </div>

        <div class="print-actions">

          <button type="button" id="ap-cancel">
            Batal
          </button>

          <button type="button" id="ap-preview">
            Pratinjau Dokumen
          </button>

        </div>

      </div>

      <style>

        #atlassio-print-modal {
          position: fixed;
          inset: 0;
          z-index: 99999;
          font-family: Arial, Helvetica, sans-serif;
          color: #1e293b;
        }

        #atlassio-print-modal * {
          box-sizing: border-box;
        }

        .print-overlay {
          position: absolute;
          inset: 0;
          background: rgba(15, 23, 42, .55);
        }

        .print-panel {
          position: relative;
          width: min(460px, calc(100% - 28px));
          max-height: 92vh;
          overflow-y: auto;
          margin: 4vh auto;
          padding: 20px;
          border-radius: 12px;
          background: #ffffff;
          box-shadow: 0 12px 45px rgba(0, 0, 0, .2);
        }

        .print-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 12px;
          padding-bottom: 14px;
          border-bottom: 1px solid #e2e8f0;
        }

        .print-header h2 {
          margin: 0;
          font-size: 19px;
        }

        .print-header p {
          margin: 5px 0 0;
          color: #64748b;
          font-size: 12px;
        }

        .print-header button {
          border: 0;
          background: transparent;
          color: #64748b;
          font-size: 20px;
          cursor: pointer;
        }

        .print-body {
          display: flex;
          flex-direction: column;
          gap: 9px;
          padding: 18px 0;
        }

        .print-body > label,
        .signature-options > label {
          margin-top: 5px;
          color: #334155;
          font-size: 12px;
          font-weight: bold;
        }

        .print-body > input,
        .print-body > select,
        .signature-options > input {
          width: 100%;
          min-height: 40px;
          padding: 9px 11px;
          border: 1px solid #cbd5e1;
          border-radius: 6px;
          background: #ffffff;
          color: #1e293b;
          font-size: 13px;
        }

        .print-options {
          display: flex;
          flex-direction: column;
          gap: 13px;
          margin-top: 10px;
          padding: 15px 0 5px;
          border-top: 1px solid #e2e8f0;
        }

        .print-options label {
          display: flex;
          align-items: center;
          gap: 10px;
          color: #334155;
          font-size: 13px;
          cursor: pointer;
        }

        .print-options input {
          width: 17px;
          height: 17px;
          accent-color: #334155;
        }

        .signature-options {
          display: none;
          flex-direction: column;
          gap: 8px;
          padding: 13px;
          border: 1px solid #e2e8f0;
          border-radius: 7px;
          background: #f8fafc;
        }

        .signature-options.visible {
          display: flex;
        }

        .print-actions {
          display: flex;
          justify-content: flex-end;
          gap: 9px;
          padding-top: 15px;
          border-top: 1px solid #e2e8f0;
        }

        .print-actions button {
          min-height: 40px;
          padding: 9px 14px;
          border: 1px solid #cbd5e1;
          border-radius: 6px;
          background: #ffffff;
          color: #334155;
          font-size: 12px;
          font-weight: bold;
          cursor: pointer;
        }

        #ap-preview {
          border-color: #1e293b;
          background: #1e293b;
          color: #ffffff;
        }

        @media (max-width: 480px) {
          .print-panel {
            margin: 3vh auto;
            max-height: 94vh;
            padding: 17px;
          }

          .print-actions button {
            flex: 1;
            padding: 9px 7px;
          }
        }

      </style>
    `;

    document.body.appendChild(modal);

    modal.querySelector("#ap-paper").value = settings.paper;
    modal.querySelector("#ap-orientation").value = settings.orientation;

    modal.querySelector("#ap-date").checked = settings.showDate;
    modal.querySelector("#ap-page").checked = settings.showPageNumber;
    modal.querySelector("#ap-brand").checked = settings.showBrand;
    modal.querySelector("#ap-signature").checked = settings.showSignature;

    modal.querySelector("#ap-signature-left").value =
      settings.signatureLeft;

    modal.querySelector("#ap-signature-right").value =
      settings.signatureRight;

    const signatureToggle =
      modal.querySelector("#ap-signature");

    const signatureOptions =
      modal.querySelector("#ap-signature-options");

    function syncSignatureOptions() {
      signatureOptions.classList.toggle(
        "visible",
        signatureToggle.checked
      );
    }

    signatureToggle.addEventListener(
      "change",
      syncSignatureOptions
    );

    syncSignatureOptions();

    modal.querySelector("#ap-close").onclick = closeModal;
    modal.querySelector("#ap-cancel").onclick = closeModal;
    modal.querySelector(".print-overlay").onclick = closeModal;
    modal.querySelector("#ap-preview").onclick = preview;
  }

  // ===================================================
  // 6. CLOSE MODAL
  // ===================================================

  function closeModal() {
    if (modal) {
      modal.remove();
      modal = null;
    }
  }

  // ===================================================
  // 7. READ SETTINGS
  // ===================================================

  function readSettings() {

    settings.title =
      modal.querySelector("#ap-title").value.trim()
      || "Hasil Pembagian Kelompok";

    settings.paper =
      modal.querySelector("#ap-paper").value;

    settings.orientation =
      modal.querySelector("#ap-orientation").value;

    settings.showDate =
      modal.querySelector("#ap-date").checked;

    settings.showPageNumber =
      modal.querySelector("#ap-page").checked;

    settings.showBrand =
      modal.querySelector("#ap-brand").checked;

    settings.showSignature =
      modal.querySelector("#ap-signature").checked;

    settings.signatureLeft =
      modal.querySelector("#ap-signature-left").value.trim()
      || "Mengetahui";

    settings.signatureRight =
      modal.querySelector("#ap-signature-right").value.trim()
      || "Ketua Kelompok";
  }

  // ===================================================
  // 8. PREVIEW
  // ===================================================

  function preview() {

    readSettings();

    const html = generateDocument();

    if (!html) return;

    // Dibuka langsung dari interaksi pengguna agar
    // mengurangi risiko diblokir sebagai pop-up.

    const previewWindow = window.open(
      "",
      "_blank"
    );

    if (!previewWindow) {
      alert(
        "Pratinjau tidak dapat dibuka. Izinkan pop-up untuk situs ini, lalu coba lagi."
      );
      return;
    }

    try {

      previewWindow.document.open();
      previewWindow.document.write(html);
      previewWindow.document.close();

      closeModal();

    } catch (error) {

      console.error("Print preview error:", error);

      previewWindow.close();

      alert("Terjadi kesalahan saat membuat pratinjau dokumen.");

    }
  }

  // ===================================================
  // 9. OPEN SETTINGS
  // ===================================================

  function openSettings() {

    if (!getGroupData()) {
      alert("Buat hasil pembagian kelompok terlebih dahulu.");
      return;
    }

    createModal();
  }

  // ===================================================
  // 10. INITIALIZE
  // ===================================================

  function init() {

    const button = document.getElementById(CONFIG.buttonId);

    if (!button) {
      console.warn(
        "Atlassio Print: Tombol cetak tidak ditemukan."
      );
      return;
    }

    if (button.dataset.atlassioPrintReady === "true") {
      return;
    }

    button.dataset.atlassioPrintReady = "true";

    button.addEventListener("click", openSettings);

    console.log(
      "Atlassio Universal Print System v2.0 loaded."
    );
  }

  // ===================================================
  // 11. PUBLIC API
  // ===================================================

  return {
    init,
    openSettings,
    generateDocument
  };

})();

// =====================================================
// START
// =====================================================

if (document.readyState === "loading") {
  document.addEventListener(
    "DOMContentLoaded",
    AtlassioPrint.init
  );
} else {
  AtlassioPrint.init();
}