Feature: Top Booked Tests

  Background:
    Given User opens Apollo Lab Tests Pune page for Top Booked Tests

  @TC_13 @static @positive
  Scenario: Verify Top Booked Tests section heading and View All link
    When User scrolls to Top Booked Tests section
    Then Top Booked Tests heading should display with count 44
    And Top Booked Tests View All link should be visible and clickable

  @TC_14 @positive @json
  Scenario: Verify CBC and HbA1c test cards display required details
    When User scrolls to Top Booked Tests section
    Then CBC and HbA1c test cards should display title, count, price, MRP, discount, and Add button

  @TC_15 @datatable @positive
  Scenario: Verify CBC clinical specifications on details page
    When User opens CBC Test details page under Top Booked Tests
    Then CBC clinical specifications should match the following details:
      | field  | expectedValue |
      | Sample | BLOOD         |
      | Gender | Both          |
      | Age    | 7+            |
      | Prep   | None          |
      | TAT    | 10 hrs        |
      | Price  | ₹369          |

  @TC_18 @positive @json
  Scenario: Verify clicking Add button for FBS Test under Top Booked Tests
    When User adds FBS Test under Top Booked Tests to cart
    Then FBS Test Add button should be clicked successfully

  @TC_24 @negative
  Scenario: Verify graceful 404 or fallback screen for invalid blood test URL
    When User opens invalid Top Booked Tests URL
    Then Graceful error or fallback screen should display without runtime errors or stack traces
