const fs = require('fs');
const path = require('path');
const os = require('os');
const { spawnSync } = require('child_process');

const REPORTS_DIR = path.resolve(process.cwd(), 'reports');
const HTML_REPORT_PATH = path.join(REPORTS_DIR, 'cucumber-report.html');
const JSON_REPORT_PATH = path.join(REPORTS_DIR, 'cucumber-report.json');
const RERUN_PATH = path.join(REPORTS_DIR, 'rerun.txt');

const TESTER_NAME = process.env.TESTER_NAME || 'Tanisha Nipunge';

/**
 * Formats a local timestamp as YYYY-MM-DD_HH-mm-ss for sortable report filenames.
 * @param {Date} [date]
 * @returns {string}
 */
function formatReportTimestamp(date = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  return [
    date.getFullYear(),
    pad(date.getMonth() + 1),
    pad(date.getDate()),
  ].join('-') + '_' + [pad(date.getHours()), pad(date.getMinutes()), pad(date.getSeconds())].join('-');
}

/**
 * Escapes special HTML characters to prevent broken markup or XSS in stack traces.
 * @param {string} value
 * @returns {string}
 */
function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Formats Cucumber nanosecond duration into a human-readable string.
 * @param {number} nanoseconds
 * @returns {string}
 */
function formatDuration(nanoseconds) {
  const ms = Math.round((Number(nanoseconds) || 0) / 1e6);
  if (ms < 1000) return `${ms} ms`;
  const totalSeconds = ms / 1000;
  if (totalSeconds < 60) return `${totalSeconds.toFixed(2)} s`;
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = (totalSeconds % 60).toFixed(1);
  return `${minutes}m ${seconds}s`;
}

/**
 * Reads project metadata from package.json and Node os module.
 * @returns {{ testerName: string, projectName: string, projectVersion: string, browser: string, osInfo: string, nodeVersion: string, generatedAt: string }}
 */
function collectMetadata() {
  let pkg = {};
  try {
    pkg = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'package.json'), 'utf8'));
  } catch {
    pkg = {};
  }

  const playwrightVersion =
    pkg.devDependencies?.playwright ||
    pkg.devDependencies?.['@playwright/test'] ||
    pkg.dependencies?.playwright ||
    '';
  const rawBrowser = process.env.BROWSER || 'Chromium';
  const browserLabel = playwrightVersion
    ? `${rawBrowser} (Playwright ${playwrightVersion.replace(/^[\^~]/, '')})`
    : `${rawBrowser} (Playwright)`;

  return {
    testerName: TESTER_NAME,
    projectName: pkg.name || 'ApolloPharmacy_BuyMedicines',
    projectVersion: pkg.version || '1.0.0',
    browser: browserLabel,
    osInfo: `${os.type()} ${os.release()} (${os.platform()} / ${os.arch()})`,
    nodeVersion: process.version,
    generatedAt: new Date().toLocaleString(),
  };
}

/**
 * Extracts image and text attachments from Cucumber step and hook embeddings.
 * @param {object} scenario
 * @returns {{ images: Array<{ src: string, mimeType: string, source: string }>, texts: Array<{ content: string, source: string }> }}
 */
function extractAttachments(scenario) {
  const images = [];
  const texts = [];

  const collectFromList = (items, fallbackSource) => {
    for (const item of items || []) {
      const source = item.keyword
        ? `${String(item.keyword).trim()} ${item.name || ''}`.trim()
        : fallbackSource;
      for (const emb of item.embeddings || []) {
        const mimeType = emb.mime_type || emb.media?.type || '';
        const rawData = emb.data || '';
        if (!rawData) continue;

        if (mimeType.startsWith('image/')) {
          const src = rawData.startsWith('data:')
            ? rawData
            : `data:${mimeType};base64,${rawData}`;
          images.push({ src, mimeType, source });
        } else if (mimeType.startsWith('text/')) {
          const decoded = /^[A-Za-z0-9+/=]+$/.test(rawData)
            ? Buffer.from(rawData, 'base64').toString('utf8')
            : rawData;
          texts.push({ content: decoded, source });
        }
      }
    }
  };

  collectFromList(scenario.before, 'Before Hook');
  collectFromList(scenario.steps, 'Step');
  collectFromList(scenario.after, 'After Hook');

  return { images, texts };
}

/**
 * Normalizes a Cucumber JSON scenario element with status, duration, visible steps, hook errors, and attachments.
 * @param {object} feature
 * @param {object} element
 * @returns {object}
 */
