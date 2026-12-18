@Functional_Testing @Scenario_4 @Scenario4
Feature: Health Condition Tab and Sub-Category Validation

  Scenario: TC_SC4_01 - Check Health Condition tab and Browse by Health Conditions cards (Static)
    Given the user opens the Apollo Pharmacy home page for Health Conditions
    When the user checks the Health Condition section on the home page
    Then the Health Condition cards should be visible without requiring login

  Scenario: TC_SC4_02 - Open Health Condition categories and sort products (Parameterized)
    Given the user opens the Apollo Pharmacy home page for Health Conditions
    When the user opens Health Condition categories and applies sort options from "data/healthConditionData.json"
    Then the Health Condition product cards should remain loaded

  Scenario: TC_SC4_03 - Search Health Condition keywords from Excel data (Data-Driven)
    Given the user opens the Apollo Pharmacy home page for Health Conditions
    When the user searches Health Condition keywords from Excel "data/healthConditionData.xlsx" sheet "HealthCondition"
    Then matching Health Condition products with pricing should be displayed for all Excel rows

  Scenario: TC_SC4_04 - Add an OTC Health Condition product to the guest cart without login (Positive)
    Given the user opens the Apollo Pharmacy home page for Health Conditions
    When the user adds a Health Condition product to the guest cart
    Then the Health Condition guest cart should update with the added item
    But the Health Condition page should not crash or force a login popup

  Scenario: TC_SC4_05 - Check Health Condition behavior with invalid search and wrong URL (Negative)
    Given the user opens the Apollo Pharmacy home page for Health Conditions
    When the user runs the Health Condition negative invalid search and URL check from "data/healthConditionData.json"
    Then the Health Condition application should display a graceful empty state or 404 message
    But the Health Condition page should not crash or force a login popup
