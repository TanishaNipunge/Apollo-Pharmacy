@TS_04 @MomVerse
Feature: MomVerse Navigation and Login Flow

  As a guest visitor
  I want to navigate MomVerse and validate its login mobile-number input
  So that the login form handles valid and invalid input correctly

  @TC_25 @Positive
  Scenario: Navigate to the MomVerse landing page using the banner
    Given I am on the Apollo Pharmacy home page
    When I click the Momverse banner
    Then I should land on the MomVerse page

  @TC_26 @Positive
  Scenario: Navigate to All Preconception Articles
    Given I am on the MomVerse landing page
    When I click View all articles
    Then I should see the All Preconception articles page

  @TC_27 @Positive
  Scenario: Open the MomVerse login modal
    Given I am on the MomVerse landing page
    When I open the MomVerse login modal
    Then the login modal should show the +91 prefix, mobile field, and submit button

  @TC_28 @Positive
  Scenario: Enter a valid 10-digit mobile number
    Given the MomVerse login modal is open
    When I enter a MomVerse mobile number "9876543210"
    Then the mobile field should contain "9876543210"
    And the login submit button should be enabled

  @TC_29 @CSV @DataDriven @Positive
  Scenario: Verify valid mobile numbers from CSV
    Given the MomVerse login modal is open
    When I validate the TC_05 mobile numbers from CSV "tests/TestData/MomVerse/mobileNumbers.csv"
    Then every CSV mobile number should be accepted

  @TC_30 @JSON @DataDriven @Negative
  Scenario: Remove alphabetic characters from the mobile number
    Given the MomVerse login modal is open
    When I validate TC_06 mobile numbers from JSON "tests/TestData/MomVerse/mobileNumbers.json"
    Then every JSON mobile number should match its expected value

  @TC_31 @JSON @DataDriven @Negative
  Scenario: Remove hyphens and special characters from the mobile number
    Given the MomVerse login modal is open
    When I validate TC_07 mobile numbers from JSON "tests/TestData/MomVerse/mobileNumbers.json"
    Then every JSON mobile number should match its expected value

  @TC_32 @JSON @DataDriven @Negative
  Scenario: Restrict a mobile number to 10 digits
    Given the MomVerse login modal is open
    When I validate TC_08 mobile numbers from JSON "tests/TestData/MomVerse/mobileNumbers.json"
    Then every JSON mobile number should match its expected value

  @TC_33 @Negative
  Scenario: Enter 10 zeros and verify input and submit state
    Given the MomVerse login modal is open
    When I enter a MomVerse mobile number "0000000000"
    Then the mobile field should contain "0000000000"
    And the login submit button should be enabled
    And submitting should show phone validation without sending OTP

  @TC_34 @DataTable @DataDriven @Negative
  Scenario: Block OTP submission for blank or incomplete mobile numbers
    Given the MomVerse login modal is open
    When I validate the following mobile numbers without sending OTP:
      | mobileNumber |
      |              |
      | 98765        |
    Then every mobile number should remain in the field and OTP submission should be blocked