function normalizeScenario(feature, element) {
  const allSteps = element.steps || [];
  const hookSteps = [
    ...(element.before || []).map((h) => ({ ...h, keyword: 'Before', hidden: true })),
    ...allSteps.filter((s) => s.hidden),
    ...(element.after || []).map((h) => ({ ...h, keyword: 'After', hidden: true })),
  ];
  const visibleSteps = allSteps.filter((s) => !s.hidden);

  const allStatuses = [...hookSteps, ...visibleSteps].map(
    (s) => (s.result?.status || 'skipped').toLowerCase()
  );

  let status = 'passed';
  if (
    allStatuses.some((s) =>
      ['failed', 'undefined', 'ambiguous'].includes(s)
    )
  ) {
    status = 'failed';
  } else if (
    allStatuses.length === 0 ||
    allStatuses.some((s) => ['skipped', 'pending'].includes(s))
  ) {
    status = 'skipped';
  }

  const durationNs = [...hookSteps, ...visibleSteps].reduce(
    (sum, s) => sum + (Number(s.result?.duration) || 0),
    0
  );

  const hookErrors = hookSteps
    .filter((h) => h.result?.status === 'failed' && h.result?.error_message)
    .map((h) => ({
      hook: h.keyword || 'Hook',
      message: h.result.error_message,
    }));

  const attachments = extractAttachments(element);

  return {
    id: element.id || `${feature.name}-${element.name}`,
    featureName: feature.name || 'Unnamed Feature',
    featureUri: feature.uri || '',
    line: element.line || '',
    keyword: element.keyword || 'Scenario',
    name: element.name || 'Unnamed Scenario',
    tags: (element.tags || []).map((t) => t.name),
    status,
    durationNs,
    visibleSteps,
    hookErrors,
    images: attachments.images,
    textAttachments: attachments.texts,
  };
}

/**
 * Parses Cucumber JSON features into normalized scenarios and summary metrics.
 * @param {Array<object>} features
 */
function analyzeResults(features) {
  const scenarios = [];
  const featureStatsMap = new Map();

  for (const feature of features) {
    const featureName = feature.name || feature.uri || 'Unnamed Feature';
    if (!featureStatsMap.has(featureName)) {
      featureStatsMap.set(featureName, {
        name: featureName,
        uri: feature.uri || '',
        passed: 0,
        failed: 0,
        skipped: 0,
      });
    }
    const fStat = featureStatsMap.get(featureName);

    for (const element of feature.elements || []) {
      if (element.type === 'background') continue;
      const scenario = normalizeScenario(feature, element);
      scenarios.push(scenario);
      fStat[scenario.status] += 1;
    }
  }

  const scenarioCounts = {
    total: scenarios.length,
    passed: scenarios.filter((s) => s.status === 'passed').length,
    failed: scenarios.filter((s) => s.status === 'failed').length,
    skipped: scenarios.filter((s) => s.status === 'skipped').length,
  };

  const stepCounts = { total: 0, passed: 0, failed: 0, skipped: 0 };
  for (const scenario of scenarios) {
    for (const step of scenario.visibleSteps) {
      stepCounts.total += 1;
      const st = (step.result?.status || 'skipped').toLowerCase();
      if (st === 'passed') stepCounts.passed += 1;
      else if (['failed', 'undefined', 'ambiguous'].includes(st)) stepCounts.failed += 1;
      else stepCounts.skipped += 1;
    }
  }

  const totalDurationNs = scenarios.reduce((sum, s) => sum + s.durationNs, 0);
  const passRate =
    scenarioCounts.total > 0
      ? ((scenarioCounts.passed / scenarioCounts.total) * 100).toFixed(1)
      : '0.0';

  return {
    scenarios,
    featureStats: Array.from(featureStatsMap.values()),
    scenarioCounts,
    stepCounts,
    totalDurationNs,
    passRate,
  };
}

/**
 * Generates an inline SVG donut chart so charts render offline without CDN dependencies.
 * @param {{ passed: number, failed: number, skipped: number }} counts
 * @param {string} centerLabel
 * @param {string} centerValue
 * @returns {string}
 */
