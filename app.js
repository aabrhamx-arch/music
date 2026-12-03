const translations = {
  en: {
    menu:"MENU",home:"Home",discover:"Discover",artists:"Artists",albums:"Albums",favorites:"Favorites",yourLibrary:"YOUR LIBRARY",playlists:"Playlists",admin:"Admin studio",hubNote:"Your home for Ethiopian sound.",discoverEthiopia:"Discover Ethiopia",searchPlaceholder:"Search songs, artists, albums...",soundOfEthiopia:"THE SOUND OF ETHIOPIA",heroTitleA:"One place.",heroTitleB:"Every rhythm.",heroText:"Explore Ethiopian music, discover new voices, and follow the sounds that connect us.",exploreMusic:"Explore music",meetArtists:"Meet the artists",songsListed:"songs listed",languages:"languages",featuredMix:"Featured mix",cultureInMotion:"Culture in motion",discoverNewSounds:"Discover new sounds",allMusic:"All music",gospel:"Gospel",traditional:"Traditional",curatedForYou:"CURATED FOR YOU",featuredCollections:"Featured collections",viewAll:"View all",traditionalSounds:"Traditional sounds",traditionalDesc:"The heritage in every note",newWave:"The new wave",newWaveDesc:"Fresh Ethiopian sounds",gospelVoices:"Gospel voices",gospelDesc:"Music that moves the soul",thePlaylist:"THE PLAYLIST",popularRightNow:"Popular right now",seeAllSongs:"See all songs",voicesOfEthiopia:"VOICES OF ETHIOPIA",artistsToExplore:"Artists to explore",allArtists:"All artists",footerNote:"Celebrating the sounds of Ethiopia."
  },
  am: {
    menu:"ማውጫ",home:"መነሻ",discover:"አግኝ",artists:"አርቲስቶች",albums:"አልበሞች",favorites:"የምወዳቸው",yourLibrary:"የእኔ ሙዚቃ",playlists:"ፕሌይሊስቶች",admin:"አስተዳደር",hubNote:"የኢትዮጵያ ድምፅ መዳረሻዎ።",discoverEthiopia:"ኢትዮጵያን ያግኙ",searchPlaceholder:"ዘፈን፣ ዘፋኝ ወይም አልበም ይፈልጉ...",soundOfEthiopia:"የኢትዮጵያ ድምፅ",heroTitleA:"አንድ ቦታ።",heroTitleB:"ሁሉም ዜማ።",heroText:"የኢትዮጵያን ሙዚቃ ያስሱ፣ አዳዲስ ድምፆችን ያግኙ።",exploreMusic:"ሙዚቃን ያስሱ",meetArtists:"አርቲስቶችን ያግኙ",songsListed:"የተዘረዘሩ ዘፈኖች",languages:"ቋንቋዎች",featuredMix:"የተመረጠ ሙዚቃ",cultureInMotion:"ባህል በእንቅስቃሴ",discoverNewSounds:"አዳዲስ ድምፆችን ያግኙ",allMusic:"ሁሉም ሙዚቃ",gospel:"ወንጌል",traditional:"ባህላዊ",curatedForYou:"ለእርስዎ የተመረጠ",featuredCollections:"የተመረጡ ስብስቦች",viewAll:"ሁሉንም ይመልከቱ",traditionalSounds:"ባህላዊ ዜማዎች",traditionalDesc:"በእያንዳንዱ ዜማ ያለው ቅርስ",newWave:"አዲሱ ሞገድ",newWaveDesc:"አዳዲስ የኢትዮጵያ ድምፆች",gospelVoices:"የወንጌል ድምፆች",gospelDesc:"ልብን የሚነካ ሙዚቃ",thePlaylist:"የሙዚቃ ዝርዝር",popularRightNow:"አሁን ተወዳጅ",seeAllSongs:"ሁሉንም ዘፈኖች",voicesOfEthiopia:"የኢትዮጵያ ድምፆች",artistsToExplore:"ሊያውቋቸው የሚገቡ አርቲስቶች",allArtists:"ሁሉም አርቲስቶች",footerNote:"የኢትዮጵያን ድምፆች እናከብራለን።"
  }
};

