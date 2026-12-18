const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const scope = (process.argv[2] || '').trim();
const reportType = (process.argv[3] || '').trim().toLowerCase();

if (!scope) {
  console.error('Usage: node scripts/open-report.js <scope> [ext|cr|cc]');
  process.exit(1);
}

const reportsDir = path.resolve(process.cwd(), 'reports');
if (!fs.existsSync(reportsDir)) {
  console.error(`Reports directory not found: ${reportsDir}`);
  process.exit(1);
}

const targets = [];

const includeAll = !reportType;
if (includeAll || reportType === 'cc') {
  const ccPath = path.join(reportsDir, `${scope}-cucumber-report.html`);
  if (fs.existsSync(ccPath)) targets.push(ccPath);
}
if (includeAll) {
  const drPath = path.join(reportsDir, `${scope}-detailed-report.html`);
  if (fs.existsSync(drPath)) targets.push(drPath);
}
if (includeAll || reportType === 'cr') {
  const crPath = path.join(reportsDir, `${scope}-custom-report.html`);
  if (fs.existsSync(crPath)) targets.push(crPath);
}
if (includeAll || reportType === 'ext') {
  const extentPrefix = `${scope}-extent-report_`.toLowerCase();
  const extentMatches = fs
    .readdirSync(reportsDir)
    .filter((f) => f.toLowerCase().startsWith(extentPrefix) && f.toLowerCase().endsWith('.html'))
    .sort()
    .reverse();

  if (extentMatches.length > 0) {
    targets.push(path.join(reportsDir, extentMatches[0]));
  }
}

if (targets.length === 0) {
  const label = reportType ? `${scope} (${reportType})` : scope;
  console.error(`No scoped reports found for "${label}". Run "npm run test:${scope}" first.`);
  process.exit(1);
}

for (const filePath of targets) {
  execSync(`start "" "${filePath}"`, { stdio: 'ignore', shell: 'cmd.exe' });
}
console.log(`Opened ${targets.length} report(s) for ${scope}${reportType ? ` [${reportType}]` : ''}.`);
