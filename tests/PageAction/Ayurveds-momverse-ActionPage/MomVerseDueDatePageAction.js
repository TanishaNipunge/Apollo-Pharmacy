const { expect } = require('@playwright/test');
const { MomVerseDueDatePage } = require('../../PageObject/Ayurveds-momverse-PageObject/MomVerseDueDatePage');

function formatDateForInput(ddmmyyyy) {
  const [day, month, year] = ddmmyyyy.split('-');
  return `${year}-${month}-${day}`;
}

class MomVerseDueDatePageAction {
  constructor(page) {
    this.page = page;
    this.po = new MomVerseDueDatePage(page);
  }

  async openApolloHomePage() {
    await this.page.goto(this.po.homeUrl, { waitUntil: 'domcontentloaded' });
  }

  async navigateToCalculatorFromHome() {
    await this.po.momVerseBanner.click();
    await this.page.waitForURL('**/momverse**', { waitUntil: 'domcontentloaded' });
    await this.po.allToolsLink.click();
    await this.page.waitForURL('**/momverse/tools-and-calculators', {
      waitUntil: 'domcontentloaded',
    });
    await this.po.pregnancyToolsLink.click();
    await this.page.waitForURL('**/momverse/tools-and-calculators/pregnancy', {
      waitUntil: 'domcontentloaded',
    });
    await this.po.dueDateCalculatorLink.click();
    await this.page.waitForURL('**/momverse/t/due-date-calculator', {
      waitUntil: 'domcontentloaded',
    });
    await this.page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {});
    await expect(this.po.dateField).toBeVisible({ timeout: 15000 });
    await expect(this.po.calculateButton).toBeVisible({ timeout: 15000 });
  }

  async openCalculator() {
    await this.page.goto(this.po.calculatorUrl, { waitUntil: 'networkidle' });
    await expect(this.po.dateField).toBeVisible();
  }

  async verifyCalculatorForm() {
    await expect(this.po.calculatorHeading).toBeVisible();
    await expect(this.po.dateField).toBeVisible();
    await expect(this.po.cycleField).toBeVisible();
    await expect(this.po.calculateButton).toBeVisible();
  }

  async verifyCycleLength(expectedCycle) {
    await expect(this.po.cycleField).toHaveText(expectedCycle);
  }

  async calculateDefaultDueDate() {
    await this.page.waitForTimeout(500);
    await this.po.calculateButton.click();
    await this.page.waitForURL('**/momverse/t/due-date-calculator/result', {
      waitUntil: 'domcontentloaded',
    });
    await this.page.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => {});
  }

  async calculateDueDate(lmpDate, cycleDays) {
    await this.openCalculator();
    await this.selectLmpDate(lmpDate);
    await this.selectCycleLength(cycleDays);
    await this.calculateDefaultDueDate();
  }

  async calculateDueDateDaysAgo(daysAgo, cycleDays) {
    const lmpDate = new Date();
    lmpDate.setDate(lmpDate.getDate() - daysAgo);
    const formattedDate = [
      String(lmpDate.getDate()).padStart(2, '0'),
      String(lmpDate.getMonth() + 1).padStart(2, '0'),
      lmpDate.getFullYear(),
    ].join('-');

    await this.calculateDueDate(formattedDate, cycleDays);
  }

  async selectLmpDate(ddmmyyyy) {
    if (await this.po.nativeDateInput.count()) {
      await this.po.nativeDateInput.first().fill(formatDateForInput(ddmmyyyy));
      return;
    }

    if ((await this.po.dateField.innerText()).trim() === ddmmyyyy) {
      return;
    }

    const [day, month, year] = ddmmyyyy.split('-');
    const monthName = [
      'Jan',
      'Feb',
      'Mar',
      'Apr',
      'May',
      'Jun',
      'Jul',
      'Aug',
      'Sep',
      'Oct',
      'Nov',
      'Dec',
    ][Number(month) - 1];

    await this.po.dateField.click();
    await expect(this.po.datePickerDateColumn).toBeVisible();
    if (await this.po.datePickerYearColumn.count()) {
      await this.selectPickerValue(this.po.datePickerYearColumn, year);
    }
    await this.selectPickerValue(this.po.datePickerMonthColumn, monthName);
    await this.selectPickerValue(
      this.po.datePickerDateColumn,
      String(Number(day))
    );
    await this.page.waitForTimeout(300);
    await this.po.datePickerConfirmButton.click();
    if ((await this.po.dateField.innerText()).trim() !== ddmmyyyy) {
      await this.po.dateField.click();
      await this.selectPickerValue(this.po.datePickerDateColumn, String(Number(day)));
      await this.page.waitForTimeout(300);
      await this.po.datePickerConfirmButton.click();
    }
    await expect(this.po.dateField).toHaveText(ddmmyyyy);
  }

  async selectPickerValue(column, targetValue) {
    const items = this.po.pickerItems(column);
    await expect(items.first()).toBeAttached();
    const values = (await items.allTextContents()).map((value) => value.trim());

    if (!values.includes(targetValue)) {
      throw new Error(
        `Picker option "${targetValue}" is not available. Options: ${values.join(', ')}`
      );
    }

    const selected = this.po.pickerSelectedItem(column);
    const targetItem = column.getByText(targetValue, { exact: true });
    const box = await column.boundingBox();
    if (box) {
      await this.page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      for (let i = 0; i < 30; i++) {
        if ((await selected.textContent().catch(() => ''))?.trim() === targetValue) break;
        const delta = await targetItem.evaluate((element) => {
          const col = element.closest('[class*="Picker_column"]') || element.parentElement;
          const cr = col.getBoundingClientRect();
          const er = element.getBoundingClientRect();
          return er.top + er.height / 2 - (cr.top + cr.height / 2);
        });
        if (Math.abs(delta) < 2) break;
        await this.page.mouse.wheel(
          0,
          Math.sign(delta) * Math.max(25, Math.min(180, Math.abs(delta)))
        );
        await this.page.waitForTimeout(120);
      }
    }
    await expect(selected).toHaveText(targetValue);
  }

  async selectCycleLength(cycleDays) {
    await this.po.cycleField.click();
    await this.selectPickerValue(this.po.cycleOptionsColumn, `Around ${cycleDays} days`);
    await this.po.datePickerConfirmButton.click();
    await expect(this.po.cycleField).toHaveText(cycleDays);
  }

  async verifyResultPage() {
    await expect(this.page).toHaveURL(/\/momverse\/t\/due-date-calculator\/result$/);
    await expect(this.po.resultHeading).toBeVisible({ timeout: 15000 });
  }

  async verifyDueDate(expectedDueDate) {
    await this.verifyResultPage();
    await expect(
      this.po.dueDateHeading(expectedDueDate)
    ).toBeVisible({ timeout: 15000 });
  }

  async verifyResultMessage(expectedMessage) {
    await this.verifyResultPage();
    await expect(this.po.resultMessage(expectedMessage)).toBeVisible({
      timeout: 15000,
    });
  }

  async verifyResultActions() {
    await this.verifyResultPage();
    await expect(this.po.calculateAgainButton).toBeVisible();
    await expect(this.po.preconceptionResource).toBeVisible();
  }

  async calculateAgain() {
    await this.po.calculateAgainButton.click();
    await this.page.waitForURL('**/momverse/t/due-date-calculator', {
      waitUntil: 'domcontentloaded',
    });
  }

  async returnToMomVerseHome() {
    await this.po.homeLink.click();
    await this.page.waitForURL('**/momverse', { waitUntil: 'domcontentloaded' });
  }

  async verifyMomVerseHomePage() {
    await expect(this.page).toHaveURL(/\/momverse\/?$/);
  }

  async verifyBlankDateLimitation() {
    await expect(this.po.nativeDateInput).toHaveCount(0);
    await expect(this.po.dateField).toHaveText(/^\d{2}-\d{2}-\d{4}$/);
    await expect(this.po.clearDateButton).toHaveCount(0);
  }

  async tryTypingIntoDatePicker(text) {
    await this.po.dateField.click();
    await expect(
      this.po.datePickerDateColumn
    ).toBeVisible();
    this.dateBeforeTyping = (await this.po.dateField.innerText()).trim();
    await this.page.keyboard.type(text);
  }

  async verifyDateWasNotChangedByTyping() {
    await expect(this.po.dateField).toHaveText(this.dateBeforeTyping);
    if (await this.po.datePicker.count()) {
      await this.po.datePickerCloseButton.click();
    }
  }

  async openCycleLengthOptions() {
    await this.po.cycleField.click();
    await expect(this.po.pickerItems(this.po.datePicker).first()).toBeAttached();
  }

  async verifyCycleOptionsUnavailable(cycleValues) {
    for (const value of cycleValues) {
      await expect(this.po.cycleOption(value)).toHaveCount(0);
    }
  }

  async verifyCycleOptionsAvailable(cycleValues) {
    for (const value of cycleValues) {
      await expect(this.po.cycleOption(value)).toHaveCount(1);
    }
  }

  async validateDueDateDataset(rows) {
    for (const row of rows) {
      await this.calculateDueDate(row.LMP_Date, String(row.Cycle_Days));
      await this.verifyDueDate(row.Expected_Due_Date);
    }
  }
}

module.exports = { MomVerseDueDatePageAction, formatDateForInput };
