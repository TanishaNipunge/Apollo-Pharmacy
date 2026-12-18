@Dermatologists
Feature: Dermatologist Listing

  @TC_06 @Positive
  Scenario: TC_06 - Filter by Online Consult
    Given user is on dermatologists page
    When user selects "Online Consult"
    Then online doctors appear

  @TC_07 @Negative
  Scenario: TC_07 - Search invalid text
    Given user is on dermatologists page
    When user searches dermatologist text "@#$%^&*"
    Then search shows "No results found"

  @TC_08 @Static
  Scenario: TC_08 - Check doctor card details
    Given user is on dermatologists page
    When user checks card for "Dr. Charaniya Ashwin"
    Then card shows fee "₹599" and book button

  @TC_09 @DataDriven
  Scenario: TC_09 - Filter by experience
    Given user is on dermatologists page
    When user selects "<experience>"
    Then doctors with "<experience>" years appear

    Examples:
      | experience |
      | 6-10       |
      | 11-16      |

  @TC_10 @Parameterized
  Scenario: TC_10 - Filter by language
    Given user is on dermatologists page
    When user selects "<language>"
    Then doctors who speak "<language>" appear

    Examples:
      | language |
      | Hindi    |
      | Telugu   |