@BuyMedicine @Scenario4 @TS_05
Feature: Product Cards and Quick Add to Cart Flow

  Background:
    Given the user opens the Apollo Pharmacy Buy Medicines page

  # 1. CSV Data-Driven: Product Card Details & Discount Math (TC_42, TC_43)
  @TC_42 @CSV @Positive
  Scenario: Verify all mandatory product card details display on Hot Sellers
    When the user loads Scenario 4 CSV data for "TC_42" and scrolls to the target section
    Then all mandatory product card details should display for "TC_42"

  @TC_43 @CSV @Positive
  Scenario: Verify discount math in Minimum 50 Percent Off section
    When the user loads Scenario 4 CSV data for "TC_43" and scrolls to the target section
    Then the computed discount should match the badge and reflect at least the minimum discount for "TC_43"

  # 2. Static Positive & Parameterized: Quick Add & Stepper Controls (TC_44 to TC_47)
  @TC_44 @TC_45 @Static @Positive
  Scenario: Verify quick Add transforms into quantity stepper and updates header cart badge
    Given the top-right header cart badge starts at 0
    When the user clicks Add on an available product card in the "Hot Sellers" carousel
    Then the Add button should transform immediately into a quantity stepper showing 1
    And the top-right header cart badge should update to 1

  @TC_46 @TC_47 @Parameterized @Positive
  Scenario Outline: Verify stepper transition "<transition>" updates card stepper and header cart badge
    Given the user has added 1 unit of "The Man Company Sky Eau De Perfume" from "Hot Sellers" to the cart
    When the user clicks "<stepperAction>" on that product card stepper
    Then the product card stepper and header cart badge should reflect quantity <expectedQty>

    Examples:
      | transition | stepperAction | expectedQty |
      | 1 -> 2     | +             | 2           |
      | 1 -> 0     | -             | 0           |

  # 3. CSV Data-Driven Negative / Boundary: Max Order Limit (TC_48)
  @TC_48 @CSV @Negative @Boundary
  Scenario: Verify quantity cannot exceed max order limit
    When the user adds the product for "TC_48" and clicks plus past its max allowed limit
    Then the product quantity should remain capped at the max limit for "TC_48"

  # 4. Static Positive: Navigation & Cart Persistence (TC_49, TC_50, TC_51)
  @TC_49 @CSV @Positive
  Scenario: Verify clicking product image or title opens the Product Description Page
    When the user clicks directly on the product image or title using CSV data for "TC_49"
    Then the Product Description Page should open for "TC_49"

  @TC_50 @Static @Positive
  Scenario: Verify View All link in Hot Sellers opens full paginated listing page
    When the user scrolls to the "Hot Sellers" header and clicks View All
    Then the full paginated Hot Sellers product listing page should open

  @TC_51 @Static @Positive
  Scenario: Verify cart count and product stepper persist across Lab Tests and Buy Medicines navigation
    Given the user has added 1 unit of "The Man Company Sky Eau De Perfume" from "Hot Sellers" to the cart
    When the user navigates to the Lab Tests tab and returns to Buy Medicines
    Then the header cart badge and product card stepper should remain at quantity 1
