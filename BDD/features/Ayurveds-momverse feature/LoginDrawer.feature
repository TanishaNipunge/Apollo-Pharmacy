@TS_03 @LoginDrawer
Feature: Login and Mobile Verification Drawer

  As a guest shopper on Apollo Pharmacy
  I want to enter and validate my mobile number and accept Terms and Conditions in the login drawer
  So that OTP login only proceeds with a valid 10-digit Indian mobile number

  @TC_16 @Positive
  Scenario: Enter a valid 10-digit mobile number in the login drawer
    Given I open the Apollo Pharmacy login drawer
    When I enter mobile number "8154832153"
    Then the phone field should accept "8154832153" with the +91 prefix and no error

  @TC_17 @Negative
  Scenario: Keep Continue disabled when Terms and Conditions is unchecked
    Given I open the Apollo Pharmacy login drawer
    When I enter mobile number "8154832153"
    And I leave Terms and Conditions unchecked
    Then the Continue button should be "disabled"

  @TC_18 @Positive
  Scenario: Enable Continue when Terms and Conditions is checked
    Given I open the Apollo Pharmacy login drawer
    When I enter mobile number "8154832153"
    And I check Terms and Conditions
    Then the Continue button should be "enabled"

  @TC_19 @Negative
  Scenario: Keep Continue disabled for fewer than 10 digits
    Given I open the Apollo Pharmacy login drawer
    When I enter mobile number "815483215"
    And I check Terms and Conditions
    Then the Continue button should be "disabled"

  @TC_20 @Negative
  Scenario: Restrict mobile input to 10 numeric digits
    Given I open the Apollo Pharmacy login drawer
    When I enter mobile number "815483215399"
    Then the phone field value should be sanitized to "8154832153"
    When I enter mobile number "abc@#123"
    Then the phone field value should be sanitized to "123"

  @TC_21 @Negative
  Scenario: Show validation error for invalid starting digit
    Given I open the Apollo Pharmacy login drawer
    When I enter mobile number "1234567890"
    And I check Terms and Conditions
    Then I should see validation error "This seems like a wrong number"
    And the Continue button should be "disabled"

  @TC_22 @Static @Positive
  Scenario: Check promotional banners, WhatsApp opt-in, and legal links in login drawer
    Given I open the Apollo Pharmacy login drawer
    Then the drawer should show promotional banners, WhatsApp opt-in, and legal links

  @TC_23 @Parameterized
  Scenario Outline: Verify Continue button state across mobile validity and Terms checkbox matrix
    Given I open the Apollo Pharmacy login drawer
    When I enter mobile number "<mobile>"
    And I set Terms and Conditions to "<tnc_state>"
    Then the Continue button should be "<continue_state>"

    Examples:
      | mobile     | tnc_state | continue_state |
      | 8154832153 | checked   | enabled        |
      | 8154832153 | unchecked | disabled       |
      | 12345      | checked   | disabled       |
      |            | unchecked | disabled       |

  @TC_24 @DataDriven
  Scenario Outline: Verify mobile boundary and format validation vectors
    Given I open the Apollo Pharmacy login drawer
    When I enter mobile number "<input>"
    And I check Terms and Conditions
    Then the phone field value should be sanitized to "<sanitized>"
    And the Continue button should be "<continue_state>"
    And if enabled and clicked, validation error should be "<error_msg>"

    Examples:
      | vector_id | input        | sanitized  | continue_state | error_msg                      |
      | VEC-01    | 8154832153   | 8154832153 | enabled        | none                           |
      | VEC-02    | 7218901530   | 7218901530 | enabled        | none                           |
      | VEC-03    | 815483215    | 815483215  | disabled       | This seems like a wrong number |
      | VEC-04    | 815483215399 | 8154832153 | enabled        | none                           |
      | VEC-05    | abc@#123     | 123        | disabled       | This seems like a wrong number |
      | VEC-06    | 1234567890   | 1234567890 | disabled       | This seems like a wrong number |
