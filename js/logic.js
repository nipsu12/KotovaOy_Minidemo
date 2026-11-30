// Liiketoimintalogiikka: aikataulun ketjureaktion ja laatuennusteen laskenta

function formatTime(totalMinutes) {
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  return `${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}`;
}

function evaluateSchedule(shifts, workers, sites) {
  const sortedShifts = [...shifts].sort((a, b) => a.startMinutes - b.startMinutes);
  const workerLastEnd = {};

  return sortedShifts.map((shift) => {
    const worker = workers.find((w) => w.id === shift.workerId) || null;
    const site = sites[shift.siteId];
    const regularWorker = workers.find((w) => w.id === site.regularWorkerId);

    const effectiveDuration = shift.durationMinutes + shift.delayMinutes + shift.extraBufferMinutes;
    const plannedEnd = shift.startMinutes + effectiveDuration;

    let actualStart = shift.startMinutes;
    let latenessMinutes = 0;
    let availableTravelMinutes = shift.travelMinutesBefore;

    // Simuloitu aamun edeltävän keikan venyminen (+45 min)
    if (shift.previousShiftDelayed && worker) {
      latenessMinutes = 40;
      actualStart = shift.startMinutes + latenessMinutes;
      availableTravelMinutes = 5;
    }

    // Ketjureaktio saman työntekijän peräkkäisten vuorojen välillä
    if (worker && workerLastEnd[worker.id] !== undefined) {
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
    if (worker) {
      workerLastEnd[worker.id] = actualEnd;
    }

    // Laatuennuste
    let qualityScore = null;
    let riskLevel = "pending";
    let statusLabel = "ODOTTAA TEKIJÄÄ";
    const riskReasons = [];

    if (!worker) {
      // Neutraali aloitus kun työntekijää ei ole vielä valittu
      riskReasons.push(
        `Kohteen vakiosiivooja: ${regularWorker ? regularWorker.name : "Ei määritelty"}`
      );
      if (site.lastQualityScore <= 2) {
        riskReasons.push(`Huomio: Kohteessa edellinen palaute ${site.lastQualityScore}/5`);
      } else {
        riskReasons.push(site.notes);
      }
    } else {
      // Työntekijä on valittu -> lasketaan laatuennuste (0–100 %)
      qualityScore = 100;

      // Vakiosiivoojalupauksen tarkistus ("Aina sama tuttu työntekijä")
      if (site.regularWorkerId === worker.id) {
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

      // Kohteen edellinen asiakaspalaute
      if (site.lastQualityScore <= 2) {
        qualityScore -= 20;
        riskReasons.push(`Kohteessa edellinen palaute ${site.lastQualityScore}/5`);
      }

      // Työntekijän kohdetuntemus
      const isFamiliar = worker.familiarSites.includes(site.id);
      if (!isFamiliar) {
        qualityScore -= 25;
        riskReasons.push(`${worker.name} on kohteessa ensikertalainen (-25 %)`);
      }

      // Vaativuus / kokemustaso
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

      qualityScore = Math.max(10, Math.min(98, qualityScore));
      riskLevel = "ok";
      statusLabel = "HYVÄ";

      if (qualityScore < 65 || latenessMinutes >= 15) {
        riskLevel = "critical";
        statusLabel = "KRIITTINEN";
      } else if (qualityScore < 80 || latenessMinutes > 0) {
        riskLevel = "warning";
        statusLabel = "HUOMIO";
      }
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