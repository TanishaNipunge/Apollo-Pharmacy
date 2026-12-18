@Functional_Testing @Scenario_2 @Scenario2
Feature: Health Devices Tab and Category Listing Validation

  Scenario: TC_SC2_01 - Check Health Devices page opens with filters and products (Static)
    Given the user is on the Apollo Pharmacy Health Devices page
    When the user checks the Health Devices page layout
    Then the Health Devices heading and breadcrumb should be visible
    And the sort dropdown and sidebar filters should be visible
    And Health Devices product cards should be displayed on the page

  Scenario: TC_SC2_02 - Switch Health Devices sub-categories and sort products (Parameterized)
    Given the user is on the Apollo Pharmacy Health Devices page
    When the user switches sub-categories and sort options from "data/healthDevicesData.json"
    Then the Health Devices product cards should remain loaded

  Scenario: TC_SC2_03 - Filter and search Health Devices using Excel test data (Data-Driven)
    Given the user is on the Apollo Pharmacy Health Devices page
    When the user validates Health Devices brands and search keywords from Excel "data/healthDevicesData.xlsx" sheet "HealthDevices"
    Then matching Health Devices results with pricing should be displayed for all Excel rows

  Scenario: TC_SC2_04 - Add a Health Device item to the guest cart without login (Positive)
    Given the user is on the Apollo Pharmacy Health Devices page
    When the user adds a Health Device product to the guest cart
    Then the guest cart should update with the added item
    But the page should not crash or force a login popup

  Scenario: TC_SC2_05 - Check Health Devices behavior with invalid search and wrong URL (Negative)
    Given the user is on the Apollo Pharmacy Health Devices page
    When the user runs the negative invalid search and URL check from "data/healthDevicesData.json"
    Then the application should display a graceful empty state or 404 message
    But the page should not crash or force a login popup
