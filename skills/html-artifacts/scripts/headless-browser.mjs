// Shared headless Edge/Chrome launcher for the artifact scripts.
// Edge on Windows relaunches itself unless --edge-skip-compat-layer-relaunch is passed up front: without it --dump-dom prints
// nothing, and killing the spawned process leaves the real browser running. So the flag is always set, and anything still using
// the temp work folder is killed on exit.
import { existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { basename, join } from 'node:path';

export const findBrowser = () => [
  process.env.BROWSER,
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/microsoft-edge', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
].find(p => p && existsSync(p));

// Returns run(extraArgs): runs the browser on <workDir>/profile with a hard timeout and returns its stdout.
export function headless(browser, workDir, baseArgs = [], { timeout = 90000 } = {}) {
  process.on('exit', () => {
    if (process.platform !== 'win32') return;
    try { execFileSync('powershell', ['-NoProfile', '-Command', `Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -like '*${basename(workDir)}*' } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }`], { stdio: 'ignore', timeout: 15000 }); } catch {}
  });
  return extra => execFileSync(browser, ['--headless=new', '--disable-gpu', '--edge-skip-compat-layer-relaunch', `--user-data-dir=${join(workDir, 'profile')}`, ...baseArgs, ...extra],
    { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 64 * 1024 * 1024, timeout, killSignal: 'SIGKILL' });
}
