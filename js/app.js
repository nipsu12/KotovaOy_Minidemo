// Sovelluksen tilanhallinta ja käyttöliittymä (DOM)

let appState = {
  shifts: [],
  workers: [],
  sites: {},
  logs: [],
  isExceptionSimulated: false,
  activeModalShiftId: null,
  selectedWorkerId: null
};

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

// Näytä yläreunaassa ponnahdusilmoituksen, jonka käyttäjä pääsee kuittaamaan OK-napista
function showTopNotification(message, variant = "success") {
  const banner = document.getElementById("top-notification");
  const textEl = document.getElementById("top-notification-text");

  banner.className = `top-banner banner-${variant}`;
  textEl.textContent = message;
  banner.classList.remove("hidden");
}

function hideTopNotification() {
  document.getElementById("top-notification").classList.add("hidden");
}

// Alustaa tai nollaa sovelluksen alkutilaan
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
      message: "Päivän vuorosuunnitelma ladattu. Valitse työntekijät kohteisiin.",
      type: "info"
    }
  ];

  hideTopNotification();
  closeModal();
  closeInfoPopover();
  renderApp();
}

// Näyttää tai piilottaa työntekijän osaamisprofiilin klikattaessa
function toggleWorkerProfile(workerId) {
  appState.selectedWorkerId = appState.selectedWorkerId === workerId ? null : workerId;
  renderApp();
}

// Simuloi poikkeuksen: Aamuvuoro venyy +45 min -> ketjureaktio
function simulateDelayException() {
  appState.isExceptionSimulated = true;

  // Jos ensimmäiselle vuorolle ei ole vielä valittu tekijää, kiinnitetään aina vakiosiivooja Mikko (w1)
  if (!appState.shifts[0].workerId) {
    appState.shifts[0].workerId = "w1";
  }

  appState.shifts[0].previousShiftDelayed = true;
  appState.shifts[0].status = "Poikkeustila";

  addLog("Ketjureaktio havaittu: Lääkärikeskus Medi myöhästyy 40 min.", "alert");
  addLog("Laatuennuste laski kriittiseksi. Poikkeusvalmius aktivoitu.", "alert");
  showTopNotification(
    "Poikkeus simuloitu: Lääkärikeskus Medi myöhästyy 40 min. Tarkista punainen vuorokortti.",
    "alert"
  );

  renderApp();
}

// Vaihda vuoron tekijää pudotusvalikosta
function handleWorkerChange(shiftId, newWorkerId) {
  const shift = appState.shifts.find((s) => s.id === shiftId);
  const site = appState.sites[shift.siteId];

  shift.workerId = newWorkerId;
  shift.status = newWorkerId ? "Suunniteltu" : "Odottaa tekijää";

  if (newWorkerId) {
    const worker = appState.workers.find((w) => w.id === newWorkerId);
    addLog(`Työntekijä valittu (${site.name}): ${worker.name}.`, "info");
  } else {
    addLog(`Työntekijävalinta poistettu kohteesta ${site.name}.`, "info");
  }

  renderApp();
}

// Vahvista normaali vuoron ja näyttää yläreunassa OK-ilmoitus
function confirmShift(shiftId) {
  const shift = appState.shifts.find((s) => s.id === shiftId);
  const site = appState.sites[shift.siteId];

  if (!shift.workerId) {
    showTopNotification(
      `Valitse ensin työntekijä pudotusvalikosta kohteeseen ${site.name} ennen vahvistusta.`,
      "alert"
    );
    return;
  }

  const worker = appState.workers.find((w) => w.id === shift.workerId);
  shift.status = "Vahvistettu";

  addLog(`Vuoro vahvistettu: ${site.name} (${worker.name}).`, "success");
  renderApp();
}

// Peruuta vuoron vahvistuksen ja palauttaa alkuperäisen Vahvista vuoro -painikkeen
function unconfirmShift(shiftId) {
  const shift = appState.shifts.find((s) => s.id === shiftId);
  const site = appState.sites[shift.siteId];

  shift.status = shift.workerId ? "Suunniteltu" : "Odottaa tekijää";
  addLog(`Vuoron vahvistus peruutettu: ${site.name} palautettu muokattavaksi.`, "info");
  renderApp();
}

// Avaa poikkeustilanteen hallintamodaali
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

  const btn1 = document.createElement("button");
  btn1.className = "solution-btn";
  btn1.textContent = "1. Siirrä vuoro tiiminvetäjä Sari Korhoselle — laatuennuste 90 %";
  btn1.onclick = () => applySolution(shiftId, "reassign_sari");

  const btn2 = document.createElement("button");
  btn2.className = "solution-btn";
  btn2.textContent = "2. Lähetä asiakkaalle viivästysviesti + lisää 20 min laatupuskuri";
  btn2.onclick = () => applySolution(shiftId, "buffer_and_sms");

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

