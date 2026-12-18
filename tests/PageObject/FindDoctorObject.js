const { expect } = require('@playwright/test');

class FindDoctorObject {
  constructor(page) {
    this.page = page;
    this.url = 'https://www.apollo247.com/specialties';
    this.baseUrl = this.url;

    // Navigation & Search Box
    this.findDoctorsLink = page.locator('a:has-text("Find Doctors"), a:has-text("Doctors")').first();
    this.searchBox = page.locator(
      'input[placeholder*="Search Doctors" i], input[placeholder*="Specialities" i], input[placeholder*="specialties" i]'
    ).first();
    this.searchOverlayBox = page.locator(
      'input[placeholder*="Enter Speciality" i]'
    ).first();
    this.searchInput = this.searchBox;

    // Page Body, Results, Suggestions, Filter Tabs, and Empty State
    this.pageBody = page.locator('body');
    this.doctorCards = page.locator('[class*="doctor" i][class*="card" i], [data-testid*="doctor"]');
    this.specialtyResults = page.locator('[class*="specialt" i], [role="option"], [class*="suggestion" i]');
    this.filterTabs = page.locator('[role="tab"], [class*="filter" i] button, [class*="tab" i] button');
    this.allTab = page.getByText(/^All$/i).first();
    this.categoryTabs = page.getByText(
      /^(All|Specialty|Speciality|Doctor|Hospital|Hospital\/Clinic|Symptom|Procedure)$/i
    );
    this.noResultText = page.getByText(/no result found/i);
  }

  async openUrl(url = this.url) {
    let lastError;

    for (let attempt = 1; attempt <= 3; attempt += 1) {
      try {
        await this.page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
        return;
      } catch (error) {
        lastError = error;

        if (attempt < 3) {
          await this.page.waitForTimeout(attempt * 1000);
        }
      }
    }

    throw lastError;
  }

  async waitForVisible(locator, timeout = 15000) {
    await locator.waitFor({ state: 'visible', timeout });
  }

  async checkPageHasText(pattern, timeout = 10000) {
    await expect(this.pageBody).toContainText(pattern, { timeout });
  }
}

module.exports = FindDoctorObject;