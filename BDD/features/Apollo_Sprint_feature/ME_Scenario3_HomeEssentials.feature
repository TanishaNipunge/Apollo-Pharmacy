@Functional_Testing @Scenario_3 @Scenario3
Feature: Home Essentials Tab and Category Listing Validation

  Scenario: TC_SC3_01 - Check Home Essentials page heading, filters and products (Static)
    Given the user is on the Apollo Pharmacy Home Essentials page
    When the user checks the Home Essentials page layout
    Then the Home Essentials heading and breadcrumb should be visible
    And the Home Essentials sort dropdown and sidebar filters should be visible
    And Home Essentials product cards should be displayed on the page

  Scenario: TC_SC3_02 - Switch Home Essentials sub-categories and sort products (Parameterized)
    Given the user is on the Apollo Pharmacy Home Essentials page
    When the user switches Home Essentials sub-categories and sort options from "data/homeEssentialsData.json"
    Then the Home Essentials product cards should remain loaded

  Scenario: TC_SC3_03 - Filter and search Home Essentials from Excel data (Data-Driven)
    Given the user is on the Apollo Pharmacy Home Essentials page
    When the user validates Home Essentials brands and product keywords from Excel "data/homeEssentialsData.xlsx" sheet "HomeEssentials"
    Then matching Home Essentials results with pricing should be displayed for all Excel rows

  Scenario: TC_SC3_04 - Add a Home Essentials item to the guest cart without login (Positive)
    Given the user is on the Apollo Pharmacy Home Essentials page
    When the user adds a Home Essentials product to the guest cart
    Then the Home Essentials guest cart should update with the added item
    But the Home Essentials page should not crash or force a login popup

  Scenario: TC_SC3_05 - Check Home Essentials behavior with invalid search and wrong URL (Negative)
    Given the user is on the Apollo Pharmacy Home Essentials page
    When the user runs the Home Essentials negative invalid search and URL check from "data/homeEssentialsData.json"
    Then the Home Essentials application should display a graceful empty state or 404 message
    But the Home Essentials page should not crash or force a login popup