// Suorita työnjohtajan valitseman automaattisen ratkaisun
function applySolution(shiftId, solutionType) {
  const shift = appState.shifts.find((s) => s.id === shiftId);
  const site = appState.sites[shift.siteId];

  if (solutionType === "reassign_sari") {
    shift.workerId = "w2";
    shift.previousShiftDelayed = false;
    shift.status = "Vahvistettu";
    addLog(`Automaattinen siirto: ${site.name} siirretty tiiminvetäjä Sari Korhoselle.`, "success");
    showTopNotification(`✓ Poikkeus ratkaistu: ${site.name} siirretty Sari Korhoselle ja vahvistettu.`, "success");
  } else if (solutionType === "buffer_and_sms") {
    shift.extraBufferMinutes = 20;
    shift.previousShiftDelayed = false;
    shift.status = "Vahvistettu";
    addLog(`Asiakasviesti lähetetty kohteeseen ${site.name} ja +20 min laatupuskuri aktivoitu.`, "success");
    showTopNotification(`✓ Poikkeus ratkaistu: Asiakasviesti lähetetty ja +20 min laatupuskuri lisätty.`, "success");
  } else if (solutionType === "photo_audit") {
    shift.photoCheckRequired = true;
    shift.previousShiftDelayed = false;
    shift.status = "Vahvistettu";
    addLog(`Tehostettu laadunvalvonta (valokuvakuittaus) aktivoitu kohteeseen ${site.name}.`, "success");
    showTopNotification(`✓ Poikkeus ratkaistu: Valokuvakuittaus ja etätarkastus aktivoitu.`, "success");
  }

  closeModal();
  renderApp();
}

// Info-taulun (i-napit) näyttö ja sulkeminen
function showInfoPopover(buttonEl) {
  const popover = document.getElementById("info-popover");
  const textEl = document.getElementById("info-popover-text");
  const infoText = buttonEl.getAttribute("data-info");

  textEl.textContent = infoText;
  popover.classList.remove("hidden");

  const rect = buttonEl.getBoundingClientRect();
  const top = rect.bottom + window.scrollY + 8;
  const left = Math.min(window.innerWidth - 310, Math.max(12, rect.left + window.scrollX - 120));

  popover.style.top = `${top}px`;
  popover.style.left = `${left}px`;
}

function closeInfoPopover() {
  document.getElementById("info-popover").classList.add("hidden");
}