function buildDonutChartSvg(counts, centerLabel, centerValue) {
  const total = counts.passed + counts.failed + counts.skipped;
  const radius = 52;
  const circumference = 2 * Math.PI * radius;

  if (total === 0) {
    return `
      <svg viewBox="0 0 140 140" class="donut-svg" aria-label="${escapeHtml(centerLabel)}">
        <circle cx="70" cy="70" r="${radius}" fill="none" stroke="#334155" stroke-width="16"></circle>
        <text x="70" y="66" text-anchor="middle" class="donut-value">0</text>
        <text x="70" y="84" text-anchor="middle" class="donut-label">${escapeHtml(centerLabel)}</text>
      </svg>`;
  }

  const segments = [
    { value: counts.passed, color: '#22c55e' },
    { value: counts.failed, color: '#ef4444' },
    { value: counts.skipped, color: '#f59e0b' },
  ];

  let offset = 0;
  const circles = segments
    .filter((seg) => seg.value > 0)
    .map((seg) => {
      const length = (seg.value / total) * circumference;
      const circle = `<circle cx="70" cy="70" r="${radius}" fill="none" stroke="${seg.color}" stroke-width="16" stroke-dasharray="${length.toFixed(2)} ${circumference.toFixed(2)}" stroke-dashoffset="${(-offset).toFixed(2)}" transform="rotate(-90 70 70)"></circle>`;
      offset += length;
      return circle;
    })
    .join('');

  return `
    <svg viewBox="0 0 140 140" class="donut-svg" aria-label="${escapeHtml(centerLabel)}">
      <circle cx="70" cy="70" r="${radius}" fill="none" stroke="#1e293b" stroke-width="16"></circle>
      ${circles}
      <text x="70" y="67" text-anchor="middle" class="donut-value">${escapeHtml(centerValue)}</text>
      <text x="70" y="85" text-anchor="middle" class="donut-label">${escapeHtml(centerLabel)}</text>
    </svg>`;
}

/**
 * Renders DataTable or DocString step arguments if present on a Cucumber step.
 * @param {Array<object>} args
 * @returns {string}
 */
function renderStepArguments(args) {
  if (!Array.isArray(args) || args.length === 0) return '';
  return args
    .map((arg) => {
      if (arg.content) {
        return `<pre class="step-arg">${escapeHtml(arg.content)}</pre>`;
      }
      if (Array.isArray(arg.rows)) {
        const rowsHtml = arg.rows
          .map(
            (row) =>
              `<tr>${(row.cells || []).map((cell) => `<td>${escapeHtml(cell)}</td>`).join('')}</tr>`
          )
          .join('');
        return `<table class="data-table"><tbody>${rowsHtml}</tbody></table>`;
      }
      return '';
    })
    .join('');
}

/**
 * Renders HTML for a single scenario card including step table, errors, and failure screenshots.
 * @param {object} scenario
 * @param {boolean} defaultOpen
 * @returns {string}
 */
function renderScenarioCard(scenario, defaultOpen) {
  const statusBadge = scenario.status.toUpperCase();
  const tagsHtml = scenario.tags
    .map((tag) => `<span class="tag-pill">${escapeHtml(tag)}</span>`)
    .join('');

  const stepsHtml = scenario.visibleSteps
    .map((step) => {
      const stepStatus = (step.result?.status || 'skipped').toLowerCase();
      const stepDuration = formatDuration(step.result?.duration || 0);
      const errorBlock = step.result?.error_message
        ? `<pre class="error-box">${escapeHtml(step.result.error_message)}</pre>`
        : '';
      const argsBlock = renderStepArguments(step.arguments);

      return `
        <tr class="step-row step-${escapeHtml(stepStatus)}">
          <td class="step-keyword">${escapeHtml((step.keyword || '').trim())}</td>
          <td class="step-name">
            <div>${escapeHtml(step.name || '')}</div>
            ${argsBlock}
            ${errorBlock}
          </td>
          <td class="step-duration">${escapeHtml(stepDuration)}</td>
          <td class="step-status"><span class="badge badge-${escapeHtml(stepStatus)}">${escapeHtml(stepStatus.toUpperCase())}</span></td>
        </tr>`;
    })
    .join('');

  const hookErrorsHtml = scenario.hookErrors
    .map(
      (err) =>
        `<div class="hook-error"><strong>${escapeHtml(err.hook)} Hook Error:</strong><pre class="error-box">${escapeHtml(err.message)}</pre></div>`
    )
    .join('');

  const textAttachmentsHtml = scenario.textAttachments
    .map(
      (txt) =>
        `<div class="text-attachment"><strong>Attachment (${escapeHtml(txt.source)}):</strong> ${escapeHtml(txt.content)}</div>`
    )
    .join('');

  const screenshotsHtml =
    scenario.images.length > 0
      ? `
      <div class="screenshot-gallery">
        <div class="gallery-title">Failure Screenshots (${scenario.images.length})</div>
        <div class="gallery-grid">
          ${scenario.images
            .map(
              (img, idx) => `
            <div class="screenshot-card">
              <img src="${img.src}" alt="Screenshot ${idx + 1} - ${escapeHtml(scenario.name)}" onclick="openLightbox(this.src)" />
              <div class="screenshot-caption">${escapeHtml(img.source)} — Click to enlarge</div>
            </div>`
            )
            .join('')}
        </div>
      </div>`
      : '';

  const searchIndex = `${scenario.featureName} ${scenario.name} ${scenario.tags.join(' ')}`.toLowerCase();

  return `
    <details class="scenario-card status-border-${escapeHtml(scenario.status)}" data-status="${escapeHtml(scenario.status)}" data-search="${escapeHtml(searchIndex)}" ${defaultOpen ? 'open' : ''}>
      <summary class="scenario-summary">
        <div class="scenario-title-group">
          <span class="badge badge-${escapeHtml(scenario.status)}">${escapeHtml(statusBadge)}</span>
          <div>
            <div class="scenario-name">${escapeHtml(scenario.name)}</div>
            <div class="scenario-meta">
              <span>${escapeHtml(scenario.featureName)}</span>
              ${scenario.featureUri ? `<span>• ${escapeHtml(scenario.featureUri)}:${escapeHtml(scenario.line)}</span>` : ''}
            </div>
          </div>
        </div>
        <div class="scenario-right">
          <div class="tag-list">${tagsHtml}</div>
          <span class="duration-pill">${escapeHtml(formatDuration(scenario.durationNs))}</span>
        </div>
      </summary>
      <div class="scenario-body">
        ${hookErrorsHtml}
        <table class="steps-table">
          <thead>
            <tr>
              <th>Keyword</th>
              <th>Step</th>
              <th>Duration</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            ${stepsHtml || '<tr><td colspan="4" class="empty-cell">No steps recorded.</td></tr>'}
          </tbody>
        </table>
        ${textAttachmentsHtml}
        ${screenshotsHtml}
      </div>
    </details>`;
}

