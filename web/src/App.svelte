<script>
  import { IconSettings, IconSearch } from '@tabler/icons-svelte';
  import ThemeSelector from './components/ThemeSelector.svelte';
  import TabRouteStats from './components/TabRouteStats.svelte';
  import TabMotionStats from './components/TabMotionStats.svelte';
  import TabInterestingStats from './components/TabInterestingStats.svelte';
  import TabActivity from './components/TabActivity.svelte';
  import TabSearch from './components/TabSearch.svelte';
  import Footer from './components/Footer.svelte';
  import Settings from './components/Settings.svelte';
  import { feederBase, backToFeeder, feederInfo } from './lib/feeder.js';

  // ?q=... (a search, e.g. from the feeder home page) or ?group=Mil|Gov|Pol|Civ
  // (a whole interesting group) opens the Search tab
  const startParams = new URLSearchParams(window.location.search);
  // ?tab=records (the feeder's "Past events" link) opens that tab
  const TAB_PARAM = { activity: 'activity', routes: 'route-stat', interesting: 'interesting-stat', records: 'motion-stat', search: 'search' };
  let activeTab = startParams.get('q') || startParams.get('group') ? 'search' : (TAB_PARAM[startParams.get('tab')] || 'activity');

  const tabs = [
    { name: 'activity', label: 'Activity', component: TabActivity },
    { name: 'route-stat', label: 'Routes', component: TabRouteStats },
    { name: 'interesting-stat', label: 'Interesting', component: TabInterestingStats },
    { name: 'motion-stat', label: 'Records', component: TabMotionStats },
    { name: 'search', label: 'Search', component: TabSearch }
  ];

  function setActiveTab(tabName) {
    activeTab = tabName;
    menuOpen = false;
    window.scrollTo({ top: 0 });
  }

  // narrow windows: the sections sit behind a menu button, like the feeder's top bar
  let menuOpen = false;
  let headerEl;
  function closeMenuOutside(e) {
    // composedPath: the icon swaps on open, so e.target may already be detached
    if (menuOpen && headerEl && !e.composedPath().includes(headerEl)) menuOpen = false;
  }
  function closeMenuKey(e) {
    if (menuOpen && e.key === 'Escape') menuOpen = false;
  }

  // the SkyStats title: back to the first tab, top of the page, no ?q= / ?group= left
  function goHome() {
      activeTab = 'activity';
      try {
          const url = new URL(window.location.href);
          url.searchParams.delete('q');
          url.searchParams.delete('group');
          url.searchParams.delete('tab');
          history.replaceState(null, '', url);
      } catch (e) { /* ignore */ }
      window.scrollTo({ top: 0 });
  }

  function openSettingsModal() {
      document.getElementById("settings-modal").showModal();
  }

  function openSearch() {
      setActiveTab('search');
      window.dispatchEvent(new Event('skystats-open-search'));
  }

  // a registration clicked in another tab (lib/search.js); TabSearch runs the search
  window.addEventListener('skystats-search-for', () => setActiveTab('search'));
  // "All interesting aircraft" on the Activity tab
  window.addEventListener('skystats-open-tab', (e) => setActiveTab(e.detail));

  // "k4nza build -34", as in the feeder's top bar: the K4NZA release number only
  $: release = ($feederInfo.feeder_version.match(/-(\d+)\s*$/) || [])[1];
  $: tagline = 'k4nza build' + (release ? ' -' + release : '');
</script>

<svelte:window on:click={closeMenuOutside} on:keydown={closeMenuKey} />