// Aloittaa käyttöliittymän uudelleen
function renderApp() {
  const evaluatedShifts = evaluateSchedule(appState.shifts, appState.workers, appState.sites);

  // Päivitetään KPI-kortit (neutraali tila kun tekijöitä ei ole vielä asetettu)
  const assignedShifts = evaluatedShifts.filter((s) => s.qualityScore !== null);
  const kpiQualityCard = document.getElementById("kpi-quality-card");
  const kpiQualityValue = document.getElementById("kpi-quality-value");

  if (assignedShifts.length === 0) {
    kpiQualityCard.className = "kpi-card";
    kpiQualityValue.textContent = "Työntekijöitä ei vielä asetettu";
  } else {
    const avgQuality = Math.round(
      assignedShifts.reduce((sum, s) => sum + s.qualityScore, 0) / assignedShifts.length
    );
    kpiQualityCard.className = `kpi-card ${avgQuality >= 80 ? "kpi-ok" : avgQuality >= 65 ? "kpi-warn" : "kpi-crit"}`;
    kpiQualityValue.textContent = `${avgQuality} % • ${avgQuality >= 80 ? "HYVÄ" : "HUOMIO"}`;
  }

  // Riskien ja vahvistettujen vuorojen laskenta säilyy ennallaan
  const criticalCount = evaluatedShifts.filter((s) => s.riskLevel === "critical").length;
  const warningCount = evaluatedShifts.filter((s) => s.riskLevel === "warning").length;
  const totalRisks = criticalCount + warningCount;
  const confirmedCount = evaluatedShifts.filter((s) => s.status === "Vahvistettu").length;

  const kpiRiskCard = document.getElementById("kpi-risk-card");
  const kpiRiskValue = document.getElementById("kpi-risk-value");
  if (assignedShifts.length === 0) {
    kpiRiskCard.className = "kpi-card";
    kpiRiskValue.textContent = "0 kpl • Odottaa valintoja";
  } else if (totalRisks > 0) {
    kpiRiskCard.className = "kpi-card kpi-warn";
    kpiRiskValue.textContent = `${totalRisks} kpl • ${appState.isExceptionSimulated ? "POIKKEUS SIMULOITU" : "TARKISTA"}`;
  } else {
    kpiRiskCard.className = "kpi-card kpi-ok";
    kpiRiskValue.textContent = "0 kpl • NORMAALI";
  }

  const kpiShiftsCard = document.getElementById("kpi-shifts-card");
  const kpiShiftsValue = document.getElementById("kpi-shifts-value");
  kpiShiftsCard.className = confirmedCount > 0 ? "kpi-card kpi-ok" : "kpi-card";
  kpiShiftsValue.textContent = `${confirmedCount} / ${evaluatedShifts.length} vahvistettu`;

  // Vuorokortit ja siirtymäajat
  const shiftsContainer = document.getElementById("shifts-container");
  shiftsContainer.innerHTML = "";

  evaluatedShifts.forEach((shift, index) => {
    const card = document.createElement("article");
    card.className = `shift-card risk-${shift.riskLevel}`;

    const timeDisplay =
      shift.latenessMinutes > 0
        ? `<span class="shift-time-delayed">${shift.plannedStartFormatted}–${shift.plannedEndFormatted}</span> → <strong>${shift.actualStartFormatted}–${shift.actualEndFormatted}</strong>`
        : `${shift.plannedStartFormatted}–${shift.plannedEndFormatted}`;

    // Ensimmäisenä "Valitse työntekijä"
    const placeholderOption = `<option value="" ${!shift.workerId ? "selected" : ""}>-- Valitse työntekijä --</option>`;
    const workerOptions =
      placeholderOption +
      appState.workers
        .map(
          (w) =>
            `<option value="${w.id}" ${w.id === shift.workerId ? "selected" : ""}>${w.name}</option>`
        )
        .join("");

    const reasonsHtml = shift.riskReasons.map((r) => `<li>${r}</li>`).join("");

    // Toimintonapit (sis. mahdollisen vahvistuksen peruutus)
    let actionButtonHtml = "";
    if (shift.riskLevel === "critical") {
      actionButtonHtml = `<button class="btn btn-danger" onclick="openExceptionModal('${shift.id}')">🛠 Ratkaise poikkeus</button>`;
    } else if (shift.status === "Vahvistettu") {
      actionButtonHtml = `
        <div class="confirmed-actions">
          <span class="confirmed-pill">✓ Vuoro vahvistettu</span>
          <button class="btn btn-undo" onclick="unconfirmShift('${shift.id}')">↩ Peruuta vahvistus</button>
        </div>
      `;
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
        <label for="select-${shift.id}">Työntekijä:</label>
        <select id="select-${shift.id}" ${shift.status === "Vahvistettu" ? "disabled" : ""} onchange="handleWorkerChange('${shift.id}', this.value)">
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

    // Siirtymäaikamerkki vuorojen välissä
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

  // Tiimin valmiuslista ("Työvuoro" ja "Vapaana • Ei kohteita") päivittäminen
  const teamList = document.getElementById("team-list");
  teamList.innerHTML = appState.workers
    .map((worker) => {
      const assignedCount = evaluatedShifts.filter((s) => s.workerId === worker.id).length;
      const statusText =
        assignedCount > 0
          ? `Työvuoro (${assignedCount} ${assignedCount === 1 ? "kohde" : "kohdetta"})`
          : "Vapaana • Ei kohteita";
      const isExpanded = appState.selectedWorkerId === worker.id;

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

  // Järjestelmän automaatiolokin päivittäminen
  const logList = document.getElementById("log-list");
  logList.innerHTML = appState.logs
    .map(
      (entry) =>
        `<li class="log-${entry.type}"><strong>${entry.time}</strong> — ${entry.message}</li>`
    )
    .join("");
}

// Sovelluksen käynnistys: DOMContentLoaded
document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("btn-simulate").addEventListener("click", simulateDelayException);
  document.getElementById("btn-reset").addEventListener("click", resetApp);
  document.getElementById("btn-close-modal").addEventListener("click", closeModal);
  document.getElementById("btn-notification-ok").addEventListener("click", hideTopNotification);
  document.getElementById("btn-close-info").addEventListener("click", closeInfoPopover);

  // Kaikkien i-infopainikkeiden kuunteleminen
  document.querySelectorAll(".info-btn").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      showInfoPopover(btn);
    });
  });

  resetApp();
});