@Cardiologists
Feature: Consult Cardiologists

  @TC_11 @Positive
  Scenario: TC_11 - Filter by Online Consult
    Given user is on cardiologists page
    When user picks "Online Consult"
    Then online heart doctors appear

  @TC_12 @Negative
  Scenario: TC_12 - Check invalid location error
    Given user is on cardiologists page in "Delhi"
    When user opens location box
    And user enters invalid location
    Then location error appears
    And location stays "Delhi"

  @TC_13 @Static
  Scenario: TC_13 - Check page heading and doctor cards
    Given user is on cardiologists page
    Then heading is "Consult Cardiologists Online - Heart Specialists"
    And heart doctor cards appear

  @TC_14 @DataDriven
  Scenario: TC_14 - Filter by experience
    Given user is on cardiologists page
    When user picks "<experience>"
    Then heart doctors with "<experience>" appear

    Examples:
      | experience  |
      | 0-5 years   |
      | 6-10 years  |
      | 11-16 years |

  @TC_15 @Parameterized
  Scenario: TC_15 - Filter by language
    Given user is on cardiologists page
    When user picks "<language>"
    Then heart doctors who speak "<language>" appear

    Examples:
      | language |
      | English  |
      | Hindi    |
      | Telugu   |