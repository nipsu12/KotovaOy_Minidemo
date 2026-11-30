# Kotova Oy - Siivousvuorojen toiminnanohjaus ja laatuvahti (Minidemo)

**Tekijä:** Nita Lallimo

## Projektisuunnitelma

### Projektin idea

Sovellus on Kotova Oy siivousyrityksen työnjohdolle suunnattu selaimessa toimiva toiminnanohjauksen (ERP) minidemo. Sen tavoitteena on varmistaa, että päivittäiset siivousvuorot hoidetaan sujuvasti, aikataulussa ja laadukkaasti.

Sovellus ratkaisee siivousalan työnjohdon kaksi yleisintä arjen ongelmaa:
1. **Aikataulujen ketjureaktio:** Yhden kohteen venyminen syö siirtymäaikaa seuraavilta kohteilta, jolloin myöhästymiset kertaantuvat päivän mittaan.
2. **Ennakoimattomat laaturiskit:** Reklamaatioita syntyy tyypillisesti silloin, kun vaativaan tai aiemmin palautetta saaneeseen kohteeseen sijoitetaan kokematon sijainen tai aikataulu on liian tiukka.

### Suunnitellut toiminnot

- **Päivän vuoronäkymä ja reaaliaikainen laatuennuste:** Järjestelmä laskee jokaiselle vuorolle onnistumisennusteen (0–100 %) huomioiden siirtymäajan riittävyyden, työntekijän kohdetuntemuksen, kohteen vaativuustason sekä edellisen asiakaspalautteen.
- **Vuorojen muokkaus ja tilanhallinta (Perustyönkulku):** Työnjohtaja voi vaihtaa vuorojen tekijöitä pudotusvalikosta, tarkastella riskiperusteluja ja vahvistaa vuorot valmiiksi.
- **Poikkeustilanteen simulointi ja automaattiset ratkaisuehdotukset:** Työnjohtaja voi testata tilanteen, jossa aamun ensimmäinen kohde venyy (+45 min) tai kriittiseen kohteeseen osuu liian korkea riski. Järjestelmä havaitsee ketjureaktion ja ehdottaa korjaavia toimenpiteitä (esim. vuoron siirto vapaalle tiiminvetäjälle, automaattisen myöhästymisviestin luonnostelu asiakkaalle tai +20 min tarkastuspuskurin lisääminen).
- **Automaatio- ja tapahtumaloki:** Tallentaa aikaleimalla järjestelmän tekemät laskennat, hälytykset ja automaattiset toimenpiteet.

### Luonnokset

 Luonnoksista näkyy sovelluksen pääasiallinen näkymä ja tärkeimmät elementit.

![Luonnos](suunnitelma/img/sketch.jpeg)
![Wireframe](suunnitelma/img/wireframe.png)

## Verkkolinkit

- **Julkaistu sovellus:** [Lisää tähän GitHub Pages -osoite](https://yourusername.github.io/your-repository/)
- **GitHub-repositorio:** [Lisää tähän repositorion osoite](https://github.com/yourusername/your-repository)

## Tietoja sovelluksesta

**Kotova Oy - Laatuvahti** on selaimessa toimiva verkkosovellus, joka tukee siivousyrityksen päivittäistä työnjohtoa. Sovellus yhdistää vuorosuunnittelun ja ennakoivan laadunvalvonnan: se varoittaa automaattisesti, jos aikataulun venyminen tai tekijävalinta uhkaa asiakastyytyväisyyttä, ja tarjoaa valmiit ratkaisuvaihtoehdot poikkeustilanteen hoitamiseen yhdellä klikkauksella.

- Selainpohjainen toteutus (HTML, CSS, JS): Valittu siksi, että demo latautuu arvioijalle välittömästi GitHub Pagesista ilman erillisen palvelimen käynnistysviiveitä tai riippuvuusongelmia.
- Vastuualueiden erottaminen: Koodi on jaettu kolmeen osaan: data.js (esimerkkiaineisto), logic.js (aikataulu- ja laatuennusteen laskentasäännöt) sekä app.js (käyttöliittymän päivitys ja käyttäjän toiminnot). Tämä mahdollistaa logiikan testaamista sekä jatkokehitystä.
- Tietoturva ja demoympäristö: Kaikki henkilö- ja kohdetiedot ovat täysin kuvitteellisia, eikä sovellus ole yhteydessä oikeisiin yritysjärjestelmiin.

## Teknologiat

Kuvaile, mitä teknologioita käytit ja mikä niiden rooli oli projektissasi.

- HTML – sivun rakenne
- CSS – ulkoasu ja asettelu
- JavaScript – toiminnallisuus, DOM-skriptaus ja tilanhallinta

## Sovelluksen käyttö

1. Avaa julkaistu sovellus yllä olevasta demolinkistä (tai avaa index.html selaimessa).
2. Perustyönkulun testaus: Tarkastele päivän vuoroja. Vaihda jonkin vuoron tekijää pudotusvalikosta (esim. harjoittelija Aino Virtanen vaativaan kohteeseen Lääkärikeskus Medi) ja seuraa, miten laatuennuste ja riskiperustelut päivittyvät reaaliajassa. Vahvista vuoro klikkaamalla Vahvista vuoro.
3. Poikkeustilanteen testaus: Klikkaa yläpalkista "Simuloi poikkeus: Aamuvuoro venyy +45 min".
4. Havaitut ketjureaktiot ja kriittinen laaturiski korostuvat punaisella. Klikkaa "Ratkaise poikkeus" ja kokeile eri korjausvaihtoehtoja (esim. vuoron siirto tiiminvetäjä Sari Korhoselle tai automaattisen asiakasviestin + tarkastuspuskurin aktivointi).
5. Voit milloin tahansa palauttaa alkutilanteen klikkaamalla "Palauta alkutilaan".

## Toimiva sovellus

![Kuvakaappaus sovelluksesta](img/screenshot.png)

## Tunnetut virheet / puutteet

- Sovellus käyttää paikallista muistissa olevaa esimerkkiaineistoa (js/data.js), joten muutokset nollautuvat sivun uudelleenlatauksessa (tarkoituksellinen valinta demon testaamista varten).

## Lähteet ja kiitokset

Listaa kaikki projektissa käyttämäsi lähteet, tutoriaalit, kuvat ja koodiesimerkit.

Jos käytit ChatGPT:tä, GitHub Copilotia tai muuta tekoälytyökalua, mainitse se tässä ja kerro lyhyesti, miten se tuki työskentelyäsi.

- [Lähteen tai tutoriaalin nimi](https://example.com/)
- [Kuvalähde](https://example.com/)
- Lucid AI (LucidChart):
  - Tekoälyä käytetty syöttämällä halutut speksit tekoälylle (värit, laatikoiden koot, tekstit) sekä kuva piirretystä luonnoksesta.

  ## Lisenssi

Tämä projekti on lisensoitu MIT-lisenssillä.
