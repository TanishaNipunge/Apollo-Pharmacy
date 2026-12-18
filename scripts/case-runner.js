const { execSync } = require('child_process');
const path = require('path');

const rawArg = process.argv[2];
const shouldOpen = process.argv.includes('--open');

if (!rawArg) {
  console.error('Usage: node scripts/case-runner.js <sc_02_tc_03|TC_SC2_03> [--open]');
  process.exit(1);
}

function resolveCaseId(input) {
  const m = String(input).match(/^sc_0*(\d+)_tc_0*(\d+)$/i);
  if (m) {
    const sc = m[1];
    const tc = m[2].padStart(2, '0');
    return `TC_SC${sc}_${tc}`;
  }
  return input;
}

const slug = rawArg.toLowerCase();
const caseId = resolveCaseId(rawArg);

try {
  execSync(
    `npx cucumber-js --name "${caseId}" --format progress-bar --format json:reports/cucumber_report.json --format html:reports/Case_report.html`,
    { stdio: 'inherit' }
  );
} catch (err) {
  // Continue to generate custom reports even if the test case failed
}

try {
  execSync(`node scripts/generate-custom-report.js --mode=all --case=${caseId} --slug=${slug}`, {
    stdio: 'inherit',
  });
} catch (err) {
  console.error(`Report generation failed: ${err.message}`);
  process.exitCode = 1;
}

if (shouldOpen) {
  const reportFile = path.join('reports', `${slug}_report.html`);
  execSync(`start "" "${reportFile}"`, { stdio: 'inherit', shell: 'cmd.exe' });
}