<header class="dl-header" class:dl-menu-open={menuOpen} bind:this={headerEl}>
  <div class="dl-header-in">
    <div class="dl-brand">
      <button type="button" class="dl-btn dl-icon-btn dl-menu-btn" on:click={() => (menuOpen = !menuOpen)}
        aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen} aria-controls="dl-nav" title="Sections">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
          {#if menuOpen}<path d="M6 6l12 12M18 6L6 18"></path>{:else}<path d="M4 7h16M4 12h16M4 17h16"></path>{/if}
        </svg>
      </button>
      <a class="dl-btn dl-back" href={feederBase()} on:click={backToFeeder} title="Back to the feeder" aria-label="Back to the feeder">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"></path></svg><span>Feeder</span>
      </a>
      <a class="dl-title" href="./" title="Back to the first tab" on:click|preventDefault={goHome}>
        <span class="dl-title-main">SkyStats{#if $feederInfo.station_name}{' '}<span class="dl-station">{$feederInfo.station_name}</span>{/if}</span>
        <span class="dl-tagline dl-mono">{tagline}</span>
      </a>
    </div>
    <div class="dl-header-tools">
      <nav aria-label="SkyStats sections" class="dl-nav" id="dl-nav">
        {#each tabs as tab}
          <button type="button" class="dl-tab" aria-current={activeTab === tab.name ? 'page' : undefined}
            on:click={() => tab.name === 'search' ? openSearch() : setActiveTab(tab.name)}>
            {#if tab.name === 'search'}<IconSearch class="h-4 w-4" />{/if}{tab.label}
          </button>
        {/each}
      </nav>
      <div class="dl-header-btns">
        <button type="button" class="dl-btn dl-icon-btn" on:click={openSettingsModal} aria-label="Settings" title="Display settings and about">
          <IconSettings class="h-5 w-5" />
        </button>
        <ThemeSelector/>
      </div>
    </div>
  </div>
</header>

<main class="dl-main">
  {#each tabs as tab}
    <div class="{activeTab === tab.name ? 'block fade-in' : 'hidden'}">
      <svelte:component this={tab.component} active={activeTab === tab.name} />
    </div>
  {/each}

  <Footer />
</main>

<Settings />

<style>
  .dl-header { background: var(--dl-surface); border-bottom: 1px solid var(--dl-line); }
  .dl-header-in {
    max-width: 1180px;
    margin: 0 auto;
    padding: 10px 24px;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }
  .dl-brand { display: flex; align-items: center; gap: 12px; min-width: 0; }
  .dl-back { flex: none; padding: 0 14px 0 10px; }
  .dl-title { display: flex; flex-direction: column; line-height: 1.15; min-width: 0; color: var(--dl-ink); text-decoration: none; }
  .dl-title-main { font-weight: 800; font-size: 18px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .dl-station { font-weight: 600; font-size: 13px; color: var(--dl-muted); }
  .dl-tagline { font-size: 11px; font-weight: 500; color: var(--dl-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .dl-header-tools { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
  .dl-nav { display: flex; flex-wrap: wrap; gap: 2px; }
  .dl-header-btns { display: flex; gap: 6px; }
  .dl-main {
    max-width: 1180px;
    margin: 0 auto;
    padding: 36px 24px 40px;
  }

  /* -42: like the feeder's top bar - full width, the title at the left edge,
     the sections in the middle of the window, the buttons at the right edge.
     The side columns are equal unless the title needs more room; then the
     sections move right just enough, and the title is never cut. */
  @media (min-width: 1000px) {
    .dl-header-in {
      max-width: none;
      padding: 10px 16px;
      display: grid;
      grid-template-columns: minmax(max-content, 1fr) auto minmax(max-content, 1fr);
    }
    .dl-header-tools { display: contents; }
    .dl-brand { grid-column: 1; justify-self: start; }
    .dl-nav { grid-column: 2; flex-wrap: nowrap; }
    .dl-header-btns { grid-column: 3; justify-self: end; }
  }

  /* -43: narrower windows (same width as the feeder's switch): the sections
     move behind a menu button at the left; it drops down a list under the header */
  .dl-header { position: relative; z-index: 40; }
  .dl-menu-btn { display: none; flex: none; border: 0; background: transparent; }
  @media (max-width: 999.98px) {
    .dl-header-in { padding: 10px 16px; flex-wrap: nowrap; }
    .dl-brand { flex: 1 1 0; gap: 8px; }
    .dl-menu-btn { display: inline-flex; }
    .dl-header-tools { flex: none; }
    .dl-nav {
      display: none;
      position: absolute;
      top: 100%;
      left: 0;
      right: 0;
      flex-direction: column;
      flex-wrap: nowrap;
      gap: 2px;
      padding: 8px 16px 12px;
      background: var(--dl-surface);
      border-bottom: 1px solid var(--dl-line);
      box-shadow: 0 12px 24px rgba(0, 0, 0, 0.12);
    }
    .dl-menu-open .dl-nav { display: flex; }
    .dl-nav .dl-tab { justify-content: flex-start; width: 100%; }
  }
  @media (max-width: 760px) {
    .dl-main { padding: 24px 16px 32px; }
  }
  @media (max-width: 420px) {
    .dl-back span { display: none; }
    .dl-back { width: 44px; padding: 0; }
  }

  .fade-in {
    animation: fadeIn 0.3s ease-in;
  }

  @keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
  }

  /* Override the divider for DaisyUI list component, as its stopped working in recent versions */
  :global(.soft-divider > :not(:last-child).list-row)::after,
  :global(.soft-divider > :not(:last-child) .list-row)::after {
    opacity: 0.05 !important;
  }
</style>
