const { BaseClass } = require('../../BaseClass/Ayurveds-momverse-BaseClass/BaseClass');

class MomVerseDueDatePage extends BaseClass {
  constructor(page) {
    super(page);

    this.homeUrl = 'https://www.apollopharmacy.in/';
    this.momVerseUrl = 'https://www.apollopharmacy.in/momverse';
    this.calculatorUrl = `${this.momVerseUrl}/t/due-date-calculator`;

    this.dateField = page
      .getByText('First Day Of Last Period', { exact: true })
      .locator('xpath=../div/div[1]');
    this.cycleField = page
      .getByText('Average Cycle Length', { exact: true })
      .locator('xpath=../div/div[1]');
    this.calculateButton = page.locator('button[aria-label="Button"]').filter({
      hasText: 'Calculate Due Date',
    });
    this.homeLink = page.getByRole('link', { name: 'Home', exact: true }).first();
    this.momVerseBanner = page.getByRole('link', {
      name: 'Momverse banner Web',
      exact: true,
    });
    this.allToolsLink = page.getByRole('link', { name: 'All Tools', exact: true });
    this.pregnancyToolsLink = page.locator(
      'a[href="/momverse/tools-and-calculators/pregnancy"]'
    );
    this.dueDateCalculatorLink = page.locator(
      'a[href="/momverse/t/due-date-calculator"]'
    );
    this.calculatorHeading = page
      .getByRole('heading', { name: 'Due Date Calculator' })
      .first();
    this.resultHeading = page.getByRole('heading', { name: 'Your Due Date is', exact: true });
    this.calculateAgainButton = page
      .locator('button[aria-label="Button"]')
      .filter({ hasText: 'Calculate Again' });
    this.preconceptionResource = page.getByText('Read more about preconception', {
      exact: true,
    });

    this.nativeDateInput = page.locator('input[type="date"]');
    this.datePicker = page.getByRole('dialog');
    this.datePickerDateColumn = this.datePicker.locator('[class*="Picker_columnDate"]');
    this.datePickerYearColumn = this.datePicker.locator('[class*="Picker_columnYear"]');
    this.datePickerMonthColumn = this.datePicker.locator('[class*="Picker_columnMonth"]');
    this.datePickerConfirmButton = this.datePicker.locator('button[aria-label="Button"]');
    this.datePickerCloseButton = this.datePicker.getByRole('button', { name: 'close button' });
    this.cycleOptionsColumn = this.datePicker.locator('[class*="Picker_column"]').first();
    this.clearDateButton = page.getByRole('button', { name: /clear date/i });
  }

  pickerItems(column) {
    return column.locator('[class*="Picker_item"]');
  }

  pickerSelectedItem(column) {
    return column.locator('[class*="Picker_selected"]').first();
  }

  dueDateHeading(expectedDueDate) {
    return this.page.getByRole('heading', { name: expectedDueDate, exact: true });
  }

  resultMessage(expectedMessage) {
    return this.page.getByText(expectedMessage, { exact: true });
  }

  cycleOption(cycleDays) {
    return this.datePicker.getByText(`Around ${cycleDays} days`, { exact: true });
  }
}

module.exports = { MomVerseDueDatePage };
