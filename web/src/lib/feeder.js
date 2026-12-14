// Links back to the feeder that SkyStats runs on (its pages, and the live
// map's replay of a past visit) and the feeder's status card.
import { writable } from 'svelte/store';

// the feeder's setup app answers on the standard port of the same host
export function feederBase() {
    return `${window.location.protocol}//${window.location.hostname}/`;
}

function currentTheme() {
    return document.documentElement.getAttribute('data-theme') === 'daylight-dark' ? 'dark' : 'light';
}

// tar1090 replay: ?replay=YYYY-MM-DD-HH:MM (UTC, in 5-minute steps) starts the
// replay there; &icao= selects the aircraft. The start is rounded down so the
// replay begins just before the aircraft appeared.
export function replayUrl(hex, start) {
    const d = new Date(start);
    if (!hex || isNaN(d)) return null;
    d.setUTCSeconds(0, 0);
    d.setUTCMinutes(Math.floor(d.getUTCMinutes() / 5) * 5);
    const p = (n) => String(n).padStart(2, '0');
    const stamp = `${d.getUTCFullYear()}-${p(d.getUTCMonth() + 1)}-${p(d.getUTCDate())}-${p(d.getUTCHours())}:${p(d.getUTCMinutes())}`;
    return `${feederBase()}map/?replay=${stamp}&icao=${encodeURIComponent(String(hex).toLowerCase())}&k4theme=${currentTheme()}`;
}

// station name and feeder version for the name block (from the feeder's settings)
export const feederInfo = writable({ station_name: '', feeder_version: '' });
fetch('api/config')
    .then((r) => (r.ok ? r.json() : {}))
    .then((c) => feederInfo.set({ station_name: c.station_name || '', feeder_version: c.feeder_version || '' }))
    .catch(() => {});

// the feeder's status card (reception, storage, power, updates), the same one
// its own menu shows. The feeder answers this page across the port; with the
// feeder's login on, the browser sends that login along. No answer: no card.
export const feederStatus = writable(null);
function refreshStatus() {
    if (document.hidden) return;
    fetch(`${feederBase()}api/k4nza/status`, { credentials: 'include', signal: AbortSignal.timeout(15000) })
        .then((r) => (r.ok ? r.json() : null))
        .then((s) => { if (s && s.headline) feederStatus.set(s); })
        .catch(() => {});
}
refreshStatus();
setInterval(refreshStatus, 60000);
