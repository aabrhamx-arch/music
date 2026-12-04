const translations = {
  en: {
    menu:"MENU",home:"Home",discover:"Discover",artists:"Artists",albums:"Albums",favorites:"Favorites",submitMusic:"Submit music",yourLibrary:"YOUR LIBRARY",playlists:"Playlists",admin:"Admin studio",hubNote:"Your home for Ethiopian sound.",discoverEthiopia:"Discover Ethiopia",searchPlaceholder:"Search songs, artists, albums...",soundOfEthiopia:"THE SOUND OF ETHIOPIA",heroTitleA:"One place.",heroTitleB:"Every rhythm.",heroText:"Explore Ethiopian music, discover new voices, and follow the sounds that connect us.",exploreMusic:"Explore music",meetArtists:"Meet the artists",songsListed:"songs listed",languages:"languages",featuredMix:"Featured mix",cultureInMotion:"Culture in motion",discoverNewSounds:"Discover new sounds",allMusic:"All music",trustedSources:"Trusted artists & publishers",popularChannels:"Popular channels",classicMusic:"Classic music",gospel:"Gospel",traditional:"Traditional",curatedForYou:"CURATED FOR YOU",featuredCollections:"Featured collections",viewAll:"View all",traditionalSounds:"Traditional sounds",traditionalDesc:"The heritage in every note",newWave:"The new wave",newWaveDesc:"Fresh Ethiopian sounds",gospelVoices:"Gospel voices",gospelDesc:"Music that moves the soul",thePlaylist:"THE PLAYLIST",popularRightNow:"Popular right now",seeAllSongs:"See all songs",voicesOfEthiopia:"VOICES OF ETHIOPIA",artistsToExplore:"Artists to explore",allArtists:"All artists",footerNote:"Celebrating the sounds of Ethiopia."
  },
  am: {
    menu:"ማውጫ",home:"መነሻ",discover:"አግኝ",artists:"አርቲስቶች",albums:"አልበሞች",favorites:"የምወዳቸው",submitMusic:"ሙዚቃ ያስገቡ",yourLibrary:"የእኔ ሙዚቃ",playlists:"ፕሌይሊስቶች",admin:"አስተዳደር",hubNote:"የኢትዮጵያ ድምፅ መዳረሻዎ።",discoverEthiopia:"ኢትዮጵያን ያግኙ",searchPlaceholder:"ዘፈን፣ ዘፋኝ ወይም አልበም ይፈልጉ...",soundOfEthiopia:"የኢትዮጵያ ድምፅ",heroTitleA:"አንድ ቦታ።",heroTitleB:"ሁሉም ዜማ።",heroText:"የኢትዮጵያን ሙዚቃ ያስሱ፣ አዳዲስ ድምፆችን ያግኙ።",exploreMusic:"ሙዚቃን ያስሱ",meetArtists:"አርቲስቶችን ያግኙ",songsListed:"የተዘረዘሩ ዘፈኖች",languages:"ቋንቋዎች",featuredMix:"የተመረጠ ሙዚቃ",cultureInMotion:"ባህል በእንቅስቃሴ",discoverNewSounds:"አዳዲስ ድምፆችን ያግኙ",allMusic:"ሁሉም ሙዚቃ",trustedSources:"የታመኑ አርቲስቶች እና አታሚዎች",popularChannels:"ተወዳጅ ቻናሎች",classicMusic:"ክላሲክ ሙዚቃ",gospel:"ወንጌል",traditional:"ባህላዊ",curatedForYou:"ለእርስዎ የተመረጠ",featuredCollections:"የተመረጡ ስብስቦች",viewAll:"ሁሉንም ይመልከቱ",traditionalSounds:"ባህላዊ ዜማዎች",traditionalDesc:"በእያንዳንዱ ዜማ ያለው ቅርስ",newWave:"አዲሱ ሞገድ",newWaveDesc:"አዳዲስ የኢትዮጵያ ድምፆች",gospelVoices:"የወንጌል ድምፆች",gospelDesc:"ልብን የሚነካ ሙዚቃ",thePlaylist:"የሙዚቃ ዝርዝር",popularRightNow:"አሁን ተወዳጅ",seeAllSongs:"ሁሉንም ዘፈኖች",voicesOfEthiopia:"የኢትዮጵያ ድምፆች",artistsToExplore:"ሊያውቋቸው የሚገቡ አርቲስቶች",allArtists:"ሁሉም አርቲስቶች",footerNote:"የኢትዮጵያን ድምፆች እናከብራለን።"
  }
};

