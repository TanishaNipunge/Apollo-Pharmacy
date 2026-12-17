const fs = require('fs');
const path = require('path');

class PlaywrightPerTestReporter {
  onBegin(_config, suite) {
    this.root = path.resolve(process.cwd(), 'reports', 'playwright-per-test');
    fs.rmSync(this.root, { recursive: true, force: true });
    fs.mkdirSync(this.root, { recursive: true });
    this.tests = [];
  }

  onTestEnd(test, result) {
    this.tests.push({ test, result });
  }

  onEnd() {
    const escapeHtml = (value) => String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
    const slug = (value) => String(value || 'unnamed')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 80) || 'unnamed';

    this.tests.forEach(({ test, result }, index) => {
      const title = test.title || 'Unnamed test';
      const projectName = typeof test.parent?.project === 'function'
        ? (test.parent.project()?.name || '')
        : '';
      const fileName = `${String(index + 1).padStart(3, '0')}-${slug(projectName)}-${slug(title)}.html`;
      const errors = (result.errors || []).map((error) => escapeHtml(error.message || error.stack || error)).join('<br>');
      const attachments = (result.attachments || []).map((attachment) => {
        if (!attachment.path || !fs.existsSync(attachment.path)) return '';
        const assetsDir = path.join(this.root, 'attachments');
        fs.mkdirSync(assetsDir, { recursive: true });
        const copiedName = `${Date.now()}-${path.basename(attachment.path)}`;
        fs.copyFileSync(attachment.path, path.join(assetsDir, copiedName));
        return `<li><a href="attachments/${encodeURIComponent(copiedName)}">${escapeHtml(attachment.name || path.basename(attachment.path))}</a></li>`;
      }).join('');

      const html = `<!doctype html><html><head><meta charset="utf-8"><title>${escapeHtml(title)}</title>
<style>body{font-family:Arial,sans-serif;margin:0;background:#f3f5f7;color:#263238}header{background:#263238;color:#fff;padding:20px 30px}main{padding:24px 30px}.card{background:#fff;padding:16px;border-left:5px solid #999}.passed{border-color:#28a745}.failed{border-color:#dc3545}.skipped{border-color:#6c757d}pre{white-space:pre-wrap;background:#eee;padding:12px}</style></head>
<body><header><h1>${escapeHtml(title)}</h1><div>Project: ${escapeHtml(projectName)}</div></header>
<main><section class="card ${escapeHtml(result.status)}"><p><b>Status:</b> ${escapeHtml(result.status)}</p><p><b>Duration:</b> ${result.duration} ms</p>
${errors ? `<h2>Error</h2><pre>${errors}</pre>` : ''}<h2>Attachments</h2><ul>${attachments || '<li>None</li>'}</ul></section></main></body></html>`;
      fs.writeFileSync(path.join(this.root, fileName), html);
    });

    const indexLinks = this.tests.map(({ test, result }, index) =>
      `<li><a href="${String(index + 1).padStart(3, '0')}-${slug(typeof test.parent?.project === 'function' ? (test.parent.project()?.name || '') : '')}-${slug(test.title)}.html">${escapeHtml(test.title)}</a> - ${escapeHtml(result.status)}</li>`
    ).join('');
    fs.writeFileSync(path.join(this.root, 'index.html'), `<!doctype html><html><body><h1>Playwright Per-Test Reports</h1><ul>${indexLinks}</ul></body></html>`);
  }
}

module.exports = PlaywrightPerTestReporter;
