const menuToggle = document.getElementById("menuToggle");
const mainNav = document.getElementById("mainNav");
if (menuToggle && mainNav) {
  menuToggle.addEventListener("click", () => {
    const isOpen = mainNav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.textContent = isOpen ? "×" : "☰";
  });
  mainNav.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => {
    mainNav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.textContent = "☰";
  }));
}
const year = document.getElementById("year");
if (year) year.textContent = new Date().getFullYear();

// Season selector for match and squad archives.
const seasonLabels = {
  "afc-1": "AFC-1",
  "afc-2": "AFC-2",
  "afc-3": "AFC-3",
  "afc-4": "AFC-4",
  "afc-5": "AFC-5",
  "x-liga": "X-Liga",
  "x-liga-2": "X-Liga 2",
  "vn-26-27": "Чемпионат ВН 26-27"
};
const sevenAsideSeasons = new Set(["afc-1","afc-2","afc-3","afc-4","afc-5","x-liga","x-liga-2"]);
const seasonSelect = document.getElementById("seasonSelect");
if (seasonSelect) {
  const formatNote = document.getElementById("seasonFormatNote");
  const seasonContent = document.getElementById("seasonContent");
  const squadContent = document.getElementById("squadSeasonContent");
  const updateSeason = () => {
    const season = seasonSelect.value;
    const label = seasonLabels[season] || season;
    if (formatNote) {
      formatNote.textContent = sevenAsideSeasons.has(season)
        ? "Формат соревнований: 7×7 · футбол"
        : "Формат соревнований: 5×5 · футзал";
    }
    if (seasonContent) {
      const isCurrent = season === "vn-26-27";
      const matchGrid = seasonContent.querySelector(".match-grid");
      const sectionNote = seasonContent.querySelector(".section-note");
      const archiveEmpty = document.getElementById("matchArchiveEmpty");
      if (matchGrid) matchGrid.hidden = !isCurrent;
      if (sectionNote) sectionNote.hidden = !isCurrent;
      if (archiveEmpty) {
        archiveEmpty.hidden = isCurrent;
        const archiveTitle = document.getElementById("matchArchiveTitle");
        if (archiveTitle) archiveTitle.textContent = label;
      }
    }
    if (squadContent) {
      const heading = squadContent.querySelector("h3");
      const paragraph = squadContent.querySelector("p");
      if (heading) heading.textContent = `Состав · ${label}`;
      if (paragraph) paragraph.textContent = "Состав и индивидуальная статистика выбранного сезона будут опубликованы после добавления данных.";
    }
  };
  seasonSelect.addEventListener("change", updateSeason);
  updateSeason();
}
