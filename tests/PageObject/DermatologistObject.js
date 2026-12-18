class DermatologistObject {
    constructor(page) {
        this.page = page;
        this.url = 'https://www.apollo247.com/specialties/dermatologists?source=search_box';

        this.searchBox = page.getByPlaceholder('Search Doctors, Specialities, Conditions etc.');
        this.pageBody = page.locator('body');
        this.bookButton = page.getByText(/Consult|Visit/i).first();
    }

    // Find any text option (filter, language, or doctor name)
    getOption(text) {
        return this.page.getByText(text, { exact: false }).first();
    }
}

module.exports = DermatologistObject;