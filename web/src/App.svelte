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
  import { feederBase, feederInfo, feederStatus } from './lib/feeder.js';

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

  // narrow windows: the menu slides in from the left, like the feeder's
  let menuOpen = false;
  function closeMenuKey(e) {
    if (menuOpen && e.key === 'Escape') menuOpen = false;
  }

  function openSettingsModal() {
      document.getElementById("settings-modal").showModal();
  }

  function openSearch() {
      setActiveTab('search');
      window.dispatchEvent(new Event('skystats-open-search'));
  }


  // the name block, as in the feeder: the station name, "k4nza build -48" under it
  $: release = ($feederInfo.feeder_version.match(/-(\d+)\s*$/) || [])[1];
  $: stationName = $feederInfo.station_name || 'ADS-B Feeder';
  // the feeder's status card (reception, storage, power, updates); hidden until it answers
  $: sys = $feederStatus;

  const svg = (d) => `<svg class="dl-ico" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const RADAR = '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9" stroke-opacity=".5"/><circle cx="12" cy="12" r="5" stroke-opacity=".75"/><path d="M12 12l6-6"/><circle cx="16.5" cy="8.5" r="1.4" fill="currentColor" stroke="none"/></svg>';
  const ICONS = {
    home: svg('<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>'),
    plane: svg('<path d="M16 10h4a2 2 0 0 1 0 4h-4l-4 7h-3l2-7h-4l-2 2h-3l2-4-2-4h3l2 2h4l-2-7h3z"/>'),
    chart: svg('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),
    radio: svg('<circle cx="12" cy="12" r="2"/><path d="M8 8a6 6 0 0 0 0 8M16 8a6 6 0 0 1 0 8M5 5a10 10 0 0 0 0 14M19 5a10 10 0 0 1 0 14"/>'),
    share: svg('<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.2 10.8l7.6-3.6M8.2 13.2l7.6 3.6"/>'),
    sliders: svg('<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>'),
    refresh: svg('<path d="M20 11a8 8 0 0 0-14.5-4.5L4 8M4 4v4h4"/><path d="M4 13a8 8 0 0 0 14.5 4.5L20 16M20 20v-4h-4"/>'),
    save: svg('<path d="M5 3h11l3 3v15H5z"/><path d="M8 3v5h8V3M8 21v-7h8v7"/>'),
    server: svg('<rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><path d="M7 7.5h.01M7 16.5h.01"/>'),
    help: svg('<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17h.01"/>'),
    ext: '<span class="dl-ext">' + svg('<path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/>') + '</span>'
  };
  // the feeder's own pages (same host, standard port); SkyStats runs on a full
  // feeder, where all of these exist
  const FEEDER_GROUPS = [
    { title: 'Station', items: [
      { path: 'sdr_setup', label: 'Radio & antenna', icon: 'radio', desc: 'USB radios, gain and reception tips' },
      { path: 'aggregators', label: 'Data sharing', icon: 'share', desc: 'Choose which flight-tracking sites get your data' },
      { path: 'setup', label: 'Setup', icon: 'sliders', desc: 'Name, location, altitude, time zone' }
    ] },
    { title: 'System', items: [
      { path: 'updates', label: 'Updates', icon: 'refresh', desc: 'Update the Pi OS and the feeder software' },
      { path: 'backup', label: 'Backup', icon: 'save', desc: 'Download your settings and SkyStats data' },
      { path: 'restore', label: 'Restore', icon: 'save', desc: 'Load settings or SkyStats data from a backup' },
      { path: 'systemmgmt', label: 'Management', icon: 'server', desc: 'Reboot, shut down, WiFi, SSH, remote access' },
      { path: 'stats/', label: 'Graphs', icon: 'chart', desc: 'Message rate, range and signal over time', newtab: true }
    ] },
    { title: 'Help', items: [
      { path: 'logs/', label: 'Logs', icon: 'help', desc: 'Live log of what the feeder is doing', newtab: true },
      { path: 'info', label: 'Support info', icon: 'help', desc: 'Versions, disk, memory, containers' },
      { path: 'support', label: 'Share diagnostics', icon: 'help', desc: 'Download anonymized logs and report a problem on GitHub' }
    ] }
  ];
</script>

<svelte:window on:keydown={closeMenuKey} />

<!-- the feeder's menu: the same sidebar on both, so SkyStats opens in the
     feeder's tab and every feeder page is one click away -->
<header class="dl-top">
  <button type="button" class="dl-btn dl-icon-btn dl-menu-btn" on:click|stopPropagation={() => (menuOpen = !menuOpen)}
    aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen} aria-controls="dl-side" title="Menu">
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
      {#if menuOpen}<path d="M6 6l12 12M18 6L6 18"></path>{:else}<path d="M4 7h16M4 12h16M4 17h16"></path>{/if}
    </svg>
  </button>
  <a class="dl-brand dl-brand-top" href={feederBase()} title="{stationName} - feeder home">
    <span class="dl-brand-icon" aria-hidden="true">{@html RADAR}</span>
    <span class="dl-brand-text"><span class="dl-brand-name">{stationName}</span><span class="dl-brand-sub">k4nza build{#if release} <b>-{release}</b>{/if}</span></span>
  </a>
  <span class="dl-top-spacer"></span>
  <button type="button" class="dl-btn dl-icon-btn" on:click={openSettingsModal} aria-label="Settings" title="Display settings and about">
    <IconSettings class="h-5 w-5" />
  </button>
  <ThemeSelector/>
</header>

{#if menuOpen}<button type="button" class="dl-backdrop" aria-label="Close menu" on:click={() => (menuOpen = false)}></button>{/if}
<aside id="dl-side" class="dl-side" class:dl-side-open={menuOpen} aria-label="Main menu">
  <a class="dl-brand dl-brand-side" href={feederBase()} title="{stationName} - feeder home">
    <span class="dl-brand-icon" aria-hidden="true">{@html RADAR}</span>
    <span class="dl-brand-text"><span class="dl-brand-name">{stationName}</span><span class="dl-brand-sub">k4nza build{#if release} <b>-{release}</b>{/if}</span></span>
  </a>
  <div class="dl-side-scroll">
    <nav class="dl-group" aria-label="Live">
      <div class="dl-group-title">Live</div>
      <a class="dl-item" href={feederBase()}>{@html ICONS.home}<span>Overview</span></a>
      <a class="dl-item" href={feederBase() + 'map/'} target="_blank" rel="noopener" title="Aircraft you receive right now (opens in a new tab)">{@html ICONS.plane}<span>Live map</span>{@html ICONS.ext}</a>
      <span class="dl-item dl-item-here" aria-current="page">{@html ICONS.chart}<span>SkyStats</span></span>
      <div class="dl-sub" role="group" aria-label="SkyStats sections">
        {#each tabs as tab}
          <button type="button" class="dl-item" aria-current={activeTab === tab.name ? 'page' : undefined}
            on:click={() => tab.name === 'search' ? openSearch() : setActiveTab(tab.name)}>
            {#if tab.name === 'search'}<IconSearch class="h-4 w-4" />{/if}<span>{tab.label}</span>
          </button>
        {/each}
      </div>
    </nav>
    {#each FEEDER_GROUPS as g}
      <nav class="dl-group" aria-label={g.title}>
        <div class="dl-group-title">{g.title}</div>
        {#each g.items as it}
          <a class="dl-item" href={feederBase() + it.path} target={it.newtab ? '_blank' : undefined} rel={it.newtab ? 'noopener' : undefined}
            title={it.desc + (it.newtab ? ' (opens in a new tab)' : '')}>{@html ICONS[it.icon]}<span>{it.label}</span>{#if it.newtab}{@html ICONS.ext}{/if}</a>
        {/each}
      </nav>
    {/each}
  </div>
  {#if sys}
    <div class="dl-sys" data-state={sys.state} aria-live="polite">
      <a class="dl-sys-head" href={feederBase()}><span class="dl-sys-dot" aria-hidden="true"></span>{sys.headline}</a>
      {#if sys.line}<span>{sys.line}</span>{/if}
      {#if sys.update}<a class="dl-sys-update" href={feederBase() + 'updates'}>{sys.update}</a>{/if}
    </div>
  {/if}
</aside>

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
  /* -48: the feeder's sidebar. Computers: fixed at the left, the name block at
     its head and the status card at its foot; a slim strip at the top right
     holds the settings and light/dark buttons. Phones and narrow windows: a
     top bar with the menu button and the name block; the sidebar slides in. */
  :global(body) { --dl-side-w: 264px; --dl-top-h: 64px; }
  .dl-top {
    position: sticky;
    top: 0;
    z-index: 40;
    height: var(--dl-top-h);
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 0 16px;
    background: var(--dl-surface);
    border-bottom: 1px solid var(--dl-line);
  }
  .dl-top-spacer { flex: 1; }
  .dl-menu-btn { flex: none; border: 0; background: transparent; }

  .dl-brand { display: flex; align-items: center; gap: 12px; min-width: 0; color: var(--dl-ink); text-decoration: none; }
  .dl-brand-icon {
    flex: none;
    width: 40px;
    height: 40px;
    border-radius: 12px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: var(--dl-accent);
    color: #fff;
  }
  .dl-brand-icon :global(svg) { width: 26px; height: 26px; }
  .dl-brand-text { display: flex; flex-direction: column; gap: 2px; min-width: 0; line-height: 1.15; }
  .dl-brand-name {
    font-family: var(--dl-mono);
    font-weight: 700;
    font-size: 15.5px;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .dl-brand-sub { font-size: 12px; font-weight: 500; color: var(--dl-muted); white-space: nowrap; }
  .dl-brand-sub b { font-weight: 700; color: var(--dl-accent-ink); }

  .dl-side {
    position: fixed;
    top: var(--dl-top-h);
    bottom: 0;
    left: 0;
    z-index: 45;
    width: min(85vw, 300px);
    display: flex;
    flex-direction: column;
    background: var(--dl-surface);
    border-right: 1px solid var(--dl-line);
    transform: translateX(-105%);
    visibility: hidden; /* closed: out of the keyboard's way too */
    transition: transform 0.2s ease, visibility 0.2s;
    box-shadow: 8px 0 24px rgba(0, 0, 0, 0.2);
  }
  .dl-side-open { transform: none; visibility: visible; }
  .dl-backdrop { position: fixed; inset: var(--dl-top-h) 0 0 0; z-index: 44; border: 0; background: rgba(2, 6, 23, 0.5); }
  .dl-brand-side { display: none; }
  .dl-side-scroll { flex: 1 1 auto; min-height: 0; overflow-y: auto; padding: 12px 10px 8px; scrollbar-width: thin; }
  .dl-group { display: flex; flex-direction: column; gap: 2px; margin-bottom: 12px; }
  .dl-group-title { font-size: 11px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: var(--dl-muted); padding: 5px 12px 4px; }
  .dl-item {
    display: flex;
    align-items: center;
    gap: 11px;
    width: 100%;
    padding: 8px 12px;
    border: 0;
    border-radius: 10px;
    background: none;
    color: var(--dl-ink);
    font: inherit;
    font-size: 14px;
    font-weight: 500;
    text-align: left;
    text-decoration: none;
    cursor: pointer;
  }
  .dl-item > span:not(.dl-ext) { flex: 1; }
  .dl-item:hover { background: var(--dl-surface-2); }
  .dl-item[aria-current="page"] { background: var(--dl-accent-soft); color: var(--dl-accent-ink); font-weight: 700; }
  .dl-item-here { cursor: default; }
  .dl-item :global(.dl-ico) { width: 20px; height: 20px; flex: none; color: var(--dl-muted); }
  .dl-item[aria-current="page"] :global(.dl-ico) { color: var(--dl-accent); }
  .dl-item :global(.dl-ext .dl-ico) { width: 14px; height: 14px; opacity: 0.6; }
  .dl-sub { display: flex; flex-direction: column; gap: 1px; margin: 0 0 4px 25px; padding-left: 6px; border-left: 1px solid var(--dl-line); }
  .dl-sub .dl-item { padding: 5px 10px; font-size: 13.5px; gap: 8px; }
  .dl-sub .dl-item[aria-current="page"] { background: none; }

  .dl-sys {
    flex: none;
    display: flex;
    flex-direction: column;
    gap: 2px;
    margin: 6px 12px 14px;
    padding: 11px 14px;
    border: 1px solid var(--dl-line);
    border-radius: 14px;
    background: var(--dl-surface-2);
    color: var(--dl-ink-2);
    font-size: 12.5px;
    --dl-good: #16a34a; --dl-good-ink: #0b6b3a; --dl-warn: #d97706; --dl-warn-ink: #92400e; --dl-bad: #dc2626; --dl-bad-ink: #b91c1c;
  }
  :global([data-theme="daylight-dark"]) .dl-sys { --dl-good: #4ade80; --dl-good-ink: #86efac; --dl-warn: #f59e0b; --dl-warn-ink: #fbbf24; --dl-bad: #ef4444; --dl-bad-ink: #fca5a5; }
  .dl-sys-head { display: flex; align-items: center; gap: 8px; font-weight: 700; font-size: 13.5px; color: var(--dl-ink); text-decoration: none; }
  .dl-sys-dot { flex: none; width: 8px; height: 8px; border-radius: 50%; background: var(--dl-muted); }
  .dl-sys[data-state="good"] .dl-sys-head { color: var(--dl-good-ink); }
  .dl-sys[data-state="good"] .dl-sys-dot { background: var(--dl-good); }
  .dl-sys[data-state="warn"] .dl-sys-head { color: var(--dl-warn-ink); }
  .dl-sys[data-state="warn"] .dl-sys-dot { background: var(--dl-warn); }
  .dl-sys[data-state="bad"] .dl-sys-head { color: var(--dl-bad-ink); }
  .dl-sys[data-state="bad"] .dl-sys-dot { background: var(--dl-bad); }
  .dl-sys-update { font-weight: 700; color: var(--dl-accent-ink); text-decoration: none; }
  .dl-sys-update:hover { text-decoration: underline; }

  .dl-main {
    max-width: 1180px;
    margin: 0 auto;
    padding: 28px 24px 40px;
  }

  @media (min-width: 992px) {
    :global(body) { padding-left: var(--dl-side-w); }
    .dl-top { justify-content: flex-end; background: var(--dl-bg); border-bottom: 0; padding: 0 24px; }
    .dl-top .dl-menu-btn, .dl-brand-top, .dl-top-spacer, .dl-backdrop { display: none; }
    .dl-side { top: 0; width: var(--dl-side-w); transform: none; visibility: visible; transition: none; box-shadow: none; z-index: 45; }
    .dl-brand-side { display: flex; flex: none; padding: 16px 16px 6px; }
    .dl-brand-side .dl-brand-icon { width: 44px; height: 44px; border-radius: 13px; }
    .dl-brand-side .dl-brand-icon :global(svg) { width: 28px; height: 28px; }
    .dl-main { padding-top: 0; }
  }
  @media (max-width: 760px) {
    .dl-main { padding: 24px 16px 32px; }
  }
  @media (max-width: 575px) {
    .dl-top { gap: 6px; padding: 0 10px; }
    .dl-brand-top { gap: 8px; }
    .dl-brand-top .dl-brand-icon { width: 36px; height: 36px; border-radius: 10px; }
    .dl-brand-top .dl-brand-name { font-size: 14px; letter-spacing: 0.02em; }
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
