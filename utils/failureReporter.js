const fs = require('fs');
const path = require('path');

class FailureReporter {
  constructor() {
    this.failures = [];
  }

  addFailure(entry) {
    this.failures.push({
      timestamp: new Date().toISOString(),
      ...entry,
    });
  }

  writeReports() {
    const reportsDir = path.resolve(process.cwd(), 'reports');
    fs.mkdirSync(reportsDir, { recursive: true });

    const jsonPath = path.join(reportsDir, 'failed-testcases-report.json');
    fs.writeFileSync(jsonPath, JSON.stringify(this.failures, null, 2), 'utf-8');

    const mdLines = ['# Failed Test Cases Report', ''];
    if (this.failures.length === 0) {
      mdLines.push('All executed scenarios passed. No failures recorded.');
    } else {
      this.failures.forEach((f, idx) => {
        mdLines.push(`## ${idx + 1}. ${f.scenario}`);
        mdLines.push(`- **Browser:** ${f.browser}`);
        mdLines.push(`- **Step:** ${f.step || 'N/A'}`);
        if (f.data) {
          mdLines.push(
            `- **Data:** ${f.data.filePath || ''} | Sheet: ${f.data.sheetName || ''} | Range: ${
              f.data.startRow || 1
            }..${f.data.endRow || 'end'}`
          );
        }
        mdLines.push(`- **Error:** \`${f.error}\``);
        if (f.screenshotPath) mdLines.push(`- **Screenshot:** ${f.screenshotPath}`);
        if (f.videoPath) mdLines.push(`- **Video:** ${f.videoPath}`);
        mdLines.push('');
      });
    }

    const mdPath = path.join(reportsDir, 'failed-testcases-report.md');
    fs.writeFileSync(mdPath, mdLines.join('\n'), 'utf-8');
  }
}

module.exports = new FailureReporter();
