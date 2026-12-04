// Links from one SkyStats view to another (a registration, a type, a group
// card header, "All interesting aircraft") open in a NEW browser tab, so the
// page the user clicked from keeps its place. The new tab keeps the light/dark
// theme (k4theme). App.svelte reads ?q=, ?group= and ?tab= at start.
function openInNewTab(params) {
    const url = new URL(window.location.href);
    url.search = '';
    url.hash = '';
    for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
    const dark = document.documentElement.getAttribute('data-theme') === 'daylight-dark';
    url.searchParams.set('k4theme', dark ? 'dark' : 'light');
    window.open(url.toString(), '_blank');
}

// Search the whole history for this text (a registration, hex or type code).
export function searchFor(text) {
    const q = String(text || '').trim();
    if (!q) return;
    openInNewTab({ q });
}

// List every aircraft of one interesting group ever seen (Mil, Gov, Pol or Civ).
export function searchGroup(group) {
    if (!group) return;
    openInNewTab({ group });
}

// Open one of the SkyStats sections (activity, routes, interesting, records, search).
export function openSection(tab) {
    if (!tab) return;
    openInNewTab({ tab });
}
