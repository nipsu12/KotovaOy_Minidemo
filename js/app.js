// Sovelluksen tilanhallinta ja käyttöliittymän päivitys (DOM)

let appState = {
  shifts: [],
  workers: [],
  sites: {},
  logs: [],
  isExceptionSimulated: false,
  activeModalShiftId: null,
  selectedWorkerId: null
};

// Apufunktio: syväkopioi alkudatasta, jotta "Palauta alkutilaan" toimii halutusti
function cloneInitialData() {
  return JSON.parse(JSON.stringify(INITIAL_DATA));
}

function getCurrentClock() {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
}

function addLog(message, type = "info") {
  appState.logs.unshift({
    time: getCurrentClock(),
    message,
    type
  });
}

// Alusta/nollaa sovellus sen alkutilaan
function resetApp() {
  const fresh = cloneInitialData();
  appState.shifts = fresh.shifts;
  appState.workers = fresh.workers;
  appState.sites = fresh.sites;
  appState.isExceptionSimulated = false;
  appState.activeModalShiftId = null;
  appState.selectedWorkerId = null;
  appState.logs = [
    {
      time: "08:00",
      message: "Päivän vuorosuunnitelma ladattu. Automaattinen laatuvahti aktiivinen.",
      type: "info"
    }
  ];

  closeModal();
  renderApp();
}

// Simuloi poikkeus: Aamuvuoro venyy +45 min -> ketjureaktio (esimerkki)
function simulateDelayException() {
  appState.isExceptionSimulated = true;
  appState.shifts[0].previousShiftDelayed = true;
  appState.shifts[0].status = "Poikkeustila";

  addLog("Ketjureaktio havaittu: Lääkärikeskus Medi myöhästyy 40 min.", "alert");
  addLog("Laatuennuste laski 80 % → 40 %. Poikkeusvalmius aktivoitu.", "alert");

  renderApp();
}

// Vaihda vuoron tekijä pudotusvalikosta
function handleWorkerChange(shiftId, newWorkerId) {
  const shift = appState.shifts.find((s) => s.id === shiftId);
  const worker = appState.workers.find((w) => w.id === newWorkerId);
  const site = appState.sites[shift.siteId];

  shift.workerId = newWorkerId;
  if (shift.status === "Vahvistettu") {
    shift.status = "Suunniteltu";
  }

  addLog(`Vastuuhenkilö vaihdettu (${site.name}): ${worker.name}.`, "info");
  renderApp();
}

// Näyttää tai piilottaa työntekijän osaamisprofiilin klikattaessa
function toggleWorkerProfile(workerId) {
  appState.selectedWorkerId = appState.selectedWorkerId === workerId ? null : workerId;
  renderApp();
}

// Vahvista normaali vuoro
function confirmShift(shiftId) {
  const shift = appState.shifts.find((s) => s.id === shiftId);
  const site = appState.sites[shift.siteId];
  shift.status = "Vahvistettu";

  addLog(`Vuoro vahvistettu: ${site.name} (${shift.workerId ? appState.workers.find(w => w.id === shift.workerId).name : ""}).`, "success");
  renderApp();
}

// Avaa poikkeustilanteen hallintatoiminnot
function openExceptionModal(shiftId) {
  const evaluated = evaluateSchedule(appState.shifts, appState.workers, appState.sites);
  const shift = evaluated.find((s) => s.id === shiftId);
  if (!shift) return;

  appState.activeModalShiftId = shiftId;

  document.getElementById("modal-title").textContent = `Poikkeustilanteen hallinta: ${shift.site.name}`;
  document.getElementById("modal-problem-desc").textContent =
    `${shift.riskReasons.join(" ")} Laatuennuste ${shift.qualityScore} %.`;

  const solutionsContainer = document.getElementById("modal-solutions");
  solutionsContainer.innerHTML = "";

  // Ratkaisu 1: Siirrä tiiminvetäjän rooli Sari Korhoselle (data: w2)
  const btn1 = document.createElement("button");
  btn1.className = "solution-btn";
  btn1.textContent = "1. Siirrä vuoro tiiminvetäjä Sari Korhoselle — laatuennuste 90 %";
  btn1.onclick = () => applySolution(shiftId, "reassign_sari");

  // Ratkaisu 2: Lähetä viivästysviesti + 20 min lisäaikaa
  const btn2 = document.createElement("button");
  btn2.className = "solution-btn";
  btn2.textContent = "2. Lähetä asiakkaalle viivästysviesti + lisää 20 min laatupuskuri";
  btn2.onclick = () => applySolution(shiftId, "buffer_and_sms");

  // Ratkaisu 3: Pakollinen valokuvakuittaus ja etätarkastus
  const btn3 = document.createElement("button");
  btn3.className = "solution-btn";
  btn3.textContent = "3. Aktivoi pakollinen valokuvakuittaus ja etätarkastus";
  btn3.onclick = () => applySolution(shiftId, "photo_audit");

  solutionsContainer.append(btn1, btn2, btn3);
  document.getElementById("exception-modal").classList.remove("hidden");
}

