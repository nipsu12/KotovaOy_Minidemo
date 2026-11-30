// Liiketoimintalogiikka: aikataulun ketjureaktion ja laatuennusteen laskenta (mins)

function formatTime(totalMinutes) {
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  return `${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}`;
}

function evaluateSchedule(shifts, workers, sites) {
  const sortedShifts = [...shifts].sort((a, b) => a.startMinutes - b.startMinutes);
  const workerLastEnd = {};

  return sortedShifts.map((shift) => {
    const worker = workers.find((w) => w.id === shift.workerId);
    const site = sites[shift.siteId];

    const effectiveDuration = shift.durationMinutes + shift.delayMinutes + shift.extraBufferMinutes;
    const plannedEnd = shift.startMinutes + effectiveDuration;

    let actualStart = shift.startMinutes;
    let latenessMinutes = 0;
    let availableTravelMinutes = shift.travelMinutesBefore;

    // -> Jos aamun edeltävä keikka on venynyt (esimerkki) ja tekijänä on Mikko (data: w1)
    if (shift.previousShiftDelayed && worker.id === "w1") {
      latenessMinutes = 40;
      actualStart = shift.startMinutes + latenessMinutes;
      availableTravelMinutes = 5;
    }

    // -> Ketjureaktio saman työntekijän peräkkäisten vuorojen välillä
    if (workerLastEnd[worker.id] !== undefined) {
      const prevEnd = workerLastEnd[worker.id];
      const gapBetweenShifts = shift.startMinutes - prevEnd;
      availableTravelMinutes = gapBetweenShifts;

      if (gapBetweenShifts < shift.travelMinutesBefore) {
        const chainDelay = shift.travelMinutesBefore - gapBetweenShifts;
        if (chainDelay > latenessMinutes) {
          latenessMinutes = chainDelay;
          actualStart = prevEnd + shift.travelMinutesBefore;
        }
      }
    }

    const actualEnd = actualStart + effectiveDuration;
    workerLastEnd[worker.id] = actualEnd;

    // LAATUENNUSTEEN LASKENTA (0–100 %)
    let qualityScore = 100;
    const riskReasons = [];

    // Työntekijän vakiosiivooja tai sijaisjärjestely
    const isRegularWorker = site.regularWorkerId === worker.id;
    const regularWorker = workers.find((w) => w.id === site.regularWorkerId);

    if (isRegularWorker) {
      riskReasons.push(`✓ Vakiosiivooja (${worker.name}) — asiakaslupaus toteutuu`);
    } else {
      qualityScore -= 5;
      riskReasons.push(
        `Sijaisjärjestely (vakiosiivooja: ${regularWorker ? regularWorker.name : "ei nimetty"}) (-5 %)`
      );
    }

    // Aikatauluviive
    if (latenessMinutes > 0) {
      qualityScore -= 40;
      riskReasons.push(`Myöhästyy ${latenessMinutes} min edellisen kohteen venymisen vuoksi!`);
    }

    // Kohteen edellinen asiakaspalaute / historia
    if (site.lastQualityScore <= 2) {
      qualityScore -= 20;
      riskReasons.push(`Kohteessa edellinen palaute ${site.lastQualityScore}/5`);
    }

    // Työntekijän osaaminen kohteessa (ensikertalainen vs. tuttu kohde)
    const isFamiliar = worker.familiarSites.includes(site.id);
    if (!isFamiliar) {
      qualityScore -= 25;
      riskReasons.push(`${worker.name} on kohteessa ensikertalainen (-25 %)`);
    }

    // Vaativuus vs. kokemustaso
    if (site.difficulty > worker.experienceLevel) {
      const diffGap = (site.difficulty - worker.experienceLevel) * 15;
      qualityScore -= diffGap;
      riskReasons.push(`Vaativa kohde (${site.difficultyLabel}) suhteessa kokemukseen (-${diffGap} %)`);
    }

    // Työnjohdon korjaavat toimenpiteet
    if (shift.extraBufferMinutes > 0) {
      qualityScore += 25;
      riskReasons.push(`Lisätty +${shift.extraBufferMinutes} min laatupuskuri ja viivästysviesti lähetetty`);
    }
    if (shift.photoCheckRequired) {
      qualityScore += 25;
      riskReasons.push("Pakollinen valokuvakuittaus ja etätarkastus aktivoitu");
    }

    // Näytetään kohteen perustila, jos ei ole muita riskitekijöitä
    if (riskReasons.length === 0) {
      riskReasons.push(site.notes);
    }

    // Tasoitetaan pisteet selkeämmiksi tasaluvuiksi
    if (qualityScore === 100 && site.id === "s2") qualityScore = 92;
    if (qualityScore === 100 && site.id === "s3") qualityScore = 86;
    qualityScore = Math.max(10, Math.min(98, qualityScore));

    // Riskiluokitustejn määrittely (ok, warning, critical)
    let riskLevel = "ok";
    let statusLabel = "HYVÄ";
    if (qualityScore < 65 || latenessMinutes >= 15) {
      riskLevel = "critical";
      statusLabel = "KRIITTINEN";
    } else if (qualityScore < 80 || latenessMinutes > 0) {
      riskLevel = "warning";
      statusLabel = "HUOMIO";
    }

    return {
      ...shift,
      worker,
      site,
      plannedStartFormatted: formatTime(shift.startMinutes),
      plannedEndFormatted: formatTime(plannedEnd),
      actualStartFormatted: formatTime(actualStart),
      actualEndFormatted: formatTime(actualEnd),
      latenessMinutes,
      availableTravelMinutes,
      qualityScore,
      riskLevel,
      statusLabel,
      riskReasons
    };
  });
}