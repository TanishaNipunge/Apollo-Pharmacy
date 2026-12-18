@Functional_Testing @Scenario_1 @Scenario1
Feature: Apollo SBI Credit Card Overview and Savings Calculator

  Scenario: TC_SC1_01 - Check credit card overview page opens and shows the card title (Static)
    Given I open the credit card overview page
    When I check the overview page content
    Then I should see the credit card title
    And the page should stay loaded properly

  Scenario: TC_SC1_02 - Open FAQs and How to Videos sections from the overview page (Parameterized)
    Given I open the credit card overview page
    When I click the "FAQs" tab
    Then the page should stay loaded properly
    When I click the "How to Videos" tab
    Then the page should stay loaded properly

  Scenario: TC_SC1_03 - Calculate savings using monthly spend combinations from Excel (Data-Driven)
    Given I open the credit card overview page
    When I test monthly spend combinations from the Excel sheet in calculator
    Then the calculator output should be valid

  Scenario: TC_SC1_04 - Calculate savings using minimum or low spend values (Positive)
    Given I open the credit card overview page
    When I test minimum spend values from the Excel sheet in calculator
    Then the calculator output should be valid

  Scenario: TC_SC1_05 - Check calculator behavior with negative and text inputs (Negative)
    Given I open the credit card overview page
    When I test invalid values from the Excel sheet in calculator
    Then the calculator output should be valid
    But it should not display broken or invalid numbers