function closeModal() {
  document.getElementById("exception-modal").classList.add("hidden");
  appState.activeModalShiftId = null;
}

// Suorita työnjohtajan valitsema automaattinen ratkaisu
function applySolution(shiftId, solutionType) {
  const shift = appState.shifts.find((s) => s.id === shiftId);
  const site = appState.sites[shift.siteId];

  if (solutionType === "reassign_sari") {
    shift.workerId = "w2";
    shift.previousShiftDelayed = false;
    shift.status = "Vahvistettu";
    addLog(`Automaattinen siirto: ${site.name} siirretty tiiminvetäjä Sari Korhoselle. Aikataulu pelastettu!`, "success");
  } else if (solutionType === "buffer_and_sms") {
    shift.extraBufferMinutes = 20;
    shift.previousShiftDelayed = false;
    shift.status = "Vahvistettu";
    addLog(`Asiakasviesti lähetetty kohteeseen ${site.name} ja +20 min laatupuskuri aktivoitu.`, "success");
  } else if (solutionType === "photo_audit") {
    shift.photoCheckRequired = true;
    shift.previousShiftDelayed = false;
    shift.status = "Vahvistettu";
    addLog(`Tehostettu laadunvalvonta (valokuvakuittaus) aktivoitu kohteeseen ${site.name}.`, "success");
  }

  closeModal();
  renderApp();
}