/**
 * Renders the complete self-contained Extent-style HTML document.
 * @param {object} options
 * @returns {string}
 */
function buildHtmlReport({ title, subtitle, metadata, analysis, scenariosToRender, failedOnlyMode, rerunLines }) {
  const { scenarioCounts, stepCounts, featureStats, totalDurationNs, passRate } = analysis;
  const displayedFeatures = failedOnlyMode ? featureStats.filter((f) => f.failed > 0) : featureStats;

  const featureBreakdownHtml = displayedFeatures
    .map((f) => {
      const fTotal = f.passed + f.failed + f.skipped || 1;
      const pPct = ((f.passed / fTotal) * 100).toFixed(1);
      const fPct = ((f.failed / fTotal) * 100).toFixed(1);
      const sPct = ((f.skipped / fTotal) * 100).toFixed(1);
      return `
        <div class="feature-bar-row">
          <div class="feature-bar-header">
            <span class="feature-bar-name">${escapeHtml(f.name)}</span>
            <span class="feature-bar-counts">
              <span class="text-pass">${f.passed} Pass</span> ·
              <span class="text-fail">${f.failed} Fail</span> ·
              <span class="text-skip">${f.skipped} Skip</span>
            </span>
          </div>
          <div class="stacked-bar">
            <div class="bar-seg bar-pass" style="width:${pPct}%"></div>
            <div class="bar-seg bar-fail" style="width:${fPct}%"></div>
            <div class="bar-seg bar-skip" style="width:${sPct}%"></div>
          </div>
        </div>`;
    })
    .join('');

  const rerunBannerHtml =
    failedOnlyMode && rerunLines.length > 0
      ? `
      <section class="panel rerun-panel">
        <div class="panel-title">Failed Scenarios Rerun Targets (<code>reports/rerun.txt</code>)</div>
        <p class="rerun-hint">Re-run only failed scenarios using: <code>npx cucumber-js @reports/rerun.txt</code></p>
        <pre class="error-box">${escapeHtml(rerunLines.join('\n'))}</pre>
      </section>`
      : '';

  const scenariosHtml =
    scenariosToRender.length > 0
      ? scenariosToRender.map((s) => renderScenarioCard(s, failedOnlyMode || s.status === 'failed')).join('')
      : `<div class="empty-state">${
          failedOnlyMode
            ? scenarioCounts.skipped > 0
              ? `0 failed test cases (${scenarioCounts.skipped} skipped, ${scenarioCounts.passed} passed).`
              : 'All executed scenarios passed — 0 failed test cases!'
            : 'No scenario execution data found in reports/cucumber-report.json.'
        }</div>`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)}</title>
  <style>
    :root {
      --bg: #0b1120;
      --surface: #111827;
      --surface-alt: #1e293b;
      --border: #273549;
      --text: #e2e8f0;
      --muted: #94a3b8;
      --pass: #22c55e;
      --fail: #ef4444;
      --skip: #f59e0b;
      --accent: #38bdf8;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Inter, sans-serif;
      background: var(--bg);
      color: var(--text);
      line-height: 1.5;
    }
    .topbar {
      background: linear-gradient(90deg, #0f172a 0%, #172554 100%);
      border-bottom: 1px solid var(--border);
      padding: 18px 28px;
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: center;
      gap: 16px;
    }
    .brand { display: flex; align-items: center; gap: 12px; }
    .brand-badge {
      background: var(--accent);
      color: #082f49;
      font-weight: 800;
      padding: 6px 10px;
      border-radius: 6px;
      font-size: 13px;
      letter-spacing: 0.5px;
    }
    .brand h1 { margin: 0; font-size: 20px; font-weight: 700; }
    .brand p { margin: 2px 0 0; color: var(--muted); font-size: 13px; }
    .header-meta {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      font-size: 12px;
    }
    .meta-chip {
      background: rgba(15, 23, 42, 0.75);
      border: 1px solid var(--border);
      padding: 6px 10px;
      border-radius: 6px;
      color: var(--muted);
    }
    .meta-chip strong { color: var(--text); }
    .container { max-width: 1360px; margin: 0 auto; padding: 24px 28px 48px; }
    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(175px, 1fr));
      gap: 14px;
      margin-bottom: 22px;
    }
    .kpi-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 16px 18px;
    }
    .kpi-label { font-size: 12px; color: var(--muted); text-transform: uppercase; letter-spacing: 0.6px; }
    .kpi-value { font-size: 28px; font-weight: 700; margin-top: 6px; }
    .text-pass { color: var(--pass); }
    .text-fail { color: var(--fail); }
    .text-skip { color: var(--skip); }
    .text-accent { color: var(--accent); }
    .dashboard-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 16px;
      margin-bottom: 24px;
    }
    .panel {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 18px 20px;
      margin-bottom: 18px;
    }
    .panel-title { font-size: 14px; font-weight: 700; margin-bottom: 14px; color: #f8fafc; }
    .chart-wrap { display: flex; align-items: center; gap: 20px; flex-wrap: wrap; }
    .donut-svg { width: 138px; height: 138px; flex-shrink: 0; }
    .donut-value { fill: #f8fafc; font-size: 20px; font-weight: 700; }
    .donut-label { fill: var(--muted); font-size: 11px; }
    .legend { list-style: none; padding: 0; margin: 0; display: grid; gap: 8px; font-size: 13px; }
    .legend li { display: flex; align-items: center; gap: 8px; }
    .dot { width: 10px; height: 10px; border-radius: 50%; display: inline-block; }
    .dot-pass { background: var(--pass); }
    .dot-fail { background: var(--fail); }
    .dot-skip { background: var(--skip); }
    .env-table { width: 100%; border-collapse: collapse; font-size: 13px; }
    .env-table td { padding: 7px 6px; border-bottom: 1px solid var(--border); }
    .env-table td:first-child { color: var(--muted); width: 38%; }
    .feature-bar-row { margin-bottom: 12px; }
    .feature-bar-header { display: flex; justify-content: space-between; font-size: 13px; margin-bottom: 5px; gap: 8px; }
    .feature-bar-name { font-weight: 600; }
    .stacked-bar {
      height: 10px;
      background: var(--surface-alt);
      border-radius: 999px;
      overflow: hidden;
      display: flex;
    }
    .bar-seg { height: 100%; }
    .bar-pass { background: var(--pass); }
    .bar-fail { background: var(--fail); }
    .bar-skip { background: var(--skip); }
    .toolbar {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      margin-bottom: 16px;
    }
    .filter-group { display: flex; flex-wrap: wrap; gap: 8px; }
    .btn {
      background: var(--surface);
      color: var(--text);
      border: 1px solid var(--border);
      padding: 7px 13px;
      border-radius: 7px;
      font-size: 13px;
      cursor: pointer;
    }
    .btn:hover { border-color: var(--accent); }
    .btn.active { background: var(--accent); color: #082f49; font-weight: 700; border-color: var(--accent); }
    .search-input {
      background: var(--surface);
      color: var(--text);
      border: 1px solid var(--border);
      padding: 8px 12px;
      border-radius: 7px;
      min-width: 260px;
      font-size: 13px;
    }
    .scenario-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-left-width: 4px;
      border-radius: 10px;
      margin-bottom: 12px;
      overflow: hidden;
    }
    .status-border-passed { border-left-color: var(--pass); }
    .status-border-failed { border-left-color: var(--fail); }
    .status-border-skipped { border-left-color: var(--skip); }
    .scenario-summary {
      list-style: none;
      cursor: pointer;
      padding: 14px 18px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
    }
    .scenario-summary::-webkit-details-marker { display: none; }
    .scenario-title-group { display: flex; align-items: center; gap: 12px; }
    .scenario-name { font-weight: 600; font-size: 15px; }
    .scenario-meta { font-size: 12px; color: var(--muted); margin-top: 2px; }
    .scenario-right { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
    .tag-list { display: flex; flex-wrap: wrap; gap: 6px; }
    .tag-pill {
      font-size: 11px;
      background: var(--surface-alt);
      color: #cbd5e1;
      padding: 3px 8px;
      border-radius: 999px;
      border: 1px solid var(--border);
    }
    .duration-pill { font-size: 12px; color: var(--muted); white-space: nowrap; }
    .badge {
      display: inline-block;
      padding: 3px 9px;
      border-radius: 999px;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.4px;
    }
    .badge-passed { background: rgba(34, 197, 94, 0.16); color: #4ade80; border: 1px solid rgba(34, 197, 94, 0.4); }
    .badge-failed, .badge-undefined, .badge-ambiguous { background: rgba(239, 68, 68, 0.16); color: #f87171; border: 1px solid rgba(239, 68, 68, 0.4); }
    .badge-skipped, .badge-pending { background: rgba(245, 158, 11, 0.16); color: #fbbf24; border: 1px solid rgba(245, 158, 11, 0.4); }
    .scenario-body { padding: 0 18px 18px; border-top: 1px solid var(--border); }
    .steps-table { width: 100%; border-collapse: collapse; margin-top: 12px; font-size: 13px; }
    .steps-table th { text-align: left; color: var(--muted); font-weight: 600; padding: 8px; border-bottom: 1px solid var(--border); }
    .steps-table td { padding: 9px 8px; border-bottom: 1px solid #1e293b; vertical-align: top; }
    .step-keyword { width: 90px; font-weight: 700; color: var(--accent); }
    .step-duration { width: 100px; color: var(--muted); white-space: nowrap; }
    .step-status { width: 105px; }
    .error-box {
      background: #1c1017;
      border: 1px solid rgba(239, 68, 68, 0.4);
      color: #fecaca;
      padding: 10px 12px;
      border-radius: 6px;
      overflow-x: auto;
      font-size: 12px;
      margin: 8px 0 0;
      white-space: pre-wrap;
      word-break: break-word;
    }
    .step-arg {
      background: var(--surface-alt);
      padding: 8px 10px;
      border-radius: 6px;
      font-size: 12px;
      margin: 6px 0 0;
      overflow-x: auto;
    }
    .data-table { border-collapse: collapse; margin-top: 6px; font-size: 12px; }
    .data-table td { border: 1px solid var(--border); padding: 4px 8px; }
    .screenshot-gallery { margin-top: 16px; }
    .gallery-title { font-size: 13px; font-weight: 700; color: #fca5a5; margin-bottom: 10px; }
    .gallery-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 12px; }
    .screenshot-card {
      background: var(--surface-alt);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 8px;
    }
    .screenshot-card img {
      width: 100%;
      max-height: 200px;
      object-fit: cover;
      border-radius: 6px;
      cursor: zoom-in;
      display: block;
    }
    .screenshot-caption { font-size: 11px; color: var(--muted); margin-top: 6px; }
    .hook-error { margin-top: 12px; }
    .text-attachment {
      margin-top: 10px;
      padding: 8px 12px;
      border-radius: 6px;
      background: var(--surface-alt);
      font-size: 12px;
      color: #fde68a;
    }
    .empty-state {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 28px;
      text-align: center;
      color: #86efac;
      font-weight: 600;
    }
    .rerun-hint { font-size: 13px; color: var(--muted); margin-top: 0; }
    .lightbox {
      display: none;
      position: fixed;
      inset: 0;
      background: rgba(2, 6, 23, 0.9);
      align-items: center;
      justify-content: center;
      padding: 24px;
      z-index: 9999;
    }
    .lightbox.open { display: flex; }
    .lightbox img { max-width: 95vw; max-height: 92vh; border-radius: 8px; border: 1px solid var(--border); }
  </style>
</head>
<body>
  <header class="topbar">
    <div class="brand">
      <span class="brand-badge">EXTENT REPORT</span>
      <div>
        <h1>${escapeHtml(title)}</h1>
        <p>${escapeHtml(subtitle)}</p>
      </div>
    </div>
    <div class="header-meta">
      <div class="meta-chip">Tester: <strong>${escapeHtml(metadata.testerName)}</strong></div>
      <div class="meta-chip">Project: <strong>${escapeHtml(metadata.projectName)}</strong></div>
      <div class="meta-chip">Browser: <strong>${escapeHtml(metadata.browser)}</strong></div>
      <div class="meta-chip">OS: <strong>${escapeHtml(metadata.osInfo)}</strong></div>
    </div>
  </header>

  <main class="container">
    <section class="kpi-grid">
      <div class="kpi-card"><div class="kpi-label">Total Scenarios</div><div class="kpi-value">${scenarioCounts.total}</div></div>
      <div class="kpi-card"><div class="kpi-label">Passed</div><div class="kpi-value text-pass">${scenarioCounts.passed}</div></div>
      <div class="kpi-card"><div class="kpi-label">Failed</div><div class="kpi-value text-fail">${scenarioCounts.failed}</div></div>
      <div class="kpi-card"><div class="kpi-label">Skipped</div><div class="kpi-value text-skip">${scenarioCounts.skipped}</div></div>
      <div class="kpi-card"><div class="kpi-label">Pass Rate</div><div class="kpi-value text-accent">${passRate}%</div></div>
      <div class="kpi-card"><div class="kpi-label">Total Duration</div><div class="kpi-value">${escapeHtml(formatDuration(totalDurationNs))}</div></div>
    </section>

    <section class="dashboard-grid">
      <div class="panel">
        <div class="panel-title">Scenarios Pass / Fail Chart</div>
        <div class="chart-wrap">
          ${buildDonutChartSvg(scenarioCounts, 'Pass Rate', `${passRate}%`)}
          <ul class="legend">
            <li><span class="dot dot-pass"></span> Passed: <strong>${scenarioCounts.passed}</strong></li>
            <li><span class="dot dot-fail"></span> Failed: <strong>${scenarioCounts.failed}</strong></li>
            <li><span class="dot dot-skip"></span> Skipped: <strong>${scenarioCounts.skipped}</strong></li>
          </ul>
        </div>
      </div>

      <div class="panel">
        <div class="panel-title">Steps Execution Chart</div>
        <div class="chart-wrap">
          ${buildDonutChartSvg(stepCounts, 'Total Steps', String(stepCounts.total))}
          <ul class="legend">
            <li><span class="dot dot-pass"></span> Passed: <strong>${stepCounts.passed}</strong></li>
            <li><span class="dot dot-fail"></span> Failed: <strong>${stepCounts.failed}</strong></li>
            <li><span class="dot dot-skip"></span> Skipped: <strong>${stepCounts.skipped}</strong></li>
          </ul>
        </div>
      </div>

      <div class="panel">
        <div class="panel-title">Environment & Execution Metadata</div>
        <table class="env-table">
          <tr><td>Tester Name</td><td><strong>${escapeHtml(metadata.testerName)}</strong></td></tr>
          <tr><td>Project</td><td>${escapeHtml(metadata.projectName)} v${escapeHtml(metadata.projectVersion)}</td></tr>
          <tr><td>Browser</td><td>${escapeHtml(metadata.browser)}</td></tr>
          <tr><td>Operating System</td><td>${escapeHtml(metadata.osInfo)}</td></tr>
          <tr><td>Node.js Runtime</td><td>${escapeHtml(metadata.nodeVersion)}</td></tr>
          <tr><td>Generated At</td><td>${escapeHtml(metadata.generatedAt)}</td></tr>
        </table>
      </div>
    </section>

    <section class="panel">
      <div class="panel-title">${failedOnlyMode ? 'Failed Features Breakdown' : 'Feature Breakdown'}</div>
      ${
        featureBreakdownHtml ||
        `<div style="color:var(--muted);font-size:13px;">${
          failedOnlyMode ? 'No failed features.' : 'No features executed.'
        }</div>`
      }
    </section>

    ${rerunBannerHtml}

    <section class="toolbar">
      <div class="filter-group">
        <button class="btn active" onclick="filterScenarios('all', this)">All (${scenariosToRender.length})</button>
        ${
          failedOnlyMode
            ? ''
            : `<button class="btn" onclick="filterScenarios('passed', this)">Passed (${scenarioCounts.passed})</button>
               <button class="btn" onclick="filterScenarios('failed', this)">Failed (${scenarioCounts.failed})</button>
               <button class="btn" onclick="filterScenarios('skipped', this)">Skipped (${scenarioCounts.skipped})</button>`
        }
        <button class="btn" onclick="toggleAll(true)">Expand All</button>
        <button class="btn" onclick="toggleAll(false)">Collapse All</button>
      </div>
      <input type="search" class="search-input" placeholder="Search scenarios, features, or @tags..." oninput="searchScenarios(this.value)" />
    </section>

    <section id="scenario-list">
      ${scenariosHtml}
    </section>
  </main>

  <div id="lightbox" class="lightbox" onclick="this.classList.remove('open')">
    <img id="lightbox-img" src="" alt="Enlarged Failure Screenshot" />
  </div>

  <script>
    let activeFilter = 'all';
    let searchTerm = '';

    function applyFilters() {
      document.querySelectorAll('.scenario-card').forEach((card) => {
        const statusMatch = activeFilter === 'all' || card.dataset.status === activeFilter;
        const textMatch = !searchTerm || (card.dataset.search || '').includes(searchTerm);
        card.style.display = statusMatch && textMatch ? '' : 'none';
      });
    }

    function filterScenarios(status, btn) {
      activeFilter = status;
      document.querySelectorAll('.filter-group .btn').forEach((b) => b.classList.remove('active'));
      if (btn) btn.classList.add('active');
      applyFilters();
    }

    function searchScenarios(value) {
      searchTerm = (value || '').trim().toLowerCase();
      applyFilters();
    }

    function toggleAll(open) {
      document.querySelectorAll('.scenario-card').forEach((card) => {
        card.open = open;
      });
    }

    function openLightbox(src) {
      const box = document.getElementById('lightbox');
      const img = document.getElementById('lightbox-img');
      img.src = src;
      box.classList.add('open');
    }
  </script>
</body>
</html>`;
}

/**
 * Generates and overwrites custom-extent-report.html and failed-report.html from cucumber-report.json.
 */
function generateReports() {
  fs.mkdirSync(REPORTS_DIR, { recursive: true });

  if (!fs.existsSync(JSON_REPORT_PATH)) {
    console.warn(`Warning: ${JSON_REPORT_PATH} not found. Generating empty placeholder reports.`);
  }

  let features = [];
  if (fs.existsSync(JSON_REPORT_PATH)) {
    const rawJson = fs.readFileSync(JSON_REPORT_PATH, 'utf8').trim();
    features = rawJson ? JSON.parse(rawJson) : [];
  }

  let rerunLines = [];
  if (fs.existsSync(RERUN_PATH)) {
    rerunLines = fs
      .readFileSync(RERUN_PATH, 'utf8')
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);
  } else {
    fs.writeFileSync(RERUN_PATH, '', 'utf8');
  }

  const metadata = collectMetadata();
  const analysis = analyzeResults(features);
  const failedScenarios = analysis.scenarios.filter((s) => s.status === 'failed');

  const extentHtml = buildHtmlReport({
    title: 'Apollo Pharmacy — Buy Medicines Test Execution Report',
    subtitle: 'Playwright + Cucumber BDD Customized Extent-Style Report',
    metadata,
    analysis,
    scenariosToRender: analysis.scenarios,
    failedOnlyMode: false,
    rerunLines,
  });

  const failedHtml = buildHtmlReport({
    title: 'Apollo Pharmacy — Failed Test Cases Report',
    subtitle: `Failed-Only Execution Report (${failedScenarios.length} Failed)`,
    metadata,
    analysis,
    scenariosToRender: failedScenarios,
    failedOnlyMode: true,
    rerunLines,
  });

  const stamp = formatReportTimestamp();
  const extentReportPath = path.join(REPORTS_DIR, `custom-extent-report_${stamp}.html`);
  const failedReportPath = path.join(REPORTS_DIR, `failed-report_${stamp}.html`);
  const cucumberTimestampedPath = path.join(REPORTS_DIR, `cucumber-report_${stamp}.html`);

  fs.writeFileSync(extentReportPath, extentHtml, 'utf8');
  fs.writeFileSync(failedReportPath, failedHtml, 'utf8');
  if (fs.existsSync(HTML_REPORT_PATH)) {
    fs.copyFileSync(HTML_REPORT_PATH, cucumberTimestampedPath);
  }

  console.log(`Extent-style HTML report generated: ${extentReportPath}`);
  console.log(`Failed-only HTML report generated: ${failedReportPath}`);
  if (fs.existsSync(cucumberTimestampedPath)) {
    console.log(`Standard Cucumber HTML report saved: ${cucumberTimestampedPath}`);
  }
  console.log(
    `Summary -> Total: ${analysis.scenarioCounts.total}, Passed: ${analysis.scenarioCounts.passed}, Failed: ${analysis.scenarioCounts.failed}, Skipped: ${analysis.scenarioCounts.skipped}`
  );
}

/**
 * Cleans stale Cucumber base artifacts, executes cucumber-js, and generates timestamped reports even on failure.
 * @param {string[]} cucumberArgs
 */
function runWithReports(cucumberArgs) {
  fs.mkdirSync(REPORTS_DIR, { recursive: true });
  [HTML_REPORT_PATH, JSON_REPORT_PATH, RERUN_PATH].forEach((filePath) => {
    fs.rmSync(filePath, { force: true });
  });

  if (!process.env.BROWSER) {
    const profileIdx = cucumberArgs.findIndex((arg) => arg === '-p' || arg === '--profile');
    const profile = profileIdx >= 0 ? cucumberArgs[profileIdx + 1] : '';
    if (/^(chromium|firefox|webkit)$/i.test(profile || '')) {
      process.env.BROWSER = profile.charAt(0).toUpperCase() + profile.slice(1).toLowerCase();
    }
  }

  const result = spawnSync('npx', ['cucumber-js', ...cucumberArgs], {
    stdio: 'inherit',
    shell: true,
  });

  generateReports();
  process.exit(result.status ?? 1);
}

if (require.main === module) {
  const args = process.argv.slice(2);
  if (args[0] === '--run') {
    runWithReports(args.slice(1));
  } else {
    generateReports();
  }
}

module.exports = {
  analyzeResults,
  buildHtmlReport,
  collectMetadata,
  formatReportTimestamp,
  generateReports,
  runWithReports,
};
