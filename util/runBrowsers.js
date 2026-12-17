const { spawn } = require('child_process');
const path = require('path');

const browsers = ['chrome', 'firefox', 'webkit'];
const mode = process.argv[2];
const cucumberCli = path.resolve(
  __dirname,
  '..',
  'node_modules',
  '@cucumber',
  'cucumber',
  'bin',
  'cucumber.js'
);
const cucumberArgs = process.argv.slice(3);

function runBrowser(browser) {
  return new Promise((resolve) => {
    console.log(`\nStarting ${browser} test run...`);
    const child = spawn(process.execPath, [cucumberCli, ...cucumberArgs], {
      cwd: path.resolve(__dirname, '..'),
      env: { ...process.env, BROWSER: browser },
      stdio: 'inherit',
    });

    child.once('error', (error) => {
      console.error(`${browser} failed to start: ${error.message}`);
      resolve({ browser, code: 1 });
    });

    child.once('close', (code) => {
      console.log(`\n${browser} test run finished with exit code ${code}.`);
      resolve({ browser, code: code ?? 1 });
    });
  });
}

async function main() {
  if (!['parallel', 'sequential', ...browsers].includes(mode)) {
    console.error(
      'Usage: node util/runBrowsers.js parallel|sequential|chrome|firefox|webkit'
    );
    process.exitCode = 1;
    return;
  }

  const selectedBrowsers = browsers.includes(mode) ? [mode] : browsers;
  const results = [];

  if (mode === 'parallel') {
    results.push(...(await Promise.all(selectedBrowsers.map(runBrowser))));
  } else {
    for (const browser of selectedBrowsers) {
      results.push(await runBrowser(browser));
    }
  }

  const failures = results.filter((result) => result.code !== 0);
  if (failures.length > 0) {
    console.error(
      `\nFailed browser runs: ${failures.map((result) => result.browser).join(', ')}`
    );
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