const starterSongs = [
  {id:1,title:"Ethiopian Jazz Collection",artist:"Ethio Jazz Archive",album:"Jazz & Beyond",language:"Amharic",genre:"Traditional",year:"Collection",source:"YouTube",url:"https://www.youtube.com/results?search_query=Ethiopian+jazz+music",emoji:"♫",color:"linear-gradient(135deg,#b78b60,#53435f)",demo:true},
  {id:2,title:"Oromo Music Discovery",artist:"Oromo Music",album:"Oromo Sounds",language:"Afaan Oromo",genre:"Modern",year:"Collection",source:"YouTube",url:"https://www.youtube.com/results?search_query=Oromo+music",emoji:"◈",color:"linear-gradient(135deg,#558b75,#273f4c)",demo:true},
  {id:3,title:"Tigrinya Music Collection",artist:"Tigrinya Artists",album:"Northern Sounds",language:"Tigrinya",genre:"Modern",year:"Collection",source:"YouTube",url:"https://www.youtube.com/results?search_query=Tigrinya+music",emoji:"✦",color:"linear-gradient(135deg,#bd806e,#51415b)",demo:true},
  {id:4,title:"Ethiopian Gospel Collection",artist:"Ethiopian Gospel",album:"Songs of Faith",language:"Amharic",genre:"Gospel",year:"Collection",source:"YouTube",url:"https://www.youtube.com/results?search_query=Ethiopian+gospel+music",emoji:"✧",color:"linear-gradient(135deg,#8c78b7,#35435d)",demo:true},
  {id:5,title:"Traditional Krar Sounds",artist:"Traditional Ensemble",album:"Roots of Ethiopia",language:"Amharic",genre:"Traditional",year:"Collection",source:"YouTube",url:"https://www.youtube.com/results?search_query=Ethiopian+krar+traditional+music",emoji:"♬",color:"linear-gradient(135deg,#d09c54,#63464a)",demo:true}
];
const starterArtists = [
  {name:"Mulatu Astatke",genre:"Ethio-jazz",initials:"MA",color:"linear-gradient(145deg,#bd9368,#4e3b52)"},
  {name:"Aster Aweke",genre:"Contemporary",initials:"AA",color:"linear-gradient(145deg,#a879a5,#403d64)"},
  {name:"Teddy Afro",genre:"Pop / Reggae",initials:"TA",color:"linear-gradient(145deg,#cf9867,#634553)"},
  {name:"Gigi",genre:"World music",initials:"GI",color:"linear-gradient(145deg,#779d94,#394d5b)"},
  {name:"Tilahun Gessesse",genre:"Classic",initials:"TG",color:"linear-gradient(145deg,#b18d68,#4c4657)"}
];

let songs = JSON.parse(localStorage.getItem("ethioSongs") || "null") || starterSongs;
let favorites = JSON.parse(localStorage.getItem("ethioFavorites") || "[]");
let playlists = JSON.parse(localStorage.getItem("ethioPlaylists") || "[]");
let currentLanguage = localStorage.getItem("ethioLanguage") || "en";
let currentFilter = "All";
let currentView = "home";
let searchTerm = "";