// Luo koko käyttöliittymän uudelleen
function renderApp() {
  const evaluatedShifts = evaluateSchedule(appState.shifts, appState.workers, appState.sites);

  // 1. Päivitä KPI-kortit
  const avgQuality = Math.round(
    evaluatedShifts.reduce((sum, s) => sum + s.qualityScore, 0) / evaluatedShifts.length
  );
  const criticalCount = evaluatedShifts.filter((s) => s.riskLevel === "critical").length;
  const warningCount = evaluatedShifts.filter((s) => s.riskLevel === "warning").length;
  const totalRisks = criticalCount + warningCount;
  const confirmedCount = evaluatedShifts.filter((s) => s.status === "Vahvistettu").length;

  const kpiQualityCard = document.getElementById("kpi-quality-card");
  const kpiQualityValue = document.getElementById("kpi-quality-value");
  kpiQualityCard.className = `kpi-card ${avgQuality >= 80 ? "kpi-ok" : avgQuality >= 65 ? "kpi-warn" : "kpi-crit"}`;
  kpiQualityValue.textContent = `${avgQuality} % • ${avgQuality >= 80 ? "HYVÄ" : "HUOMIO"}`;

  const kpiRiskCard = document.getElementById("kpi-risk-card");
  const kpiRiskValue = document.getElementById("kpi-risk-value");
  if (totalRisks > 0) {
    kpiRiskCard.className = "kpi-card kpi-warn";
    kpiRiskValue.textContent = `${totalRisks} kpl • ${appState.isExceptionSimulated ? "POIKKEUS SIMULOITU" : "TARKISTA"}`;
  } else {
    kpiRiskCard.className = "kpi-card kpi-ok";
    kpiRiskValue.textContent = "0 kpl • NORMAALI";
  }

  const kpiShiftsValue = document.getElementById("kpi-shifts-value");
  kpiShiftsValue.textContent = `${confirmedCount} / ${evaluatedShifts.length} vahvistettu`;

  // 2. Piirrä vuorokortit ja siirtymäajat
  const shiftsContainer = document.getElementById("shifts-container");
  shiftsContainer.innerHTML = "";

  evaluatedShifts.forEach((shift, index) => {
    const card = document.createElement("article");
    card.className = `shift-card risk-${shift.riskLevel}`;

    const timeDisplay =
      shift.latenessMinutes > 0
        ? `<span class="shift-time-delayed">${shift.plannedStartFormatted}–${shift.plannedEndFormatted}</span> → <strong>${shift.actualStartFormatted}–${shift.actualEndFormatted}</strong>`
        : `${shift.plannedStartFormatted}–${shift.plannedEndFormatted}`;

    const workerOptions = appState.workers
      .map(
        (w) =>
          `<option value="${w.id}" ${w.id === shift.workerId ? "selected" : ""}>${w.name}</option>`
      )
      .join("");

    const reasonsHtml = shift.riskReasons.map((r) => `<li>${r}</li>`).join("");

    let actionButtonHtml = "";
    if (shift.riskLevel === "critical") {
      actionButtonHtml = `<button class="btn btn-danger" onclick="openExceptionModal('${shift.id}')">🛠 Ratkaise poikkeus</button>`;
    } else if (shift.status === "Vahvistettu") {
      actionButtonHtml = `<button class="btn btn-confirmed" disabled>✓ Vuoro vahvistettu</button>`;
    } else {
      actionButtonHtml = `<button class="btn btn-confirm" onclick="confirmShift('${shift.id}')">✓ Vahvista vuoro</button>`;
    }

    card.innerHTML = `
      <div class="shift-top">
        <div class="shift-title">
          <span class="shift-time">${timeDisplay}</span> | ${shift.site.name} — ${shift.site.area}
        </div>
        <span class="quality-badge badge-${shift.riskLevel}">
          LAATU ${shift.qualityScore} % • ${shift.statusLabel}
        </span>
      </div>

      <div class="shift-worker-row">
        <label for="select-${shift.id}">Vastuuhenkilö:</label>
        <select id="select-${shift.id}" onchange="handleWorkerChange('${shift.id}', this.value)">
          ${workerOptions}
        </select>
      </div>

      <ul class="shift-reasons">
        ${reasonsHtml}
      </ul>

      <div class="shift-actions">
        <span class="status-tag">Tila: ${shift.status}</span>
        ${actionButtonHtml}
      </div>
    `;

    shiftsContainer.appendChild(card);

    // Siirtymäaika vuorojen väliin
    if (index < evaluatedShifts.length - 1) {
      const nextShift = evaluatedShifts[index + 1];
      const connector = document.createElement("div");
      const isTight = nextShift.latenessMinutes > 0;
      connector.className = `travel-connector ${isTight ? "travel-tight" : ""}`;
      connector.textContent = isTight
        ? `↓ Siirtymäaika kutistui: ${nextShift.availableTravelMinutes} min (tarve ${nextShift.travelMinutesBefore} min)`
        : `↓ Siirtymäaika: ${nextShift.travelMinutesBefore} min`;
      shiftsContainer.appendChild(connector);
    }
  });

  // 3. Päivitä tiimin valmiuslista
  const teamList = document.getElementById("team-list");
  teamList.innerHTML = appState.workers
    .map((worker) => {
      const assignedCount = evaluatedShifts.filter((s) => s.workerId === worker.id).length;
      const statusText = assignedCount > 0 ? `Vuorossa (${assignedCount} kohdetta)` : worker.status;
      const isExpanded = appState.selectedWorkerId === worker.id;

      // Muunnetaan tuttujen kohteiden ID:t nimiksi
      const familiarNames = worker.familiarSites
        .map((siteId) => appState.sites[siteId]?.name)
        .filter(Boolean)
        .join(", ");

      const detailsHtml = isExpanded
        ? `
          <div class="worker-details">
            <div><strong>Rooli:</strong> ${worker.role}</div>
            <div><strong>Osaaminen:</strong> ${worker.skills.join(" • ")}</div>
            <div><strong>Tutut kohteet:</strong> ${familiarNames || "Ei vielä tuttuja kohteita"}</div>
          </div>
        `
        : "";

      return `
        <li class="team-item">
          <div class="team-row" onclick="toggleWorkerProfile('${worker.id}')" title="Klikkaa nähdäksesi osaamisen">
            <strong class="worker-link">${worker.name} ${isExpanded ? "▲" : "▼"}</strong>
            <span class="team-status">${statusText}</span>
          </div>
          ${detailsHtml}
        </li>
      `;
    })
    .join("");

  // 4. Päivitä järjestelmän automaatioloki
  const logList = document.getElementById("log-list");
  logList.innerHTML = appState.logs
    .map(
      (entry) =>
        `<li class="log-${entry.type}"><strong>${entry.time}</strong> — ${entry.message}</li>`
    )
    .join("");
}

// Käynnistä sovellus kun sivu on latautunut
document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("btn-simulate").addEventListener("click", simulateDelayException);
  document.getElementById("btn-reset").addEventListener("click", resetApp);
  document.getElementById("btn-close-modal").addEventListener("click", closeModal);

  resetApp();
});