let songs = [];
let pendingReviewSongs = new Map();
let isApprovingAllPending = false;
let favorites = JSON.parse(localStorage.getItem("ethioFavorites") || "[]");
let playlists = JSON.parse(localStorage.getItem("ethioPlaylists") || "[]");
let currentLanguage = localStorage.getItem("ethioLanguage") || "en";
let currentFilter = {type:"all",value:"All"};
let currentView = "home";
let searchTerm = "";

const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
function persist(){localStorage.setItem("ethioFavorites",JSON.stringify(favorites));localStorage.setItem("ethioPlaylists",JSON.stringify(playlists));}
function toast(message){const el=$("#toast");el.textContent=message;el.classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove("show"),2300);}
function escapeHTML(value=""){return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function categoryValues(song,type){if(type==="artist")return [song.artist];if(type==="country")return [song.country];return [];}
function matchesFilter(song){if(currentFilter.type==="all")return true;if(currentFilter.type==="language")return song.language===currentFilter.value;if(currentFilter.type==="source"){if(currentFilter.value==="trusted")return song.channel_tier==="trusted";return ["trusted","popular"].includes(song.channel_tier);}if(currentFilter.type==="era")return song.catalog_era==="classic";return categoryValues(song,currentFilter.type).includes(currentFilter.value);}
function matchesSearch(song){const values=[song.title,song.artist,song.album,song.language,song.country];return !searchTerm||values.join(" ").toLowerCase().includes(searchTerm.toLowerCase());}
function visibleSongs(list=songs){const filtered=list.filter(song=>matchesFilter(song)&&matchesSearch(song));if(currentFilter.type==="source"&&currentFilter.value==="popular")return filtered.sort((first,second)=>Number(second.channel_subscriber_count||0)-Number(first.channel_subscriber_count||0));if(currentFilter.type==="era"&&currentFilter.value==="classic")return filtered.sort((first,second)=>(first.published_at?Date.parse(first.published_at):Number.MAX_SAFE_INTEGER)-(second.published_at?Date.parse(second.published_at):Number.MAX_SAFE_INTEGER));return filtered;}
async function apiRequest(url,options={}){
  const headers={Accept:"application/json",...(options.body?{"Content-Type":"application/json"}:{}),...(options.headers||{})};
  const response=await fetch(url,{credentials:"same-origin",...options,headers});
  const payload=await response.json().catch(()=>({}));
  if(!response.ok){const validation=Object.values(payload.errors||{}).flat()[0];throw new Error(validation||payload.error||payload.message||`Request failed (${response.status})`);}
  return payload;
}
function renderCatalogFilters(){
  const target=$("#catalogFilters");if(!target)return;
  const groups=[
    ["language","Language",songs.map(song=>song.language)],
    ["country","Country",songs.map(song=>song.country)],
    ["artist","Artist",songs.map(song=>song.artist)]
  ];
  target.innerHTML=groups.flatMap(([type,label,values])=>[...new Set(values.filter(value=>value&&value!=="Other"))].sort().map(value=>`<button class="chip" data-filter="${escapeHTML(value)}" data-filter-type="${type}" title="Filter by ${label.toLowerCase()}: ${escapeHTML(value)}">${escapeHTML(value)}${type==="language"?"":` · ${label.toLowerCase()}`}</button>`)).join("");
  $$(".chip[data-filter]").forEach(button=>button.classList.toggle("active",button.dataset.filterType===currentFilter.type&&button.dataset.filter===currentFilter.value));
}
async function refreshCatalog(){
  try{songs=await apiRequest("/api/songs");renderCatalogFilters();renderSongs();renderArtists();if(currentView==="discover")renderIntoPanel(songs);if(currentView==="artists")renderArtistCards($("#viewArtists"));if(currentView==="favorites")setView("favorites");}
  catch(error){songs=[];renderCatalogFilters();renderSongs();renderArtists();if(currentView==="discover")renderIntoPanel([]);toast("Catalog could not load: "+error.message);}
}
function applyLanguage(){
  const dict=translations[currentLanguage];
  document.documentElement.lang=currentLanguage==="am"?"am":"en";
  $$("[data-i18n]").forEach(el=>{const key=el.dataset.i18n;if(dict[key])el.textContent=dict[key];});
  $$("[data-placeholder]").forEach(el=>{const key=el.dataset.placeholder;if(dict[key])el.placeholder=dict[key];});
  $("#languageToggle").textContent=currentLanguage==="en"?"አማ":"EN";
  localStorage.setItem("ethioLanguage",currentLanguage);
}
function renderSongs(list=songs){
  const filtered=visibleSongs(list);
  $("#songList").innerHTML=renderSongRows(filtered,"No music found. Try another search or filter.");
  $("#songCount").textContent=songs.length;
  $("#artistCount").textContent=new Set(songs.map(s=>s.artist)).size;
}
function renderSongRows(list,emptyMessage){
  return list.length?list.map((song,index)=>{
    const sourceLabel=song.channel_tier==="trusted"?"Trusted artist / publisher":song.channel_tier==="popular"?`Popular channel${song.channel_subscriber_count?` · ${Number(song.channel_subscriber_count).toLocaleString()} subscribers`:""}`:"";
    const eraLabel=song.catalog_era==="classic"?"Classic music":"";
    const details=[sourceLabel,eraLabel].filter(Boolean).join(" · ");
    return `<div class="song-row"><span class="track-number">${String(index+1).padStart(2,"0")}</span><div class="song-cover">♫</div><div><a class="song-title" href="${escapeHTML(song.url)}" target="_blank" rel="noopener noreferrer">${escapeHTML(song.title)}</a><div class="song-artist">${escapeHTML(song.artist)} · ${escapeHTML(song.language)} · ${escapeHTML(song.country)}${details?` · ${escapeHTML(details)}`:""}</div></div><div class="song-album">${escapeHTML(song.album||"Single")}</div><div class="song-duration">${escapeHTML(song.genre||"Music")}</div><div class="song-actions"><button class="small-action ${favorites.includes(song.id)?"saved":""}" data-favorite="${song.id}" title="Favorite">${favorites.includes(song.id)?"♥":"♡"}</button><a class="small-action external-action" href="${escapeHTML(song.url)}" target="_blank" rel="noopener noreferrer" title="Open on YouTube">↗</a></div></div>`;
  }).join(""):`<div class="empty-state">${emptyMessage}</div>`;
}
function renderArtistCards(target){
  if(!target)return;
  const artists=[...new Set(songs.map(song=>song.artist).filter(Boolean))].sort((first,second)=>first.localeCompare(second));
  target.innerHTML=artists.length?artists.map(name=>{const initials=name.split(/\s+/).slice(0,2).map(part=>part[0]).join("").toUpperCase();const count=songs.filter(song=>song.artist===name).length;return `<button class="artist-card" data-filter="${escapeHTML(name)}" data-filter-type="artist"><span class="artist-avatar">${escapeHTML(initials)}</span><strong>${escapeHTML(name)}</strong><small>${count} Ethiopian YouTube video(s)</small></button>`;}).join(""):`<div class="empty-state">Approved Ethiopian artists will appear here.</div>`;
}
function renderArtists(){renderArtistCards($("#artistGrid"));}
function setView(view){
  currentView=view;$("#currentSection").textContent=({home:"Home",discover:"Discover",artists:"Artists",albums:"Albums",favorites:"Favorites",submit:"Submit music",playlists:"Playlists",admin:"Admin studio"})[view]||"Home";
  $$(".nav-link").forEach(b=>b.classList.toggle("active",b.dataset.view===view));
  const panel=$("#viewPanel"),baseSections=[".hero",".quick-filters","#featuredSection","#songsSection","#artistsSection"];
  baseSections.forEach(sel=>{$(sel).hidden=sel===".quick-filters"?["home","discover"].includes(view):view!=="home";});
  panel.hidden=view==="home";
  if(view==="home"){renderSongs();return;}
  if(view==="discover"){panel.innerHTML=`<div class="view-heading"><div class="eyebrow small-eyebrow">EXPLORE THE CATALOG</div><h2>Discover Ethiopian music</h2><p>Browse YouTube links by language, country, or artist.</p></div><div class="song-list" id="viewSongList"></div>`;renderIntoPanel(songs);return;}
  if(view==="favorites"){const fav=songs.filter(s=>favorites.includes(s.id));panel.innerHTML=`<div class="view-heading"><div class="eyebrow small-eyebrow">YOUR PERSONAL COLLECTION</div><h2>Favorite songs</h2><p>Music you have saved on this device.</p></div><div class="song-list" id="viewSongList"></div>`;renderIntoPanel(fav);return;}
  if(view==="artists"){panel.innerHTML=`<div class="view-heading"><div class="eyebrow small-eyebrow">VOICES OF ETHIOPIA</div><h2>Ethiopian artists</h2><p>Select an artist to see their approved YouTube links.</p></div><div class="artist-grid" id="viewArtists"></div>`;renderArtistCards($("#viewArtists"));return;}
  if(view==="albums"){const albums=[...new Set(songs.map(s=>s.album||"Single"))];panel.innerHTML=`<div class="view-heading"><div class="eyebrow small-eyebrow">MUSIC COLLECTIONS</div><h2>Albums & collections</h2><p>Album details are based on submitted source metadata.</p></div><div class="collection-grid">${albums.map((a,i)=>`<div class="collection-card collection-${["one","two","three"][i%3]}"><span class="collection-tag">COLLECTION ${String(i+1).padStart(2,"0")}</span><strong>${escapeHTML(a)}</strong><small>${songs.filter(s=>(s.album||"Single")===a).length} listed item(s)</small></div>`).join("")}</div>`;return;}
  if(view==="playlists"){renderPlaylists();return;}
  if(view==="submit"){renderSubmission();return;}
  if(view==="admin"){renderAdmin();return;}
}
function renderIntoPanel(list){
  const el=$("#viewSongList");if(!el)return;
  el.innerHTML=renderSongRows(visibleSongs(list),"No approved music matches your search or filters yet.");
}
function renderPlaylists(){
  const panel=$("#viewPanel");
  panel.innerHTML=`<div class="view-heading"><div class="eyebrow small-eyebrow">YOUR LISTENING SPACE</div><h2>My playlists</h2><p>Playlists are saved locally in this browser for this first version.</p></div><div class="admin-layout"><div class="admin-card"><h3>Create a playlist</h3><div class="field"><label>Playlist name</label><input id="playlistName" placeholder="e.g. Weekend Ethiopian Mix"></div><button class="btn btn-primary admin-submit" id="createPlaylist">Create playlist</button></div><div class="admin-card"><h3>Your playlists</h3><div class="admin-list">${playlists.length?playlists.map((p,i)=>`<div class="admin-item"><span>♫ &nbsp;${escapeHTML(p.name)}</span><span>${p.songIds.length} songs</span></div>`).join(""):"<div class='empty-state'>No playlists created yet.</div>"}</div></div></div>`;
  $("#createPlaylist").addEventListener("click",()=>{const name=$("#playlistName").value.trim();if(!name)return toast("Enter a playlist name first.");playlists.push({name,songIds:[]});persist();renderPlaylists();toast("Playlist created.");});
}
function renderSubmission(){
  const panel=$("#viewPanel");
  panel.innerHTML=`<div class="view-heading"><div class="eyebrow small-eyebrow">ETHIOPIAN YOUTUBE CATALOG</div><h2>Submit a YouTube link</h2><p>Submit an Ethiopian music video link. A curator will review it before it appears in the catalog.</p></div>
  <div class="admin-layout"><div class="admin-card"><h3>＋ Submit a song or collection</h3><form id="communitySubmissionForm"><div class="form-grid">
    <div class="field"><label>Your name</label><input name="contributor_name" maxlength="120" placeholder="Optional"></div>
    <div class="field"><label>Song / collection title *</label><input name="title" maxlength="255" required placeholder="Music title"></div>
    <div class="field"><label>Artist / channel *</label><input name="artist" maxlength="255" required placeholder="Artist name"></div>
    <div class="field"><label>Album / collection</label><input name="album" maxlength="255" placeholder="Album name"></div>
    <div class="field"><label>Country</label><input value="Ethiopia" readonly></div>
    <div class="field"><label>Language</label><select name="language"><option>Other</option><option>Amharic</option><option>Afaan Oromo</option><option>Tigrinya</option><option>Somali</option><option>Sidama</option><option>Afar</option><option>Gedeo</option><option>Hadiya</option><option>Harari</option><option>Wolaytta</option><option>English</option></select></div>
    <div class="field"><label>Genre</label><select name="genre"><option>Other</option><option>Modern</option><option>Traditional</option><option>Gospel</option><option>Ethio-jazz</option><option>Hip-hop</option><option>Reggae</option><option>Pop</option></select></div>
    <div class="field full"><label>YouTube video link *</label><input name="source_url" type="url" required maxlength="512" placeholder="https://youtu.be/VIDEO_ID"></div>
  </div><button class="btn btn-primary admin-submit" type="submit">Send for review →</button></form></div></div>
  <p class="source-disclaimer">This catalog stores the YouTube link and music details. Selecting a song opens its video on YouTube.</p>`;
  $("#communitySubmissionForm").addEventListener("submit",async event=>{
    event.preventDefault();
    const form=event.currentTarget;
    const data=Object.fromEntries(new FormData(form));
    try{const result=await apiRequest("/api/submissions",{method:"POST",body:JSON.stringify(data)});form.reset();toast(result.message||"Submitted for curator review.");}
    catch(error){toast(error.message);}
  });
}
function renderAdmin(){
  const panel=$("#viewPanel");
  panel.innerHTML=`<div class="view-heading"><div class="eyebrow small-eyebrow">CONTENT MANAGEMENT</div><h2>Admin studio</h2><p>Review automatic discoveries and community submissions before they enter the public catalog.</p></div>
  <div class="admin-layout"><div class="admin-card"><h3>Background music collectors</h3><p id="collectorStatus" class="song-artist">Checking collector status…</p><button class="btn btn-ghost" id="runCollector">Run collection now</button></div>
    <div class="admin-card"><h3>Review queue access</h3><div class="field"><label>Admin collector token</label><input id="adminToken" type="password" autocomplete="off" placeholder="Enter ADMIN_COLLECTOR_TOKEN"></div><button class="btn btn-primary admin-submit" id="loadReviewQueue">Load pending items</button></div>
  </div><div class="section-heading" style="margin-top:28px"><div><div class="eyebrow small-eyebrow">CURATOR WORKFLOW</div><h2>Pending review</h2></div><div class="review-queue-controls"><button class="btn btn-primary" id="approveAllPending" disabled>Approve all (0)</button><button class="text-link" id="refreshReviewQueue">Refresh ↻</button></div></div><div class="admin-list" id="pendingQueue"><div class="empty-state">Enter the admin token to view and review pending items.</div></div>
  <p class="source-disclaimer">Submissions and automatically collected listings remain private until a curator approves them. Configure <code>ADMIN_COLLECTOR_TOKEN</code> in the server environment before reviewing items.</p>`;
  const tokenInput=$("#adminToken");tokenInput.value=sessionStorage.getItem("ethioAdminToken")||"";
  $("#loadReviewQueue").addEventListener("click",()=>loadPendingQueue(tokenInput.value.trim()));
  $("#refreshReviewQueue").addEventListener("click",()=>loadPendingQueue(tokenInput.value.trim()));
  $("#approveAllPending").addEventListener("click",approveAllPending);
  $("#runCollector").addEventListener("click",()=>runCollector(tokenInput.value.trim()));
  loadCollectorStatus();
  if(tokenInput.value.trim())loadPendingQueue(tokenInput.value.trim());
}
function reviewField(name,label,value,maxLength=255){return `<div class="field"><label>${label}</label><input data-review-field="${name}" value="${escapeHTML(value)}" maxlength="${maxLength}"></div>`;}
function updateApproveAllButton(isLoading=false){const button=$("#approveAllPending");if(!button)return;button.textContent=isLoading?"Loading…":`Approve all (${pendingReviewSongs.size})`;button.disabled=isLoading||pendingReviewSongs.size===0;}
function renderPendingQueue(pending){
  const queue=$("#pendingQueue");
  pendingReviewSongs=new Map(pending.map(song=>[String(song.id),song]));
  updateApproveAllButton();
  if(!pending.length){queue.innerHTML=`<div class="empty-state">No items are waiting for review.</div>`;return;}
  queue.innerHTML=pending.map(song=>`<article class="admin-card review-card" data-review-card="${song.id}"><div class="review-row"><div class="review-summary"><a class="review-song-title" href="${escapeHTML(song.url)}" target="_blank" rel="noopener noreferrer">${escapeHTML(song.title)}</a><span> · ${escapeHTML(song.artist)} · ${escapeHTML(song.language||"Other")} · Ethiopia · ${song.collection_method==="community"?"Community submission":"Automatic discovery"} · ${song.channel_tier==="trusted"?"Trusted account":song.channel_tier==="popular"?"Popular channel":"Community account"}${song.channel_subscriber_count?` · ${Number(song.channel_subscriber_count).toLocaleString()} subscribers`:""}${song.catalog_era==="classic"?" · Classic music":""}</span></div><div class="review-actions"><button class="btn btn-ghost" data-review-edit aria-expanded="false">Edit</button><button class="btn btn-primary" data-review-status="approved">Approve</button><button class="btn btn-ghost" data-review-status="rejected">Reject</button></div></div><div class="review-details" hidden><p class="song-artist">${song.contributor_name?`Submitted by ${escapeHTML(song.contributor_name)} · `:""}YouTube link: <a href="${escapeHTML(song.url)}" target="_blank" rel="noopener noreferrer">Open on YouTube ↗</a></p><div class="form-grid">
    ${reviewField("title","Title",song.title)}${reviewField("artist","Artist",song.artist)}${reviewField("album","Album",song.album||"")}${reviewField("language","Language",song.language||"Other")}${reviewField("genre","Genre",song.genre||"Other")}
  </div></div></article>`).join("");
}
async function loadCollectorStatus(){
  const target=$("#collectorStatus");if(!target)return;
  try{const result=await apiRequest("/api/collector/status");const counts=(result.counts||[]).map(item=>`${escapeHTML(item.status)}: ${Number(item.total)}`).join(" · ");const latest=result.latest?` · Last run: ${escapeHTML(result.latest.source)} ${escapeHTML(result.latest.status)} (${new Date(result.latest.created_at).toLocaleString()})`:" · No collection runs yet";const sourceRules=` · ${Number(result.trustedChannelCount||0)} trusted channel ID(s) · popular channels: ${Number(result.minimumChannelSubscribers||10000).toLocaleString()}+ subscribers · classic music searches enabled`;target.textContent=`${result.youtubeConfigured?"YouTube API connected":"YouTube API key not set"} · Country: Ethiopia only · Schedule: ${result.interval}${sourceRules}${latest}${counts?` · ${counts}`:""}`;}
  catch(error){target.textContent="Collector status unavailable: "+error.message;}
}
async function loadPendingQueue(token){
  if(!token){toast("Enter the admin token first.");return;}
  sessionStorage.setItem("ethioAdminToken",token);
  updateApproveAllButton(true);
  const queue=$("#pendingQueue");if(queue)queue.innerHTML=`<div class="empty-state">Loading pending items…</div>`;
  try{const pending=await apiRequest("/api/songs?status=pending",{headers:{"x-admin-token":token}});renderPendingQueue(pending);}
  catch(error){pendingReviewSongs=new Map();updateApproveAllButton();if(queue)queue.innerHTML=`<div class="empty-state">${escapeHTML(error.message)}</div>`;toast(error.message);}
}
async function runCollector(token){
  if(!token){toast("Enter the admin token first.");return;}
  sessionStorage.setItem("ethioAdminToken",token);
  try{const result=await apiRequest("/api/collector/run",{method:"POST",headers:{"x-admin-token":token}});const collection=result.sources?.youtube||{};const failures=(collection.failedQueries||[]).length+(collection.error?1:0);const skipped=Number(collection.skippedUntrusted||0);const nonEthiopian=Number(collection.skippedNonEthiopian||0);toast(`Collection finished: ${result.inserted} new, ${result.duplicates} duplicate.${skipped?` ${skipped} low-trust result(s) skipped.`:""}${nonEthiopian?` ${nonEthiopian} non-Ethiopian result(s) filtered.`:""}${failures?` ${failures} YouTube lookup(s) failed; check the server output.`:""}`);await loadPendingQueue(token);await loadCollectorStatus();}
  catch(error){toast(error.message);}
}
async function reviewSong(button){
  if(isApprovingAllPending)return;
  const card=button.closest("[data-review-card]");
  const actionButtons=[...card.querySelectorAll("[data-review-status]")];
  if(actionButtons.some(actionButton=>actionButton.disabled))return;
  actionButtons.forEach(actionButton=>{actionButton.dataset.originalText=actionButton.textContent;actionButton.disabled=true;});
  button.textContent=button.dataset.reviewStatus==="approved"?"Approving…":"Rejecting…";
  const fields=Object.fromEntries([...card.querySelectorAll("[data-review-field]")].map(input=>[input.dataset.reviewField,input.value.trim()]));
  const data={...fields,status:button.dataset.reviewStatus};
  const token=sessionStorage.getItem("ethioAdminToken")||"";
  try{
    await apiRequest(`/api/songs/${card.dataset.reviewCard}/review`,{method:"POST",headers:{"x-admin-token":token},body:JSON.stringify(data)});
    const songId=String(card.dataset.reviewCard);
    const pendingSong=pendingReviewSongs.get(songId);
    if(data.status==="approved"&&pendingSong){
      const approvedSong={...pendingSong,...fields,status:"approved"};
      const existingIndex=songs.findIndex(song=>String(song.id)===songId);
      if(existingIndex>=0)songs[existingIndex]=approvedSong;else songs.unshift(approvedSong);
      renderCatalogFilters();renderSongs();renderArtists();
      if(currentView==="discover")renderIntoPanel(songs);
      if(currentView==="artists")renderArtistCards($("#viewArtists"));
    }
    pendingReviewSongs.delete(songId);
    updateApproveAllButton();
    const queue=card.parentElement;
    card.remove();
    if(queue&&!queue.querySelector("[data-review-card]"))queue.innerHTML=`<div class="empty-state">No items are waiting for review.</div>`;
    toast(data.status==="approved"?"Music approved and published.":"Submission rejected.");
    void loadCollectorStatus();
  }
  catch(error){
    actionButtons.forEach(actionButton=>{actionButton.disabled=false;actionButton.textContent=actionButton.dataset.originalText;});
    toast(error.message);
  }
}
async function approveAllPending(){
  if(isApprovingAllPending)return;
  const token=sessionStorage.getItem("ethioAdminToken")||"";
  if(!token){toast("Load the review queue first.");return;}
  if(pendingReviewSongs.size===0){toast("There are no pending songs to approve.");return;}
  const queue=$("#pendingQueue");
  if(queue?.querySelector("[data-review-status]:disabled")){toast("Wait for the current review to finish.");return;}
  const approveButton=$("#approveAllPending");
  const refreshButton=$("#refreshReviewQueue");
  const rowButtons=queue?[...queue.querySelectorAll("button")]:[];
  isApprovingAllPending=true;
  rowButtons.forEach(button=>{button.disabled=true;});
  approveButton.disabled=true;
  approveButton.textContent="Approving…";
  if(refreshButton)refreshButton.disabled=true;
  try{
    const result=await apiRequest("/api/songs/approve-all",{method:"POST",headers:{"x-admin-token":token}});
    const approvedCount=Number(result.approved)||0;
    const pendingSongs=[...pendingReviewSongs.values()];
    if(approvedCount===pendingSongs.length){
      pendingSongs.forEach(song=>{
        if(!songs.some(approvedSong=>String(approvedSong.id)===String(song.id)))songs.unshift({...song,status:"approved"});
      });
      renderPendingQueue([]);
      renderCatalogFilters();renderSongs();renderArtists();
      if(currentView==="discover")renderIntoPanel(songs);
      if(currentView==="artists")renderArtistCards($("#viewArtists"));
    }else{
      await loadPendingQueue(token);
      await refreshCatalog();
    }
    toast(`Approved ${approvedCount} song${approvedCount===1?"":"s"}.`);
    void loadCollectorStatus();
  }
  catch(error){
    rowButtons.forEach(button=>{button.disabled=false;});
    updateApproveAllButton();
    toast(error.message);
  }
  finally{isApprovingAllPending=false;if(refreshButton)refreshButton.disabled=false;}
}
document.addEventListener("click",e=>{
  const edit=e.target.closest("[data-review-edit]");if(edit){const details=edit.closest("[data-review-card]").querySelector(".review-details");details.hidden=!details.hidden;edit.setAttribute("aria-expanded",String(!details.hidden));edit.textContent=details.hidden?"Edit":"Close";return;}
  const nav=e.target.closest("[data-view]");if(nav){setView(nav.dataset.view);$("#sidebar").classList.remove("open");return;}
  const action=e.target.closest("[data-action]");if(action){if(action.dataset.action==="go-discover")setView("discover");if(action.dataset.action==="go-artists")setView("artists");return;}
  const fav=e.target.closest("[data-favorite]");if(fav){const id=Number(fav.dataset.favorite);favorites=favorites.includes(id)?favorites.filter(x=>x!==id):[...favorites,id];persist();if(currentView==="home")renderSongs();else if(currentView==="favorites")setView("favorites");else if(currentView==="discover")setView("discover");toast(favorites.includes(id)?"Added to favorites":"Removed from favorites");return;}
  const review=e.target.closest("[data-review-status]");if(review){reviewSong(review);return;}
  const filter=e.target.closest("[data-filter]");if(filter){currentFilter={type:filter.dataset.filterType||"all",value:filter.dataset.filter};renderCatalogFilters();renderSongs();if(currentView==="artists")setView("discover");else if(currentView==="discover")renderIntoPanel(songs);return;}
});
$("#globalSearch").addEventListener("input",e=>{searchTerm=e.target.value;if(currentView!=="home"&&currentView!=="discover")setView("discover");if(currentView==="home")renderSongs();else if(currentView==="discover")renderIntoPanel(songs);});
$("#languageToggle").addEventListener("click",()=>{currentLanguage=currentLanguage==="en"?"am":"en";applyLanguage();toast(currentLanguage==="am"?"ቋንቋው ተቀይሯል":"Language changed");});
$("#themeToggle").addEventListener("click",()=>{document.body.classList.toggle("light");localStorage.setItem("ethioTheme",document.body.classList.contains("light")?"light":"dark");});
$("#menuToggle").addEventListener("click",()=>$("#sidebar").classList.toggle("open"));
document.addEventListener("keydown",e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==="k"){e.preventDefault();$("#globalSearch").focus();}});
if(localStorage.getItem("ethioTheme")==="light")document.body.classList.add("light");
applyLanguage();renderCatalogFilters();renderSongs();renderArtists();setView("home");refreshCatalog();
