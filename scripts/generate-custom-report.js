const fs = require('fs');
const path = require('path');
const XLSX = require('xlsx');

const reportsDir = path.resolve(process.cwd(), 'reports');
const cucumberJsonPath = path.join(reportsDir, 'cucumber_report.json');
const failedJsonPath = path.join(reportsDir, 'failed-testcases-report.json');
const dataTestedLogPath = path.join(reportsDir, 'data-tested-log.json');

function stripAnsi(str = '') {
  return String(str).replace(/\x1b\[[0-9;]*m/g, '');
}

const modeArg = process.argv.find((a) => a.startsWith('--mode=')) || '--mode=all';
const mode = modeArg.split('=')[1] || 'all';
const caseArg = (process.argv.find((a) => a.startsWith('--case=')) || '').split('=')[1] || '';
const slugArg = (process.argv.find((a) => a.startsWith('--slug=')) || '').split('=')[1] || '';

function diagnoseFailure(errorMsg = '') {
  const msg = String(errorMsg);
  if (/ERR_NAME_NOT_RESOLVED|ERR_NETWORK_CHANGED|NS_ERROR_NET_TIMEOUT|NS_ERROR_UNKNOWN_HOST/i.test(msg)) {
    return {
      rootCause: 'Network or DNS interruption while loading the target URL.',
      howToOvercome: 'Verify stable internet/VPN connectivity and re-run the suite.',
    };
  }
  if (/Timeout.*exceeded|waiting for locator/i.test(msg)) {
    return {
      rootCause: 'Target UI element did not appear or hydrate within the configured timeout.',
      howToOvercome: 'Check if the page layout changed, increase wait timeout, or add a reload/fallback locator.',
    };
  }
  if (/expect\(.*\)\./i.test(msg)) {
    return {
      rootCause: 'Assertion mismatch between expected UI state/text and actual rendered DOM.',
      howToOvercome: 'Inspect the captured failure screenshot to verify the actual page state and update the assertion or flow.',
    };
  }
  return {
    rootCause: 'Unexpected runtime or script error during step execution.',
    howToOvercome: 'Review the stack trace and attached screenshot/video in reports/ to pinpoint the failing line.',
  };
}

function generateReports() {
  fs.mkdirSync(reportsDir, { recursive: true });
  let totalScenarios = 0;
  let passedScenarios = 0;
  let failedScenarios = 0;
  let totalSteps = 0;
  let passedSteps = 0;
  let failedSteps = 0;
  let skippedSteps = 0;
  let totalDurationNs = 0;
  const scenarioRows = [];
  const failedDetails = [];

  if (fs.existsSync(cucumberJsonPath)) {
    const features = JSON.parse(fs.readFileSync(cucumberJsonPath, 'utf-8'));
    for (const feature of features) {
      for (const el of feature.elements || []) {
        if (el.type === 'background') continue;
        totalScenarios++;
        let scenarioFailed = false;
        let failedStepInfo = null;
        let scenarioDurationNs = 0;

        const stepDetails = [];
        for (const step of el.steps || []) {
          totalSteps++;
          const status = step.result?.status || 'unknown';
          const dur = step.result?.duration || 0;
          scenarioDurationNs += dur;
          totalDurationNs += dur;
          stepDetails.push({
            keyword: step.keyword || '',
            name: step.name || '',
            status,
            durationSec: (dur / 1e9).toFixed(2),
          });
          if (status === 'passed') passedSteps++;
          else if (status === 'failed') {
            failedSteps++;
            scenarioFailed = true;
            if (!failedStepInfo) {
              failedStepInfo = {
                stepText: `${step.keyword || ''}${step.name || ''}`.trim(),
                location: step.match?.location || 'N/A',
                error: step.result?.error_message || 'Unknown error',
              };
            }
          } else {
            skippedSteps++;
          }
        }

        const idMatch = String(el.name || '').match(/^(TC_[A-Z0-9_]+)/);
        const scenarioId = idMatch ? idMatch[1] : `SC_${totalScenarios}`;

        if (scenarioFailed) {
          failedScenarios++;
          const cleanError = stripAnsi(failedStepInfo?.error || '');
          const diag = diagnoseFailure(cleanError);
          const expectedMatch = cleanError.match(/Expected(?:\s+pattern)?:\s*(.+)/i);
          const actualMatch = cleanError.match(/Received(?:\s+string)?:\s*(.+)/i);
          failedDetails.push({
            id: scenarioId,
            scenario: el.name,
            feature: feature.name,
            browser: process.env.BROWSER || 'chrome',
            expected: expectedMatch ? expectedMatch[1].trim() : 'Step to complete without error',
            actual: actualMatch ? actualMatch[1].trim() : cleanError.split('\n')[0],
            ...failedStepInfo,
            error: cleanError,
            ...diag,
          });
        } else {
          passedScenarios++;
        }

        scenarioRows.push({
          Scenario_ID: scenarioId,
          Scenario_Name: el.name,
          Feature: feature.name,
          Status: scenarioFailed ? 'FAILED' : 'PASSED',
          Duration_Sec: Number((scenarioDurationNs / 1e9).toFixed(2)),
          Steps: stepDetails,
        });
      }
    }
  }

  let extraFailures = [];
  if (fs.existsSync(failedJsonPath)) {
    extraFailures = JSON.parse(fs.readFileSync(failedJsonPath, 'utf-8'));
  }

  const totalDurationSec = (totalDurationNs / 1e9).toFixed(2);

  // 1. HTML Suite Report
  const suiteHtml = `<!DOCTYPE html>
<html><head><meta charset="utf-8"><title>Custom Suite Report</title>
<style>body{font-family:Segoe UI,Arial,sans-serif;margin:24px;background:#f8fafc;color:#0f172a}
.cards{display:flex;gap:16px;margin-bottom:20px}.card{background:#fff;padding:16px 24px;border-radius:8px;box-shadow:0 1px 3px rgba(0,0,0,.1)}
table{width:100%;border-collapse:collapse;background:#fff;border-radius:8px;overflow:hidden}
th,td{padding:10px 14px;border-bottom:1px solid #e2e8f0;text-align:left}th{background:#1e293b;color:#fff}
.PASSED{color:#16a34a;font-weight:700}.FAILED{color:#dc2626;font-weight:700}</style></head>
<body><h1>Cucumber BDD Suite Report</h1>
<div class="cards">
<div class="card"><strong>Scenarios:</strong> ${totalScenarios} (Passed: ${passedScenarios}, Failed: ${failedScenarios})</div>
<div class="card"><strong>Steps:</strong> ${totalSteps} (Passed: ${passedSteps}, Failed: ${failedSteps}, Skipped: ${skippedSteps})</div>
<div class="card"><strong>Duration:</strong> ${totalDurationSec}s</div>
<div class="card"><a href="failed_testcases_report.html">View Failed Testcases Report</a></div>
</div>
<table><thead><tr><th>ID</th><th>Scenario</th><th>Status</th><th>Duration (s)</th></tr></thead><tbody>
${scenarioRows.map((r) => `<tr><td>${r.Scenario_ID}</td><td>${r.Scenario_Name}</td><td class="${r.Status}">${r.Status}</td><td>${r.Duration_Sec}</td></tr>`).join('\n')}
</tbody></table></body></html>`;
  fs.writeFileSync(path.join(reportsDir, 'custom_suite_report.html'), suiteHtml, 'utf-8');

  // 2. Markdown Suite Report
  const suiteMd = [
    '# Custom Suite Report',
    `- **Scenarios:** ${totalScenarios} (Passed: ${passedScenarios}, Failed: ${failedScenarios})`,
    `- **Steps:** ${totalSteps} (Passed: ${passedSteps}, Failed: ${failedSteps}, Skipped: ${skippedSteps})`,
    `- **Duration:** ${totalDurationSec}s`,
    '',
    '| ID | Scenario | Status | Duration (s) |',
    '|---|---|---|---|',
    ...scenarioRows.map((r) => `| ${r.Scenario_ID} | ${r.Scenario_Name} | ${r.Status} | ${r.Duration_Sec} |`),
  ].join('\n');
  fs.writeFileSync(path.join(reportsDir, 'custom_suite_report.md'), suiteMd, 'utf-8');

  // 3. HTML Failed Report
  const failedHtml = `<!DOCTYPE html>
<html><head><meta charset="utf-8"><title>Failed Test Cases Report</title>
<style>body{font-family:Segoe UI,Arial,sans-serif;margin:24px;background:#f8fafc;color:#0f172a}
.item{background:#fff;padding:18px;margin-bottom:16px;border-left:4px solid #dc2626;border-radius:6px;box-shadow:0 1px 3px rgba(0,0,0,.1)}
pre{background:#f1f5f9;padding:10px;overflow-x:auto;border-radius:4px}</style></head>
<body><h1>Failed Test Cases Detailed Report</h1>
<p><a href="custom_suite_report.html">Back to Suite Summary</a></p>
${
  failedDetails.length === 0
    ? '<p><strong>All scenarios passed! No failures recorded.</strong></p>'
    : failedDetails
        .map((f, i) => {
          const match = extraFailures[i] || {};
          return `<div class="item">
<h3>${i + 1}. [${f.id}] ${f.scenario}</h3>
<p><strong>Browser:</strong> ${match.browser || f.browser} | <strong>Feature:</strong> ${f.feature}</p>
<p><strong>Failed Step:</strong> ${f.stepText} (<code>${f.location}</code>)</p>
<p><strong>Root Cause:</strong> ${f.rootCause}</p>
<p><strong>How to Overcome:</strong> ${f.howToOvercome}</p>
${match.screenshotPath ? `<p><strong>Screenshot:</strong> ${match.screenshotPath}</p>` : ''}
${match.videoPath ? `<p><strong>Video:</strong> ${match.videoPath}</p>` : ''}
<pre>${String(f.error).replace(/</g, '&lt;')}</pre>
</div>`;
        })
        .join('\n')
}
</body></html>`;
  fs.writeFileSync(path.join(reportsDir, 'failed_testcases_report.html'), failedHtml, 'utf-8');

  // 4. Markdown Failed Report
  const failedMd = ['# Failed Test Cases Detailed Report', ''];
  if (failedDetails.length === 0) {
    failedMd.push('All scenarios passed! No failures recorded.');
  } else {
    failedDetails.forEach((f, i) => {
      const match = extraFailures[i] || {};
      failedMd.push(`## ${i + 1}. [${f.id}] ${f.scenario}`);
      failedMd.push(`- **Browser:** ${match.browser || f.browser}`);
      failedMd.push(`- **Feature:** ${f.feature}`);
      failedMd.push(`- **Failed Step:** ${f.stepText} (${f.location})`);
      failedMd.push(`- **Root Cause:** ${f.rootCause}`);
      failedMd.push(`- **How to Overcome:** ${f.howToOvercome}`);
      if (match.screenshotPath) failedMd.push(`- **Screenshot:** ${match.screenshotPath}`);
      if (match.videoPath) failedMd.push(`- **Video:** ${match.videoPath}`);
      failedMd.push('');
    });
  }
  fs.writeFileSync(path.join(reportsDir, 'failed_testcases_report.md'), failedMd.join('\n'), 'utf-8');

  // 5. Excel Workbook (All_Scenarios + Failed_Cases)
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(scenarioRows), 'All_Scenarios');
  const failedExcelRows = failedDetails.map((f, i) => {
    const match = extraFailures[i] || {};
    return {
      Scenario_ID: f.id,
      Scenario_Name: f.scenario,
      Browser: match.browser || f.browser,
      Feature: f.feature,
      Step: f.stepText,
      Location: f.location,
      Root_Cause: f.rootCause,
      How_To_Overcome: f.howToOvercome,
      Screenshot: match.screenshotPath || '',
      Video: match.videoPath || '',
    };
  });
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(failedExcelRows), 'Failed_Cases');

  // 5b. Data-Tested Report (HTML, MD, XLSX sheet)
  const dataTestedRows = fs.existsSync(dataTestedLogPath)
    ? JSON.parse(fs.readFileSync(dataTestedLogPath, 'utf-8'))
    : [];
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(dataTestedRows), 'Data_Tested');
  XLSX.writeFile(wb, path.join(reportsDir, 'test_execution_report.xlsx'));

  const dataTestedHtml = `<!DOCTYPE html>
<html><head><meta charset="utf-8"><title>Data Tested Report</title>
<style>body{font-family:Segoe UI,Arial,sans-serif;margin:24px;background:#f8fafc;color:#0f172a}
table{width:100%;border-collapse:collapse;background:#fff}th,td{padding:10px;border-bottom:1px solid #e2e8f0;text-align:left}
th{background:#1e293b;color:#fff}</style></head>
<body><h1>Data-Tested Report (${dataTestedRows.length} rows)</h1>
<p><a href="custom_suite_report.html">Back to Suite Summary</a></p>
<table><thead><tr><th>TestCaseID</th><th>Source</th><th>Sheet</th><th>Row</th><th>Inputs</th><th>Expected</th></tr></thead><tbody>
${dataTestedRows.map((d) => `<tr><td>${d.testCaseId || ''}</td><td>${d.sourceFile || ''}</td><td>${d.sheetName || ''}</td><td>${d.rowNumber || ''}</td><td>${JSON.stringify(d.inputs || {})}</td><td>${d.expected || ''}</td></tr>`).join('\n')}
</tbody></table></body></html>`;
  fs.writeFileSync(path.join(reportsDir, 'data_tested_report.html'), dataTestedHtml, 'utf-8');

  const dataTestedMd = [
    `# Data-Tested Report (${dataTestedRows.length} rows)`,
    '',
    '| TestCaseID | Source | Sheet | Row | Inputs | Expected |',
    '|---|---|---|---|---|---|',
    ...dataTestedRows.map((d) => `| ${d.testCaseId || ''} | ${d.sourceFile || ''} | ${d.sheetName || ''} | ${d.rowNumber || ''} | ${JSON.stringify(d.inputs || {})} | ${d.expected || ''} |`),
  ].join('\n');
  fs.writeFileSync(path.join(reportsDir, 'data_tested_report.md'), dataTestedMd, 'utf-8');

  // 6. Terminal Output by --mode
  if (mode === 'all' || mode === 'suite') {
    console.log(`\n=== SUITE SUMMARY (${totalDurationSec}s) ===`);
    console.log(`Scenarios: ${totalScenarios} | Passed: ${passedScenarios} | Failed: ${failedScenarios}`);
    console.log(`Steps: ${totalSteps} | Passed: ${passedSteps} | Failed: ${failedSteps} | Skipped: ${skippedSteps}`);
  }
  if (mode === 'all' || mode === 'failures') {
    console.log('\n=== FAILED TEST CASES ===');
    if (failedDetails.length === 0) {
      console.log('None! All scenarios passed.');
    } else {
      failedDetails.forEach((f, i) => {
        console.log(`${i + 1}. [${f.id}] ${f.scenario} -> ${f.stepText} (${f.location})`);
        console.log(`   Root Cause: ${f.rootCause}`);
        console.log(`   Fix: ${f.howToOvercome}`);
      });
    }
  }

  // 7. Per-Case Report (--case & --slug)
  if (caseArg && slugArg) {
    const caseRow = scenarioRows.find((r) => r.Scenario_ID === caseArg || r.Scenario_Name.includes(caseArg));
    const caseFail = failedDetails.find((f) => f.id === caseArg || f.scenario.includes(caseArg));
    const status = caseRow ? caseRow.Status : 'NOT_FOUND';
    const dur = caseRow ? caseRow.Duration_Sec : 0;
    const steps = caseRow ? caseRow.Steps : [];

    const caseDataRows = dataTestedRows.filter((d) => String(d.testCaseId || '').includes(caseArg));
    const videosDir = path.join(reportsDir, 'videos');
    const screenshotsDir = path.join(reportsDir, 'screenshots');
    const videos = fs.existsSync(videosDir) ? fs.readdirSync(videosDir).filter((f) => f.endsWith('.webm')) : [];
    const screenshots = fs.existsSync(screenshotsDir) ? fs.readdirSync(screenshotsDir).filter((f) => f.endsWith('.png')) : [];

    const caseHtml = `<!DOCTYPE html>
<html><head><meta charset="utf-8"><title>${caseArg} Report</title>
<style>body{font-family:Segoe UI,Arial,sans-serif;margin:24px;background:#f8fafc;color:#0f172a}
.box{background:#fff;padding:18px;border-radius:8px;box-shadow:0 1px 3px rgba(0,0,0,.1);margin-bottom:16px}
table{width:100%;border-collapse:collapse;margin-top:8px}th,td{padding:8px;border-bottom:1px solid #e2e8f0;text-align:left}
th{background:#1e293b;color:#fff}</style></head>
<body>
<div class="box">
<h1>${caseArg} (${slugArg})</h1>
<p><strong>Scenario:</strong> ${caseRow ? caseRow.Scenario_Name : 'N/A'}</p>
<p><strong>Status:</strong> ${status} | <strong>Duration:</strong> ${dur}s</p>
${caseFail ? `<p><strong>Failed Step:</strong> ${caseFail.stepText}</p><p><strong>Root Cause:</strong> ${caseFail.rootCause}</p><p><strong>How to Overcome:</strong> ${caseFail.howToOvercome}</p><pre>${String(caseFail.error).replace(/</g, '&lt;')}</pre>` : '<p>All steps passed cleanly.</p>'}
</div>
<div class="box">
<h2>Step-by-Step Results</h2>
<table><thead><tr><th>Step</th><th>Status</th><th>Duration (s)</th></tr></thead><tbody>
${steps.map((s) => `<tr><td>${s.keyword}${s.name}</td><td>${s.status}</td><td>${s.durationSec}</td></tr>`).join('\n')}
</tbody></table>
</div>
<div class="box">
<h2>Test Data Rows (${caseDataRows.length})</h2>
${caseDataRows.length ? `<ul>${caseDataRows.map((d) => `<li>Row ${d.rowNumber}: <code>${JSON.stringify(d.inputs)}</code> (Expected: ${d.expected})</li>`).join('')}</ul>` : '<p>No external data rows logged for this case.</p>'}
</div>
<div class="box">
<h2>Evidence</h2>
<p><strong>Videos (reports/videos/):</strong></p>
${videos.length ? videos.map((v) => `<div><p><code>videos/${v}</code></p><video src="videos/${v}" controls preload="metadata" style="max-width:640px;width:100%;border-radius:6px"></video></div>`).join('') : '<p>No video recorded.</p>'}
<p><strong>Screenshots (reports/screenshots/):</strong></p>
${screenshots.length ? screenshots.map((s) => `<div style="margin-bottom:12px"><a href="screenshots/${s}" target="_blank"><code>screenshots/${s}</code></a><br/><img src="screenshots/${s}" alt="${s}" loading="lazy" style="max-width:640px;width:100%;border:1px solid #cbd5e1;border-radius:6px;margin-top:4px"/></div>`).join('') : '<p>No failure screenshot taken (test passed).</p>'}
</div>
</body></html>`;
    fs.writeFileSync(path.join(reportsDir, `${slugArg}_report.html`), caseHtml, 'utf-8');

    const caseMd = [
      `# ${caseArg} (${slugArg})`,
      `- **Scenario:** ${caseRow ? caseRow.Scenario_Name : 'N/A'}`,
      `- **Status:** ${status} | **Duration:** ${dur}s`,
      caseFail ? `- **Failed Step:** ${caseFail.stepText}\n- **Root Cause:** ${caseFail.rootCause}\n- **How to Overcome:** ${caseFail.howToOvercome}` : '- All steps passed cleanly.',
      '',
      '## Step-by-Step Results',
      ...steps.map((s) => `- ${s.keyword}${s.name} — **${s.status}** (${s.durationSec}s)`),
      '',
      `## Test Data Rows (${caseDataRows.length})`,
      ...(caseDataRows.length ? caseDataRows.map((d) => `- Row ${d.rowNumber}: \`${JSON.stringify(d.inputs)}\` (Expected: ${d.expected})`) : ['- No external data rows logged for this case.']),
      '',
      '## Evidence',
      `- **Videos:** ${videos.length ? videos.join(', ') : 'None'}`,
      `- **Screenshots:** ${screenshots.length ? screenshots.join(', ') : 'No failure screenshot taken (test passed).'}`,
    ].join('\n');
    fs.writeFileSync(path.join(reportsDir, `${slugArg}_report.md`), caseMd, 'utf-8');

    console.log(`\n=== CASE REPORT: ${caseArg} (${status}, ${dur}s) ===`);
    console.log(`Saved reports/${slugArg}_report.html and reports/${slugArg}_report.md`);
  }
  // 8. Additional Custom, Detailed, and BDD Reports (HTML + MD)
  const videosDirAll = path.join(reportsDir, 'videos');
  const screenshotsDirAll = path.join(reportsDir, 'screenshots');
  const allVideos = fs.existsSync(videosDirAll) ? fs.readdirSync(videosDirAll).filter((f) => f.endsWith('.webm')) : [];
  const allScreenshots = fs.existsSync(screenshotsDirAll) ? fs.readdirSync(screenshotsDirAll).filter((f) => f.endsWith('.png')) : [];

  const mediaHtml = (vids, shots) => `
    ${vids.length ? vids.map((v) => `<p><code>videos/${v}</code></p><video src="videos/${v}" controls preload="metadata" style="max-width:640px;width:100%"></video>`).join('') : '<p>No video recorded.</p>'}
    ${shots.length ? shots.slice(0, 10).map((s) => `<div><a href="screenshots/${s}" target="_blank"><code>screenshots/${s}</code></a><br/><img src="screenshots/${s}" alt="${s}" loading="lazy" style="max-width:480px;width:100%;border:1px solid #cbd5e1;margin:4px 0"/></div>`).join('') : '<p>No screenshots.</p>'}`;

  const passedRows = scenarioRows.filter((r) => r.Status === 'PASSED');
  const failedRows = scenarioRows.filter((r) => r.Status === 'FAILED');

  const passRate = totalScenarios ? ((passedScenarios / totalScenarios) * 100).toFixed(1) : '0.0';
  const extractTestType = (name = '') => {
    const m = String(name).match(/\((Static|Parameterized|Data-Driven|Positive|Negative)\)/i);
    return m ? m[1] : 'Functional';
  };

  const writePair = (baseName, title, rows, includeDetails, isFailedOnly = false) => {
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${title}</title>
<style>body{font-family:Segoe UI,Arial,sans-serif;margin:24px;background:#f8fafc;color:#0f172a}.box{background:#fff;padding:16px;border-radius:8px;margin-bottom:14px;box-shadow:0 1px 3px rgba(0,0,0,.1)}.badge{display:inline-block;padding:2px 8px;border-radius:12px;font-size:12px;background:#e2e8f0;color:#1e293b;margin-left:6px}table{width:100%;border-collapse:collapse}th,td{padding:8px;border-bottom:1px solid #e2e8f0;text-align:left}th{background:#1e293b;color:#fff}.PASSED{color:#16a34a;font-weight:700}.FAILED{color:#dc2626;font-weight:700}pre{background:#f1f5f9;padding:10px;overflow-x:auto;border-radius:4px}</style></head>
<body><h1>${title}</h1>
<div class="box"><strong>Count:</strong> ${rows.length} | <strong>Pass Rate:</strong> ${passRate}% | <strong>Total Duration:</strong> ${totalDurationSec}s</div>
${
  !includeDetails
    ? `<div class="box"><table><thead><tr><th>ID</th><th>Scenario</th><th>Type</th><th>Status</th><th>Duration (s)</th></tr></thead><tbody>${rows.map((r) => `<tr><td>${r.Scenario_ID}</td><td>${r.Scenario_Name}</td><td><span class="badge">${extractTestType(r.Scenario_Name)}</span></td><td class="${r.Status}">${r.Status}</td><td>${r.Duration_Sec}</td></tr>`).join('')}</tbody></table></div>`
    : rows
        .map((r) => {
          const f = failedDetails.find((x) => x.id === r.Scenario_ID);
          const dRows = dataTestedRows.filter((d) => String(d.testCaseId || '').includes(r.Scenario_ID));
          return `<div class="box"><h3>[${r.Scenario_ID}] ${r.Scenario_Name} <span class="badge">${extractTestType(r.Scenario_Name)}</span> (<span class="${r.Status}">${r.Status}</span>, ${r.Duration_Sec}s)</h3>
${f ? `<p><strong>Feature:</strong> ${f.feature} | <strong>Step:</strong> ${f.stepText} (<code>${f.location}</code>)</p><p><strong>Expected:</strong> ${f.expected} | <strong>Actual:</strong> ${f.actual}</p><p><strong>Root Cause:</strong> ${f.rootCause}</p><p><strong>How to Overcome:</strong> ${f.howToOvercome}</p><details><summary>Raw Error Details</summary><pre>${String(f.error).replace(/</g, '&lt;')}</pre></details>` : ''}
<table><thead><tr><th>Step</th><th>Status</th><th>Duration (s)</th></tr></thead><tbody>${(r.Steps || []).map((s) => `<tr><td>${s.keyword}${s.name}</td><td>${s.status}</td><td>${s.durationSec}</td></tr>`).join('')}</tbody></table>
${dRows.length ? `<p><strong>Data Rows:</strong> ${dRows.map((d) => `Row ${d.rowNumber}: <code>${JSON.stringify(d.inputs)}</code>`).join('; ')}</p>` : ''}
</div>`;
        })
        .join('')
}
<div class="box"><h2>Media</h2>${mediaHtml(allVideos, isFailedOnly ? allScreenshots.filter((s) => s.startsWith('FAILED_')) : allScreenshots)}</div>
</body></html>`;
    fs.writeFileSync(path.join(reportsDir, `${baseName}.html`), html, 'utf-8');

    const md = [
      `# ${title}`,
      `- **Count:** ${rows.length} | **Total Duration:** ${totalDurationSec}s`,
      '',
      ...rows.map((r) => `- [${r.Scenario_ID}] ${r.Scenario_Name} — **${r.Status}** (${r.Duration_Sec}s)`),
      '',
      '## Media',
      ...allVideos.map((v) => `- Video: videos/${v}`),
      ...allScreenshots.slice(0, 10).map((s) => `- Screenshot: screenshots/${s}`),
    ].join('\n');
    fs.writeFileSync(path.join(reportsDir, `${baseName}.md`), md, 'utf-8');
  };

  writePair('custom_passed_report', 'Custom Passed Report', passedRows, false);
  writePair('custom_failed_report', 'Custom Failed Report', failedRows, false, true);
  writePair('detailed_passed_report', 'Detailed Passed Report', passedRows, true);
  writePair('detailed_failed_report', 'Detailed Failed Report', failedRows, true, true);
  writePair('custom_entire_report', 'Custom Entire Report', scenarioRows, false);
  writePair('detailed_entire_report', 'Detailed Entire Report', scenarioRows, true);
  writePair('bdd_entire_report', 'BDD Entire Report', scenarioRows, true);
  writePair('bdd_failed_report', 'BDD Failed Report', failedRows, true, true);

  console.log('\n=== GENERATED REPORTS ===');
  console.log('custom_passed_report, custom_failed_report, detailed_passed_report, detailed_failed_report,');
  console.log('custom_entire_report, detailed_entire_report, bdd_entire_report, bdd_failed_report (.html & .md)');
}

generateReports();
