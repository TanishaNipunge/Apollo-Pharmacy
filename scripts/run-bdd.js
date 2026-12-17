const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const cucumberBin = path.join(root, 'node_modules', '@cucumber', 'cucumber', 'bin', 'cucumber.js');
const reportsDir = path.join(root, 'reports');

require('./cleanReports');

const run = (args) => spawnSync(process.execPath, [cucumberBin, ...args], {
  cwd: root,
  env: process.env,
  stdio: 'inherit',
});

const testResult = run([]);

const rerunFile = path.join(reportsDir, 'rerun.txt');
const rerunLocations = fs.existsSync(rerunFile)
  ? fs.readFileSync(rerunFile, 'utf8')
    .split(/\r?\n/)
    .map((line) => line.trim().replace(/\\/g, '/'))
    .filter(Boolean)
  : [];

if (rerunLocations.length) {
  const rerunResult = run([
    ...rerunLocations,
    '--profile',
    'failed',
    '--format',
    'html:reports/failed-report.html',
    '--format',
    'json:reports/failed-report.json',
  ]);

  if (rerunResult.status !== 0 && !fs.existsSync(path.join(reportsDir, 'failed-report.html'))) {
    fs.writeFileSync(
      path.join(reportsDir, 'failed-report.html'),
      '<!doctype html><html><body><h1>Failed Test Report</h1><p>Failed rerun report could not be generated.</p></body></html>'
    );
  }
} else {
  fs.writeFileSync(
    path.join(reportsDir, 'failed-report.html'),
    '<!doctype html><html><body><h1>Failed Test Report</h1><p>No failed scenarios.</p></body></html>'
  );
}

if (rerunLocations.length) {
  const failedReportGenerator = path.join(reportsDir, 'generateFailedReport.js');
  if (fs.existsSync(failedReportGenerator) && fs.existsSync(path.join(reportsDir, 'failed-report.json'))) {
    const failedGeneratorResult = spawnSync(process.execPath, [failedReportGenerator], {
      cwd: root,
      env: process.env,
      stdio: 'inherit',
    });
    if (failedGeneratorResult.status === 0) {
      fs.rmSync(path.join(reportsDir, 'failed-report.json'), { force: true });
    }
  }
}

const reportResult = spawnSync(process.execPath, [path.join(reportsDir, 'generateReport.js')], {
  cwd: root,
  env: process.env,
  stdio: 'inherit',
});

if (reportResult.status !== 0) process.exit(reportResult.status || 1);
if (testResult.status !== 0) process.exit(testResult.status || 1);
