const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const { generateReports } = require('../../generateReport');

const projectRoot = path.resolve(__dirname, '..', '..');
const reportsDir = path.join(projectRoot, 'reports');
const cucumberPackage = require.resolve('@cucumber/cucumber/package.json');
const cucumberMetadata = require(cucumberPackage);
const cucumberCli = path.resolve(
  path.dirname(cucumberPackage),
  cucumberMetadata.bin['cucumber-js']
);
const browsers = ['chromium', 'firefox', 'webkit'];
const cucumberArgs = process.argv.slice(2);
const isDryRun = cucumberArgs.includes('--dry-run');

const printCucumberOutput = (browserName, output) => {
  console.log(`\n=== ${browserName} output ===\n${output}`);
};

const runBrowser = (browserName) => new Promise((resolve) => {
  console.log(`\n=== Starting ${browserName} ===`);

  const jsonRelPath = `reports/.tmp-${browserName}.json`;
  const rerunRelPath = `reports/.tmp-rerun-${browserName}.txt`;
  const jsonPath = path.join(projectRoot, jsonRelPath);
  const rerunPath = path.join(projectRoot, rerunRelPath);

  let output = '';
  const child = spawn(
    process.execPath,
    [
      cucumberCli,
      '--profile', 'runner',
      '--format', 'pretty',
      '--format-options', '{"colorsEnabled":true}',
      '--format', `json:${jsonRelPath}`,
      '--format', `rerun:${rerunRelPath}`,
      ...cucumberArgs,
    ],
    {
      cwd: projectRoot,
      env: {
        ...process.env,
        BROWSER_NAME: browserName,
        HEADLESS: process.env.HEADLESS || 'false',
        FORCE_COLOR: '1',
      },
      stdio: ['ignore', 'pipe', 'pipe'],
    },
  );

  child.stdout.on('data', (chunk) => {
    output += chunk.toString();
  });

  child.stderr.on('data', (chunk) => {
    output += chunk.toString();
  });

  child.on('error', (error) => {
    console.error(`Could not start ${browserName}:`, error);
    resolve({ browserName, passed: false, jsonPath, rerunPath });
  });

  child.on('exit', (code, signal) => {
    printCucumberOutput(browserName, output);

    if (signal) {
      console.error(`${browserName} stopped by signal ${signal}`);
      resolve({ browserName, passed: false, jsonPath, rerunPath });
      return;
    }

    resolve({ browserName, passed: code === 0, jsonPath, rerunPath });
  });
});

function mergeBrowserReports(results) {
  const mergedFeatures = [];
  const rerunLines = [];

  for (const { browserName, jsonPath, rerunPath } of results) {
    if (fs.existsSync(jsonPath)) {
      const content = fs.readFileSync(jsonPath, 'utf8').trim();
      if (content) {
        try {
          const parsed = JSON.parse(content);
          for (const feature of parsed) {
            mergedFeatures.push({
              ...feature,
              name: `[${browserName.toUpperCase()}] ${feature.name}`,
            });
          }
        } catch (error) {
          console.warn(`Skipping invalid JSON report for ${browserName}:`, error.message);
        }
      }
      fs.unlinkSync(jsonPath);
    }

    if (fs.existsSync(rerunPath)) {
      const rerun = fs.readFileSync(rerunPath, 'utf8').trim();
      if (rerun) {
        rerunLines.push(rerun);
      }
      fs.unlinkSync(rerunPath);
    }
  }

  if (mergedFeatures.length === 0) {
    return;
  }

  fs.writeFileSync(
    path.join(reportsDir, 'cucumber-report.json'),
    JSON.stringify(mergedFeatures, null, 2),
    'utf8'
  );
  fs.writeFileSync(
    path.join(reportsDir, 'rerun.txt'),
    rerunLines.join('\n'),
    'utf8'
  );

  process.env.BROWSER_NAME = browsers.join(', ');
  generateReports();
}

Promise.all(browsers.map(runBrowser)).then((results) => {
  if (!isDryRun) {
    mergeBrowserReports(results);
  } else {
    for (const { jsonPath, rerunPath } of results) {
      if (fs.existsSync(jsonPath)) fs.unlinkSync(jsonPath);
      if (fs.existsSync(rerunPath)) fs.unlinkSync(rerunPath);
    }
  }

  if (results.every((r) => r.passed)) {
    console.log('\nAll three browsers passed.');
    return;
  }

  console.error('\nOne or more browsers failed.');
  process.exitCode = 1;
});
