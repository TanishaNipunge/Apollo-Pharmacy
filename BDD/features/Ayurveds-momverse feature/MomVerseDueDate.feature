@TS_05 @MomVerseDueDate
Feature: MomVerse Due Date Calculator
  As a MomVerse visitor
  I want to calculate and validate a pregnancy due date
  So that I can explore due date estimates and pregnancy resources

  @MomVerse_TC_35 @Static
  Scenario: Navigate from Apollo Pharmacy to the calculator and return to MomVerse
    Given I open Apollo Pharmacy home for the due date calculator
    When I navigate through MomVerse All Tools and Pregnancy to the due date calculator
    And I calculate a due date using the default calculator values
    Then I should see the due date result
    When I return to MomVerse Home
    Then I should be on the MomVerse home page

  @MomVerse_TC_36 @Static
  Scenario: Verify the due date calculator form and default cycle length
    Given I am on the due date calculator page
    Then the date picker, cycle length, and calculate button should be visible
    And the default cycle length should be "28"

  @MomVerse_TC_37 @Static 
  Scenario: Verify result links and return to the calculator
    Given I have calculated a due date that shows preconception resources
    Then the result page should show Calculate Again and the preconception resource
    When I click Calculate Again
    Then I should be back on the due date calculator form

  @MomVerse_TC_38 @Positive
  Scenario: Calculate a due date with the default 28-day cycle and return Home
    Given I am on the due date calculator page
    And the default cycle length should be "28"
    When I calculate a due date using the default calculator values
    Then I should see the due date result
    When I return to MomVerse Home
    Then I should be on the MomVerse home page

  @MomVerse_TC_39 @Positive
  Scenario: Calculate a due date for a 29-day cycle and return Home
    Given I am on the due date calculator page
    When I calculate a due date for LMP "01-12-2027" with a "29" day cycle
    Then the due date result should be "September 09, 2028"
    And the result should say "Congratulations, You are 0 weeks Pregnant"
    When I return to MomVerse Home
    Then I should be on the MomVerse home page

  @MomVerse_TC_40 @Negative @LivePickerLimitation
  Scenario: Confirm the live date picker does not support a blank LMP value
    Given I am on the due date calculator page
    Then the live date picker should show its default date and no blank-date control

  @MomVerse_TC_41 @Negative
  Scenario: Reject typed characters in the custom date picker
    Given I am on the due date calculator page
    When I try to type "abcd" into the custom date picker
    Then the selected date should remain unchanged

  @MomVerse_TC_42 @Negative
  Scenario: Restrict cycle length options to the supported range
    Given I am on the due date calculator page
    When I open the cycle length options
    Then cycle lengths "10" and "60" should not be available
    And cycle lengths "21" and "35" should be available

  @MomVerse_TC_43 @DDT_CSV
  Scenario: Calculate due dates from the cycle length CSV dataset
    Given I am on the due date calculator page
    When I validate due dates from CSV "tests/TestData/MomVerseData/MomVerseCycleData.csv"
    Then each CSV due date should match its expected result

  @MomVerse_TC_44 @DDT_JSON
  Scenario: Calculate due dates from the leap year JSON dataset
    Given I am on the due date calculator page
    When I validate due dates from JSON "tests/TestData/MomVerseData/MomVerseLeapYearData.json"
    Then each JSON due date should match its expected result

  @MomVerse_TC_45 @Parameterized @DDT_Table
  Scenario Outline: Calculate due dates using an inline feature data table
    Given I am on the due date calculator page
    When I calculate a due date for LMP "<LMP_Date>" with a "<Cycle_Days>" day cycle
    Then the due date result should be "<Expected_Due_Date>"

    Examples:
      | LMP_Date   | Cycle_Days | Expected_Due_Date  |
      | 12-12-2026 | 21         | September 13, 2027 |
      | 12-12-2026 | 28         | September 20, 2027 |
      | 12-12-2026 | 35         | September 27, 2027 |

  @MomVerse_TC_46
  Scenario: Verify gestational week for the default LMP date
    Given I am on the due date calculator page
    When I calculate a due date for an LMP date 0 days ago with a "28" day cycle
    Then the result should say "Congratulations, You are 0 weeks Pregnant"
