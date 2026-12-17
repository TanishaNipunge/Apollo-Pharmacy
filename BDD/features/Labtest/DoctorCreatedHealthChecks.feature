
Feature: Doctor Created Health Checks

  Background:
    Given User opens Pune Lab Tests page for Doctor Health Checks

  @TC_10
  Scenario: User searches for CBC Test
    When User enters "CBC Test" in search box
    And User presses Enter
    Then Search results should be displayed


     @TC_04 @positive @parameterized
  Scenario Outline: Verify Full Body Checkup packages
    When User opens Full Body Checkup
    Then Full Body Checkup heading should show 24 packages
    And "<package>" should show "<tests>" tests
    And Its price should be "<price>"
    And Its MRP should be "<mrp>"

    Examples:
      | package                              | tests | price | mrp  |
      | Platinum                             | 102   | 3779  | 9447 |
      | Gold                                 | 74    | 2419  | 6048 |


  @TC_06 @positive
  Scenario: Verify package details
    When User opens Xpert Annual Health Check-Up with Smart Report
    Then Package should show 88 tests
    And Package price should be 2519
    And Package MRP should be 6298


 @TC_07 @positive
Scenario: Verify Add To Cart button for Gold package
  When User adds Apollo Full Body Checkup Gold to cart
  Then Add To Cart button should be clickable


 
  @TC_09 @positive @datadriven @excel
  Scenario: Search doctor-created health check packages using Excel test data
    When User searches for packages using Excel test data
      | fileName                     | sheetName        | cellRef |
      | doctorHealthChecksData.xlsx  | Sheet1           | A5      |
      | doctorHealthChecksData.xlsx  | DoctorPackages   | A2      |
      | doctorHealthChecksExtra.xlsx | HealthChecks     | A2      |
      | doctorHealthChecksExtra.xlsx | WellnessPackages | A4      |
    Then Matching packages should be displayed



  @TC_12 @negative
  Scenario: Verify invalid category page
    When User opens an invalid category URL
    Then Error or fallback page should be displayed
