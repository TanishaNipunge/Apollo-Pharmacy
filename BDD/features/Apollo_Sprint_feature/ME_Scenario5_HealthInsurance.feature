@Functional_Testing @Scenario_5 @Scenario5
Feature: Health Insurance Plans and Top-Up Insurance Quote Validation

  Scenario: TC_SC5_01 - Check Health Insurance page loads with default quote widget (Static)
    Given the user opens the Apollo Health Insurance page
    When the user checks the default Health Insurance quote widget
    Then the Health Insurance heading and quote widget should be visible
    And the default Male gender should be selected with View Plans disabled

  Scenario: TC_SC5_02 - Toggle Male and Female gender to check spouse label updates (Parameterized)
    Given the user opens the Apollo Health Insurance page
    When the user toggles genders from "data/healthInsuranceData.json"
    Then the spouse label should update accordingly and View Plans should stay disabled

  Scenario: TC_SC5_03 - Validate Health Insurance member combinations from Excel data (Data-Driven)
    Given the user opens the Apollo Health Insurance page
    When the user validates Health Insurance combinations from Excel "data/healthInsuranceData.xlsx" sheet "HealthInsurance"
    Then View Plans should become enabled for every valid Excel combination

  Scenario: TC_SC5_04 - Configure Top-Up Health Insurance with 2 Adults and 1 Child and View Plans (Positive)
    Given the user opens the Apollo Top-Up Health Insurance page
    When the user selects 2 Adults and 1 Child and clicks View Plans
    Then the Top-Up quote should proceed without forcing an immediate OTP login

  Scenario: TC_SC5_05 - Check Health Insurance behavior with zero members and invalid URL (Negative)
    Given the user opens the Apollo Health Insurance page
    When the user selects and then unselects Self so zero members are chosen
    Then View Plans should remain disabled
    When the user opens the invalid Health Insurance URL from "data/healthInsuranceData.json"
    Then the Insurance page should handle the invalid URL gracefully without crashing