const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
function persist(){localStorage.setItem("ethioSongs",JSON.stringify(songs));localStorage.setItem("ethioFavorites",JSON.stringify(favorites));localStorage.setItem("ethioPlaylists",JSON.stringify(playlists));}
function toast(message){const el=$("#toast");el.textContent=message;el.classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove("show"),2300);}
function escapeHTML(value=""){return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function applyLanguage(){
  const dict=translations[currentLanguage];
  document.documentElement.lang=currentLanguage==="am"?"am":"en";
  $$("[data-i18n]").forEach(el=>{const key=el.dataset.i18n;if(dict[key])el.textContent=dict[key];});
  $$("[data-placeholder]").forEach(el=>{const key=el.dataset.placeholder;if(dict[key])el.placeholder=dict[key];});
  $("#languageToggle").textContent=currentLanguage==="en"?"አማ":"EN";
  localStorage.setItem("ethioLanguage",currentLanguage);
}
function renderSongs(list=songs){
  const filtered=list.filter(s=>(currentFilter==="All"||s.language===currentFilter||s.genre===currentFilter)&&(!searchTerm||[s.title,s.artist,s.album,s.language,s.genre].join(" ").toLowerCase().includes(searchTerm.toLowerCase())));
  $("#songList").innerHTML=filtered.length?filtered.map((s,i)=>`
    <div class="song-row">
      <span class="track-number">${String(i+1).padStart(2,"0")}</span>
      <div class="song-cover" style="background:${s.color||"linear-gradient(135deg,#9b79b4,#34475c)"}">${escapeHTML(s.emoji||"♫")}</div>
      <div><div class="song-title">${escapeHTML(s.title)}</div><div class="song-artist">${escapeHTML(s.artist)} · ${escapeHTML(s.language)}</div></div>
      <div class="song-album">${escapeHTML(s.album||"Single")}</div>
      <div class="song-duration">${escapeHTML(s.genre||"Music")}</div>
      <div class="song-actions"><button class="small-action ${favorites.includes(s.id)?"saved":""}" data-favorite="${s.id}" title="Favorite">${favorites.includes(s.id)?"♥":"♡"}</button><button class="small-action external-action" data-song="${s.id}" title="Open source">↗</button></div>
    </div>`).join(""):`<div class="empty-state">No music found. Try another search or filter.</div>`;
  $("#songCount").textContent=songs.length;
  $("#artistCount").textContent=new Set(songs.map(s=>s.artist)).size+starterArtists.length;
}
function renderArtists(){
  $("#artistGrid").innerHTML=starterArtists.map(a=>`<button class="artist-card" data-artist="${escapeHTML(a.name)}"><span class="artist-avatar" style="background:${a.color}">${a.initials}</span><strong>${escapeHTML(a.name)}</strong><small>${escapeHTML(a.genre)}</small></button>`).join("");
}
function setView(view){
  currentView=view;$("#currentSection").textContent=({home:"Home",discover:"Discover",artists:"Artists",albums:"Albums",favorites:"Favorites",playlists:"Playlists",admin:"Admin studio"})[view]||"Home";
  $$(".nav-link").forEach(b=>b.classList.toggle("active",b.dataset.view===view));
  const panel=$("#viewPanel"),baseSections=[".hero",".quick-filters","#featuredSection","#songsSection","#artistsSection"];
  baseSections.forEach(sel=>$(sel).hidden=view!=="home");
  panel.hidden=view==="home";
  if(view==="home"){renderSongs();return;}
  if(view==="discover"){panel.innerHTML=`<div class="view-heading"><div class="eyebrow small-eyebrow">EXPLORE THE CATALOG</div><h2>Discover music</h2><p>Search and browse music gathered from external sources.</p></div><div class="song-list" id="viewSongList"></div>`;renderIntoPanel(songs);return;}
  if(view==="favorites"){const fav=songs.filter(s=>favorites.includes(s.id));panel.innerHTML=`<div class="view-heading"><div class="eyebrow small-eyebrow">YOUR PERSONAL COLLECTION</div><h2>Favorite songs</h2><p>Music you have saved on this device.</p></div><div class="song-list" id="viewSongList"></div>`;renderIntoPanel(fav);return;}
  if(view==="artists"){panel.innerHTML=`<div class="view-heading"><div class="eyebrow small-eyebrow">VOICES OF ETHIOPIA</div><h2>Artists</h2><p>Explore artist profiles. Artist records can be expanded in the admin studio.</p></div><div class="artist-grid" id="viewArtists"></div>`;$("#viewArtists").innerHTML=starterArtists.map(a=>`<div class="artist-card"><span class="artist-avatar" style="background:${a.color}">${a.initials}</span><strong>${a.name}</strong><small>${a.genre}</small></div>`).join("");return;}
  if(view==="albums"){const albums=[...new Set(songs.map(s=>s.album||"Single"))];panel.innerHTML=`<div class="view-heading"><div class="eyebrow small-eyebrow">MUSIC COLLECTIONS</div><h2>Albums & collections</h2><p>Album details are based on submitted source metadata.</p></div><div class="collection-grid">${albums.map((a,i)=>`<div class="collection-card collection-${["one","two","three"][i%3]}"><span class="collection-tag">COLLECTION ${String(i+1).padStart(2,"0")}</span><strong>${escapeHTML(a)}</strong><small>${songs.filter(s=>(s.album||"Single")===a).length} listed item(s)</small></div>`).join("")}</div>`;return;}
  if(view==="playlists"){renderPlaylists();return;}
  if(view==="admin"){renderAdmin();return;}
}
function renderIntoPanel(list){
  const el=$("#viewSongList");if(!el)return;
  el.innerHTML=list.length?list.map((s,i)=>`<div class="song-row"><span class="track-number">${String(i+1).padStart(2,"0")}</span><div class="song-cover" style="background:${s.color||"linear-gradient(135deg,#9b79b4,#34475c)"}">${escapeHTML(s.emoji||"♫")}</div><div><div class="song-title">${escapeHTML(s.title)}</div><div class="song-artist">${escapeHTML(s.artist)} · ${escapeHTML(s.language)}</div></div><div class="song-album">${escapeHTML(s.album||"Single")}</div><div class="song-duration">${escapeHTML(s.genre||"Music")}</div><div class="song-actions"><button class="small-action ${favorites.includes(s.id)?"saved":""}" data-favorite="${s.id}">${favorites.includes(s.id)?"♥":"♡"}</button><button class="small-action external-action" data-song="${s.id}">↗</button></div></div>`).join(""):`<div class="empty-state">Nothing here yet. Add music through Admin studio.</div>`;
}
function renderPlaylists(){
  const panel=$("#viewPanel");
  panel.innerHTML=`<div class="view-heading"><div class="eyebrow small-eyebrow">YOUR LISTENING SPACE</div><h2>My playlists</h2><p>Playlists are saved locally in this browser for this first version.</p></div><div class="admin-layout"><div class="admin-card"><h3>Create a playlist</h3><div class="field"><label>Playlist name</label><input id="playlistName" placeholder="e.g. Weekend Ethiopian Mix"></div><button class="btn btn-primary admin-submit" id="createPlaylist">Create playlist</button></div><div class="admin-card"><h3>Your playlists</h3><div class="admin-list">${playlists.length?playlists.map((p,i)=>`<div class="admin-item"><span>♫ &nbsp;${escapeHTML(p.name)}</span><span>${p.songIds.length} songs</span></div>`).join(""):"<div class='empty-state'>No playlists created yet.</div>"}</div></div></div>`;
  $("#createPlaylist").addEventListener("click",()=>{const name=$("#playlistName").value.trim();if(!name)return toast("Enter a playlist name first.");playlists.push({name,songIds:[]});persist();renderPlaylists();toast("Playlist created.");});
}
function renderAdmin(){
  const panel=$("#viewPanel");
  panel.innerHTML=`<div class="view-heading"><div class="eyebrow small-eyebrow">CONTENT MANAGEMENT</div><h2>Admin studio</h2><p>Add a music listing with its original source link. New entries are saved in this browser.</p></div>
  <div class="admin-layout">
    <div class="admin-card"><h3>＋ Add music listing</h3><form id="addSongForm"><div class="form-grid">
      <div class="field"><label>Song / collection title *</label><input name="title" required placeholder="Music title"></div>
      <div class="field"><label>Artist *</label><input name="artist" required placeholder="Artist name"></div>
      <div class="field"><label>Album / collection</label><input name="album" placeholder="Album name"></div>
      <div class="field"><label>Language</label><select name="language"><option>Amharic</option><option>Afaan Oromo</option><option>Tigrinya</option><option>Somali</option><option>English</option><option>Other</option></select></div>
      <div class="field"><label>Genre</label><select name="genre"><option>Modern</option><option>Traditional</option><option>Gospel</option><option>Ethio-jazz</option><option>Hip-hop</option><option>Other</option></select></div>
      <div class="field"><label>Source platform</label><select name="source"><option>YouTube</option><option>SoundCloud</option><option>Spotify</option><option>Official website</option><option>Artist submission</option></select></div>
      <div class="field full"><label>Original source URL *</label><input name="url" type="url" required placeholder="https://..."></div>
    </div><button class="btn btn-primary admin-submit" type="submit">Save listing →</button></form></div>
    <div class="admin-card"><h3>Catalog overview</h3><div class="admin-list"><div class="admin-item"><span>Total listings</span><b>${songs.length}</b></div><div class="admin-item"><span>Favorite saves (this device)</span><b>${favorites.length}</b></div><div class="admin-item"><span>Playlists (this device)</span><b>${playlists.length}</b></div></div><h3 style="margin-top:25px">Recently added</h3><div class="admin-list">${songs.slice(-5).reverse().map(s=>`<div class="admin-item"><span>${escapeHTML(s.title)}<br><small style="color:var(--muted)">${escapeHTML(s.artist)}</small></span><span class="status">● Saved locally</span></div>`).join("")}</div></div>
  </div><p class="source-disclaimer">This starter version stores data in browser localStorage. It does not yet have a secure multi-user database, API harvesting, moderation workflow, or production admin authentication. Use only links and media you are authorized to list or embed.</p>`;
  $("#addSongForm").addEventListener("submit",e=>{e.preventDefault();const data=Object.fromEntries(new FormData(e.currentTarget));if(!/^https?:\/\//i.test(data.url))return toast("Please enter a valid http(s) URL.");const duplicate=songs.some(s=>s.url===data.url);if(duplicate)return toast("This source URL is already listed.");songs.push({...data,id:Date.now(),emoji:"♫",color:"linear-gradient(135deg,#947ab8,#3b5262)"});persist();renderAdmin();$("#songCount").textContent=songs.length;toast("Music listing saved.");});
}
function openSong(id){
  const s=songs.find(x=>x.id===Number(id));if(!s)return;
  $("#songDialogBody").innerHTML=`<div class="modal-cover" style="background:${s.color||"linear-gradient(135deg,#a87cba,#34324e)"}">${escapeHTML(s.emoji||"♫")}</div><div class="eyebrow small-eyebrow">${escapeHTML(s.language)} · ${escapeHTML(s.genre)}</div><h2>${escapeHTML(s.title)}</h2><p>By ${escapeHTML(s.artist)} · ${escapeHTML(s.album||"Single")}<br>Source: ${escapeHTML(s.source||"External platform")}</p><div class="modal-actions"><a class="btn btn-primary" href="${escapeHTML(s.url)}" target="_blank" rel="noopener noreferrer">Open original source ↗</a><button class="btn btn-ghost" data-favorite="${s.id}">${favorites.includes(s.id)?"♥ Saved":"♡ Save"}</button></div><p class="source-disclaimer">Playback opens the original platform. Ethio Music Hub does not host or copy this audio.</p>`;
  $("#songDialog").showModal();
}
document.addEventListener("click",e=>{
  const nav=e.target.closest("[data-view]");if(nav){setView(nav.dataset.view);$("#sidebar").classList.remove("open");return;}
  const action=e.target.closest("[data-action]");if(action){if(action.dataset.action==="go-discover")setView("discover");if(action.dataset.action==="go-artists")setView("artists");return;}
  const fav=e.target.closest("[data-favorite]");if(fav){const id=Number(fav.dataset.favorite);favorites=favorites.includes(id)?favorites.filter(x=>x!==id):[...favorites,id];persist();if(currentView==="home")renderSongs();else if(currentView==="favorites")setView("favorites");else if(currentView==="discover")setView("discover");toast(favorites.includes(id)?"Added to favorites":"Removed from favorites");return;}
  const song=e.target.closest("[data-song]");if(song){openSong(song.dataset.song);return;}
  const filter=e.target.closest("[data-filter]");if(filter){currentFilter=filter.dataset.filter;$$(".chip").forEach(c=>c.classList.toggle("active",c===filter));renderSongs();return;}
  const collection=e.target.closest("[data-filter-collection]");if(collection){currentFilter=collection.dataset.filterCollection;setView("discover");return;}
  const artist=e.target.closest("[data-artist]");if(artist){toast("Artist profile: "+artist.dataset.artist+" — profile details can be added in a future release.");}
});
$("#globalSearch").addEventListener("input",e=>{searchTerm=e.target.value; if(currentView!=="home"&&currentView!=="discover")setView("discover");if(currentView==="home")renderSongs();else if(currentView==="discover")renderIntoPanel(songs.filter(s=>[s.title,s.artist,s.album,s.language,s.genre].join(" ").toLowerCase().includes(searchTerm.toLowerCase())));});
$("#languageToggle").addEventListener("click",()=>{currentLanguage=currentLanguage==="en"?"am":"en";applyLanguage();toast(currentLanguage==="am"?"ቋንቋው ተቀይሯል":"Language changed");});
$("#themeToggle").addEventListener("click",()=>{document.body.classList.toggle("light");localStorage.setItem("ethioTheme",document.body.classList.contains("light")?"light":"dark");});
$("#menuToggle").addEventListener("click",()=>$("#sidebar").classList.toggle("open"));
$("#songDialog").addEventListener("click",e=>{if(e.target===$("#songDialog"))$("#songDialog").close();});
document.addEventListener("keydown",e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==="k"){e.preventDefault();$("#globalSearch").focus();}});
if(localStorage.getItem("ethioTheme")==="light")document.body.classList.add("light");
applyLanguage();renderSongs();renderArtists();setView("home");
