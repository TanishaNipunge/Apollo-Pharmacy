module.exports = {
  default: {
    paths: ['BDD/features/**/*.feature'],
    require: ['BDD/Hooks/**/*.js', 'BDD/StepDefinition/**/*.js'],
    format: [
      'pretty',
      'summary',
      'html:reports/cucumber-report.html',
      'json:reports/cucumber-report.json',
      'rerun:reports/rerun.txt',
    ],
    publishQuiet: true,
  },
  failed: {
    require: ['BDD/Hooks/**/*.js', 'BDD/StepDefinition/**/*.js'],
  },
};
