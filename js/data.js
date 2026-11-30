// Kuvitteelliset esimerkkitiedot Kotova Oy:n työnjohdon minidemoa varten
// Ei sisällä mitään oikeita henkilötietoja tai asiakastietoja.

const INITIAL_DATA = {
  date: "Ma 30.11.2026",

  workers: [
    {
      id: "w1",
      name: "Mikko Lahtinen",
      role: "Palveluvastaava (2 v kokemus)",
      skills: ["Perussiivous", "Yhdistelmäkoneet", "Ajokortti (B)"],
      experienceLevel: 2,
      familiarSites: ["s0", "s1", "s2", "s3"],
      status: "Vapaana"
    },
    {
      id: "w2",
      name: "Sari Korhonen",
      role: "Tiiminvetäjä (6 v kokemus)",
      skills: ["Vaativa hygieniataso", "Hygieniapassi", "Perehdytys", "Ajokortti (B)"],
      experienceLevel: 3,
      familiarSites: ["s0", "s1", "s2", "s3"],
      status: "Vapaana"
    },
    {
      id: "w3",
      name: "Aino Virtanen",
      role: "Siivooja (Uusi / Harjoittelija)",
      skills: ["Perussiivous (perehdytys kesken)"],
      experienceLevel: 1,
      familiarSites: ["s3"], // Tuntee vain Hotelli Rantapuiston
      status: "Vapaana"
    }
  ],

  sites: {
    s0: {
      id: "s0",
      name: "Keskustan Kiinteistö",
      area: "Keskusta",
      regularWorkerId: "w1",
      difficulty: 1,
      difficultyLabel: "Normaali toimisto",
      lastQualityScore: 5,
      notes: "Aamuvuoro ennen klo 10:00."
    },
    s1: {
      id: "s1",
      name: "Lääkärikeskus Medi",
      area: "Pasila",
      regularWorkerId: "w1",
      difficulty: 3,
      difficultyLabel: "Kriittinen hygieniataso",
      lastQualityScore: 2, // Edellisellä kerralla palaute 2/5
      notes: "Kohteessa edellinen palaute 2/5"
    },
    s2: {
      id: "s2",
      name: "Toimisto Aurora",
      area: "Vallila",
      regularWorkerId: "w2",
      difficulty: 2,
      difficultyLabel: "Vaativa toimisto",
      lastQualityScore: 5,
      notes: "Tarkistuslista valmis"
    },
    s3: {
      id: "s3",
      name: "Hotelli Rantapuisto",
      area: "Keskusta",
      regularWorkerId: "w3",
      difficulty: 1,
      difficultyLabel: "Normaali vuoro",
      lastQualityScore: 5,
      notes: "Normaali vuoro"
    }
  },

  shifts: [
    {
      id: "shift-1",
      siteId: "s1",
      workerId: "",
      startMinutes: 10 * 60 + 30, // 10:30
      durationMinutes: 150,       // 2,5 h -> 13:00
      travelMinutesBefore: 25,
      delayMinutes: 0,
      extraBufferMinutes: 0,
      photoCheckRequired: false,
      status: "Odottaa työntekijää",
      previousShiftDelayed: false // Simuloitu aamun venyminen (+45 min)
    },
    {
      id: "shift-2",
      siteId: "s2",
      workerId: "",
      startMinutes: 13 * 60 + 25, // 13:25
      durationMinutes: 95,        // -> 15:00
      travelMinutesBefore: 25,
      delayMinutes: 0,
      extraBufferMinutes: 0,
      photoCheckRequired: false,
      status: "Odottaa työntekijää",
      previousShiftDelayed: false
    },
    {
      id: "shift-3",
      siteId: "s3",
      workerId: "",
      startMinutes: 15 * 60 + 20, // 15:20
      durationMinutes: 100,       // -> 17:00
      travelMinutesBefore: 20,
      delayMinutes: 0,
      extraBufferMinutes: 0,
      photoCheckRequired: false,
      status: "Odottaa työntekijää",
      previousShiftDelayed: false
    }
  ]
};