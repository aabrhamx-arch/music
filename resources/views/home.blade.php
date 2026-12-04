<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="theme-color" content="#11101a" />
  <meta name="description" content="Discover Ethiopian music, artists, albums and videos in one place." />
  <title>Ethio Music Hub — Discover Ethiopian Music</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=Noto+Sans+Ethiopic:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="{{ asset('css/styles.css') }}" />
</head>
<body>
  <div class="app-shell">
    <aside class="sidebar" id="sidebar">
      <a class="brand" href="#" aria-label="Ethio Music Hub home">
        <span class="brand-mark">♪</span><span>ETHIO<span class="brand-accent">HUB</span></span>
      </a>
      <div class="sidebar-label" data-i18n="menu">MENU</div>
      <nav class="nav-list" aria-label="Main navigation">
        <button class="nav-link active" data-view="home"><span>⌂</span><span data-i18n="home">Home</span></button>
        <button class="nav-link" data-view="discover"><span>⌕</span><span data-i18n="discover">Discover</span></button>
        <button class="nav-link" data-view="artists"><span>♙</span><span data-i18n="artists">Artists</span></button>
        <button class="nav-link" data-view="albums"><span>▣</span><span data-i18n="albums">Albums</span></button>
        <button class="nav-link" data-view="favorites"><span>♡</span><span data-i18n="favorites">Favorites</span></button>
        <button class="nav-link" data-view="submit"><span>＋</span><span data-i18n="submitMusic">Submit music</span></button>
      </nav>
      <div class="sidebar-label library-label" data-i18n="yourLibrary">YOUR LIBRARY</div>
      <nav class="nav-list">
        <button class="nav-link" data-view="playlists"><span>☷</span><span data-i18n="playlists">Playlists</span></button>
        <button class="nav-link" data-view="admin"><span>⚙</span><span data-i18n="admin">Admin studio</span></button>
      </nav>
      <div class="sidebar-bottom">
        <div class="mini-note"><span class="pulse"></span><span data-i18n="hubNote">Your home for Ethiopian sound.</span></div>
        <div class="sidebar-foot">ETHIO MUSIC HUB <span>v1.0</span></div>
      </div>
    </aside>

    <main class="main-area">
      <header class="topbar">
        <button class="mobile-menu icon-btn" id="menuToggle" aria-label="Open menu">☰</button>
        <div class="breadcrumbs"><span data-i18n="discoverEthiopia">Discover Ethiopia</span><span class="crumb-dot">/</span><strong id="currentSection">Home</strong></div>
        <div class="top-actions">
          <label class="search-box">
            <span>⌕</span><input id="globalSearch" type="search" placeholder="Search songs, artists, albums..." data-placeholder="searchPlaceholder" />
            <kbd>⌘ K</kbd>
          </label>
          <button class="icon-btn" id="languageToggle" title="Switch language">አማ</button>
          <button class="icon-btn theme-toggle" id="themeToggle" title="Toggle theme">☼</button>
          <button class="avatar" title="Guest profile">G</button>
        </div>
      </header>

      <section class="content" id="content">
        <section class="hero">
          <div class="hero-copy">
            <div class="eyebrow"><span class="eyebrow-line"></span><span data-i18n="soundOfEthiopia">THE SOUND OF ETHIOPIA</span></div>
            <h1><span data-i18n="heroTitleA">One place.</span><br><em data-i18n="heroTitleB">Every rhythm.</em></h1>
            <p data-i18n="heroText">Explore Ethiopian music, discover new voices, and follow the sounds that connect us.</p>
            <div class="hero-buttons">
              <button class="btn btn-primary" data-action="go-discover"><span>▶</span><span data-i18n="exploreMusic">Explore music</span></button>
              <button class="btn btn-ghost" data-action="go-artists"><span data-i18n="meetArtists">Meet the artists</span><span>↗</span></button>
            </div>
            <div class="hero-stats">
              <div><strong id="songCount">0</strong><span data-i18n="songsListed">songs listed</span></div>
              <div><strong id="artistCount">0</strong><span data-i18n="artists">artists</span></div>
              <div><strong>5+</strong><span data-i18n="languages">languages</span></div>
            </div>
          </div>
          <div class="hero-art">
            <div class="hero-orbit orbit-one"></div><div class="hero-orbit orbit-two"></div>
            <div class="hero-disc"><div class="disc-center">♪</div></div>
            <div class="floating-card card-top"><span class="tiny-cover cover-gold">♫</span><span><b>Roots &amp; Rhythm</b><small data-i18n="featuredMix">Featured mix</small></span><span class="equalizer">▂▅▃</span></div>
            <div class="floating-card card-bottom"><span class="live-dot"></span><span><b data-i18n="cultureInMotion">Culture in motion</b><small data-i18n="discoverNewSounds">Discover new sounds</small></span></div>
            <div class="hero-sticker">ኢትዮጵያ<br><small>ETHIOPIA</small></div>
          </div>
        </section>

        <section class="quick-filters" aria-label="Ethiopian YouTube catalog filters">
          <button class="chip active" data-filter="All" data-filter-type="all" data-i18n="allMusic">All music</button>
          <button class="chip" data-filter="trusted" data-filter-type="source" data-i18n="trustedSources">Trusted artists &amp; publishers</button>
          <button class="chip" data-filter="popular" data-filter-type="source" data-i18n="popularChannels">Popular channels</button>
          <button class="chip" data-filter="classic" data-filter-type="era" data-i18n="classicMusic">Classic music</button>
          <span class="catalog-filters" id="catalogFilters"></span>
        </section>

        <section class="section-block" id="featuredSection">
          <div class="section-heading"><div><div class="eyebrow small-eyebrow" data-i18n="curatedForYou">CURATED FOR YOU</div><h2 data-i18n="featuredCollections">Featured collections</h2></div><button class="text-link" data-action="go-discover"><span data-i18n="viewAll">View all</span> ↗</button></div>
          <div class="collection-grid">
            <button class="collection-card collection-one" data-filter="Ethiopia" data-filter-type="country"><span class="collection-tag">01 / COUNTRY</span><strong>Ethiopia</strong><small>Music from Ethiopia</small><span class="collection-arrow">↗</span></button>
            <button class="collection-card collection-two" data-filter="Amharic" data-filter-type="language"><span class="collection-tag">02 / LANGUAGE</span><strong>Amharic</strong><small>Browse Amharic songs</small><span class="collection-arrow">↗</span></button>
            <button class="collection-card collection-three" data-filter="Afaan Oromo" data-filter-type="language"><span class="collection-tag">03 / LANGUAGE</span><strong>Afaan Oromo</strong><small>Browse Oromo songs</small><span class="collection-arrow">↗</span></button>
          </div>
        </section>

        <section class="section-block" id="songsSection">
          <div class="section-heading"><div><div class="eyebrow small-eyebrow" data-i18n="thePlaylist">THE PLAYLIST</div><h2 id="songSectionTitle" data-i18n="popularRightNow">Popular right now</h2></div><button class="text-link" data-action="go-discover"><span data-i18n="seeAllSongs">See all songs</span> ↗</button></div>
          <div class="song-list" id="songList"></div>
        </section>

        <section class="section-block" id="artistsSection">
          <div class="section-heading"><div><div class="eyebrow small-eyebrow" data-i18n="voicesOfEthiopia">VOICES OF ETHIOPIA</div><h2 data-i18n="artistsToExplore">Artists to explore</h2></div><button class="text-link" data-action="go-artists"><span data-i18n="allArtists">All artists</span> ↗</button></div>
          <div class="artist-grid" id="artistGrid"></div>
        </section>

        <section class="section-block" id="viewPanel" hidden></section>
      </section>
      <footer class="footer"><span>© 2026 ETHIO MUSIC HUB</span><span data-i18n="footerNote">Celebrating the sounds of Ethiopia.</span><a href="{{ route('about') }}">About this project ↗</a></footer>
    </main>
  </div>

  <div class="toast" id="toast" role="status" aria-live="polite"></div>
  <script src="{{ asset('js/app.js') }}"></script>
</body>
</html>
