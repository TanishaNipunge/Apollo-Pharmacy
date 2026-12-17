const fs = require('fs');
const path = require('path');

const reportsDir = path.resolve(__dirname, '..', 'reports');
fs.mkdirSync(reportsDir, { recursive: true });

for (const entry of fs.readdirSync(reportsDir, { withFileTypes: true })) {
  if (!entry.isDirectory() && (
    /^custom-extent-report_.*\.html$/i.test(entry.name) ||
    /^(cucumber-report|cucumber-bootstrap-report)\.(html|json)$/i.test(entry.name) ||
    /^failed-report(?:-[^.]+)?\.(html|json)$/i.test(entry.name) ||
    /^failed-profile-check\.(html|json)$/i.test(entry.name) ||
    /^rerun(?:-[^.]+)?\.txt$/i.test(entry.name)
  )) {
    fs.unlinkSync(path.join(reportsDir, entry.name));
  }
}

for (const dirName of [
  'Chrome',
  'Firefox',
  'WebKit',
  'extent-per-scenario',
  'extent-per-test-case',
  'playwright-per-test',
]) {
  fs.rmSync(path.join(reportsDir, dirName), { recursive: true, force: true });
}

for (const dirName of ['screenshots', 'videos']) {
  const dir = path.join(reportsDir, dirName);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
}
