const menuToggle=document.getElementById("menuToggle"),mainNav=document.getElementById("mainNav");
if(menuToggle&&mainNav){menuToggle.addEventListener("click",()=>{const open=mainNav.classList.toggle("open");menuToggle.setAttribute("aria-expanded",String(open));menuToggle.textContent=open?"×":"☰"});mainNav.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{mainNav.classList.remove("open");menuToggle.setAttribute("aria-expanded","false");menuToggle.textContent="☰"}))}
const year=document.getElementById("year");if(year)year.textContent=new Date().getFullYear();
const DATA=window.AFC_DATA||{matches:[],rosters:{},seasonLabels:{}};
const label=s=>DATA.seasonLabels[s]||s;
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const slug=s=>encodeURIComponent(s);
const allPlayers=()=>{const set=new Set();Object.values(DATA.rosters).forEach(groups=>groups.forEach(([_,ps])=>ps.forEach(([n])=>set.add(n))));DATA.matches.forEach(m=>[...m.goals,...m.assists].forEach(x=>set.add(x.player)));return [...set].sort((a,b)=>a.localeCompare(b,"ru"))};
const statsFor=(player,season)=>{let goals=0,assists=0,played=[];DATA.matches.filter(m=>!season||m.season===season).forEach(m=>{const g=m.goals.find(x=>x.player===player),a=m.assists.find(x=>x.player===player);if(g||a){goals+=g?.count||0;assists+=a?.count||0;played.push({match:m,goals:g?.count||0,assists:a?.count||0})}});return {goals,assists,played}};
const matchHref=m=>`match.html?id=${encodeURIComponent(m.id)}`;
function renderRoster(season){
 const target=document.getElementById("squadSeasonContent");if(!target)return;
 if(season==="vn-26-27"){target.innerHTML='<div class="season-archive-empty"><h3>Чемпионат ВН 26-27</h3><p>Футзальный состав будет добавлен отдельно после подготовки фотографий игроков.</p></div>';return}
 const groups=DATA.rosters[season];if(!groups){target.innerHTML='<p>Состав не найден.</p>';return}
 let html="";
 groups.forEach(([group,players])=>{html+=`<section class="roster-group"><div class="roster-group-heading"><h3>${esc(group)}</h3><span>${players.length} ИГРОКОВ</span></div><div class="roster-grid">`;
 players.forEach(([name,num])=>{const st=statsFor(name,season);html+=`<a class="roster-card roster-card-link" href="player.html?name=${slug(name)}&season=${season}"><div class="roster-number">${num?"#"+esc(num):"—"}</div><div class="roster-player"><span class="roster-player-name">${esc(name)}</span><span class="roster-player-position">${esc(group)}</span><span class="roster-player-stats">${st.goals} Г · ${st.assists} А</span></div></a>`});
 html+="</div></section>"});
 const rosterNames=new Set(groups.flatMap(g=>g[1].map(p=>p[0]))),other=allPlayers().filter(n=>!rosterNames.has(n)&&statsFor(n,season).played.length);
 if(other.length)html+=`<div class="data-warning"><b>Результативные действия игроков, которых нет в составе ${esc(label(season))}</b><p>${other.map(n=>`${esc(n)} (${statsFor(n,season).goals} Г · ${statsFor(n,season).assists} А)`).join(" · ")}</p><small>Проверьте, пожалуйста, принадлежность этих игроков к сезону. Они не добавлены в состав автоматически.</small></div>`;
 html+=`<section class="season-stats"><h3>СТАТИСТИКА СЕЗОНА</h3><div class="stats-table-wrap"><table class="player-stats-table"><thead><tr><th>Игрок</th><th>Голы</th><th>Ассисты</th></tr></thead><tbody>`;
 groups.forEach(([, groupPlayers]) => {
  groupPlayers.forEach(([n]) => {
    const st = statsFor(n, season);
    html += `<tr><td><a href="player.html?name=${slug(n)}&season=${season}">${esc(n)}</a></td><td>${st.goals}</td><td>${st.assists}</td></tr>`;
  });
});
 html+="</tbody></table></div></section>";target.innerHTML=html;
}
function renderMatches(season){
 const target=document.getElementById("seasonContent");if(!target)return;
 if(season==="vn-26-27"){target.innerHTML='<div class="season-archive-empty"><h3>Чемпионат ВН 26-27</h3><p>Исторические результаты этого сезона пока не предоставлены.</p></div>';return}
 const list=DATA.matches.filter(m=>m.season===season);if(!list.length){target.innerHTML='<div class="season-archive-empty"><p>Матчи сезона не найдены.</p></div>';return}
 target.innerHTML=`<div class="match-grid archive-match-grid">${list.map(m=>{const [h,a]=m.score.split(":");const home=m.home.includes("Трубичино"),win=home?+h>+a:+a>+h,draw=+h===+a;return `<a class="match-card archive-match-card" href="${matchHref(m)}"><div class="match-meta"><span>${esc(label(m.season))} · ${esc(m.round)}</span><span>${esc(m.date)}${m.year?", "+m.year:""}</span></div><div class="score-row"><div class="team-side"><div class="mini-crest">${m.home.includes("Трубичино")?'<img src="assets/club-crest.webp" alt="Эмблема клуба">':'<span>•</span>'}</div><strong>${esc(m.home)}</strong></div><div class="score"><b>${esc(h)}</b><i>:</i><b>${esc(a)}</b></div><div class="team-side opponent"><div class="opponent-crest">${m.away.includes("Трубичино")?'<img src="assets/club-crest.webp" alt="Эмблема клуба">':'•'}</div><strong>${esc(m.away)}</strong></div></div><div class="match-footer"><span class="${draw?"draw-dot":win?"win-dot":"loss-dot"}"></span>${draw?"НИЧЬЯ":win?"ПОБЕДА АФК «ТРУБИЧИНО»":"ПОРАЖЕНИЕ"} <span class="match-number">${esc(m.time)}</span></div></a>`}).join("")}</div>`;
}
function renderMatchPage(){
 const target=document.getElementById("matchDetail");if(!target)return;const id=new URLSearchParams(location.search).get("id"),m=DATA.matches.find(x=>x.id===id);
 if(!m){target.innerHTML='<div class="season-archive-empty"><h2>Матч не найден</h2><a href="matches.html">Вернуться к матчам</a></div>';return}
 const [h,a]=m.score.split(":");
 const rows=arr=>arr.length?arr.map(x=>`<li><a href="player.html?name=${slug(x.player)}">${esc(x.player)}</a><b>${x.count>1?`×${x.count}`:"1"}</b></li>`).join(""):'<li class="empty-protocol">Индивидуальные данные не предоставлены</li>';
 target.innerHTML=`<div class="match-detail-top"><a class="arrow-link" href="matches.html?season=${m.season}">← К архиву матчей</a><span>${esc(label(m.season))} · ${esc(m.round)}</span></div><div class="match-detail-score"><p>${esc(m.date)}${m.year?", "+m.year:""} · ${esc(m.time)}</p><div class="detail-score-line"><strong>${esc(m.home)}</strong><b>${esc(h)} : ${esc(a)}</b><strong>${esc(m.away)}</strong></div></div>${m.note?`<p class="match-note">${esc(m.note)}</p>`:""}<div class="protocol-grid"><section class="protocol-card"><h2>⚽ ГОЛЫ</h2><ul>${rows(m.goals)}</ul></section><section class="protocol-card"><h2>🅰️ ГОЛЕВЫЕ ПЕРЕДАЧИ</h2><ul>${rows(m.assists)}</ul></section></div>${m.shootout.length?`<section class="protocol-card shootout-card"><h2>СЕРИЯ ПОСЛЕМАТЧЕВЫХ УДАРОВ</h2><ol>${m.shootout.map(x=>`<li>${esc(x)}</li>`).join("")}</ol></section>`:""}<p class="protocol-footnote">Голы и передачи приведены по предоставленным клубным публикациям. Автоголы не записываются игрокам АФК. Пенальти в серии и буллиталити не входят в статистику голов.</p>`;
}
function renderPlayerPage(){
 const target=document.getElementById("playerDetail");if(!target)return;const name=new URLSearchParams(location.search).get("name");if(!name||!allPlayers().includes(name)){target.innerHTML='<h2>Игрок не найден</h2>';return}
 const seasons=Object.keys(DATA.rosters),membership=seasons.filter(s=>DATA.rosters[s].some(g=>g[1].some(p=>p[0]===name)));
 let totalG=0,totalA=0;const birthEntries=membership.map(s=>({season:s,date:(DATA.playerBirthdaysBySeason?.[s]?.[name]||DATA.playerBirthdays?.[name]||"не указана")})).filter(x=>x.date!=="не указана");const uniqueBirthdays=[...new Set(birthEntries.map(x=>x.date))];const birthText=uniqueBirthdays.length===0?"не указана":uniqueBirthdays.length===1?uniqueBirthdays[0]:birthEntries.map(x=>`${label(x.season)}: ${x.date}`).join("; ");let html=`<div class="player-profile-head"><div class="player-avatar">${esc(name.split(" ").map(x=>x[0]).slice(0,2).join(""))}</div><div><div class="eyebrow">ИГРОК АФК «ТРУБИЧИНО»</div><h1>${esc(name)}</h1><p>Дата рождения: <b>${esc(birthText)}</b></p><p>Сезоны в составе: ${membership.map(label).join(", ")||"не указаны"}</p></div></div><section class="season-stats"><h2>НОМЕРА И ПОЗИЦИИ ПО СЕЗОНАМ</h2><div class="stats-table-wrap"><table class="player-stats-table"><thead><tr><th>Сезон</th><th>Номер</th><th>Позиция</th></tr></thead><tbody>`;
 seasons.forEach(s=>{const found=DATA.rosters[s].flatMap(([pos,ps])=>ps.filter(p=>p[0]===name).map(p=>({pos,num:p[1]})));if(found.length)found.forEach(x=>html+=`<tr><td>${esc(label(s))}</td><td>${x.num? "#"+esc(x.num):"—"}</td><td>${esc(x.pos)}</td></tr>`)});html+=`</tbody></table></div></section><section class="season-stats"><h2>СТАТИСТИКА ПО СЕЗОНАМ</h2><div class="stats-table-wrap"><table class="player-stats-table"><thead><tr><th>Сезон</th><th>Голы</th><th>Ассисты</th><th>Матчи с результативными действиями</th></tr></thead><tbody>`;
 seasons.forEach(s=>{const st=statsFor(name,s);totalG+=st.goals;totalA+=st.assists;html+=`<tr><td>${esc(label(s))}</td><td>${st.goals}</td><td>${st.assists}</td><td>${st.played.length}</td></tr>`});
 html+=`</tbody><tfoot><tr><th>Всего</th><th>${totalG}</th><th>${totalA}</th><th>—</th></tr></tfoot></table></div></section><section class="season-stats"><h2>МАТЧИ С РЕЗУЛЬТАТИВНЫМИ ДЕЙСТВИЯМИ</h2><div class="player-match-list">`;
 let items=[];seasons.forEach(s=>statsFor(name,s).played.forEach(x=>items.push(x)));html+=items.length?items.map(x=>`<a href="${matchHref(x.match)}"><span>${esc(label(x.match.season))} · ${esc(x.match.date)} · ${esc(x.match.round)}</span><b>${esc(x.match.home)} ${esc(x.match.score)} ${esc(x.match.away)}</b><small>${x.goals?x.goals+" гол(а) ":""}${x.assists?x.assists+" ассист(а)":""}</small></a>`).join(""):'<p>Результативных действий в переданных протоколах нет.</p>';
 target.innerHTML=html+"</div></section>";
}
const seasonSelect=document.getElementById("seasonSelect");
if(seasonSelect){const format=document.getElementById("seasonFormatNote");const sync=()=>{const s=seasonSelect.value;if(format)format.textContent=s==="vn-26-27"?"Формат соревнований: 5×5 · футзал":"Формат соревнований: 7×7 · футбол";if(document.getElementById("seasonContent"))renderMatches(s);if(document.getElementById("squadSeasonContent"))renderRoster(s)};const querySeason=new URLSearchParams(location.search).get("season");if(querySeason&&seasonSelect.querySelector(`option[value="${querySeason}"]`))seasonSelect.value=querySeason;seasonSelect.addEventListener("change",sync);sync()}
renderMatchPage();renderPlayerPage();
