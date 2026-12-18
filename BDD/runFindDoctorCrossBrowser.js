const { spawnSync } = require('child_process');
const path = require('path');

const cucumberPackage = require.resolve('@cucumber/cucumber/package.json');
const cucumberMetadata = require(cucumberPackage);
const cucumberCli = path.resolve(
  path.dirname(cucumberPackage),
  cucumberMetadata.bin['cucumber-js']
);
const feature = path.resolve(__dirname, 'features/findDoctor3Steps.feature');
const browsers = ['chromium', 'firefox', 'webkit'];
const cucumberArgs = process.argv.slice(2);
let failed = false;

for (const browserName of browsers) {
  console.log(`\n=== FindDoctor feature on ${browserName} ===`);
  const result = spawnSync(
    process.execPath,
    [
      cucumberCli,
      feature,
      '--require', path.resolve(__dirname, 'Hooks/hooks.js'),
      '--require', path.resolve(__dirname, 'StepDefination/findDoctor3Steps.steps.js'),
      '--format', 'pretty',
      ...cucumberArgs,
    ],
    {
      stdio: 'inherit',
      env: {
        ...process.env,
        BROWSER_NAME: browserName,
        HEADLESS: process.env.HEADLESS || 'false',
      },
    }
  );

  if (result.error) {
    console.error(`Could not start Cucumber for ${browserName}:`, result.error);
    failed = true;
  } else if (result.status !== 0) {
    failed = true;
  }
}

process.exitCode = failed ? 1 : 0;
