@BuyMedicine @Scenario5 @TS_06
Feature: Header utility icons, cart, and support widgets

  # For @Authenticated scenarios, set APOLLO_STORAGE_STATE to a valid Playwright storage-state JSON file.
  @TC_52 @Excel @Positive
  Scenario: Clicking the Apollo Pharmacy logo returns to Home
    Given the user opens the Buy Medicines page for Excel case "TC_52"
    When the user scrolls down and clicks the Apollo Pharmacy logo
    Then the Home page should open or the page should return to the top

  @TC_53 @Excel @Parameterized @Positive
  Scenario: The header Cart icon opens the cart when it contains one item
    Given the user opens the Buy Medicines page for Excel case "TC_53"
    And the cart is prepared with 1 product
    When the user clicks the header Cart icon
    Then the Shopping Cart page should be displayed

  @TC_54 @Excel @Negative
  Scenario: The header Cart icon opens an empty cart with a Browse Medicines CTA
    Given the user opens the Buy Medicines page for Excel case "TC_54"
    And the cart is empty
    When the user clicks the header Cart icon
    Then the empty cart message and Browse Medicines CTA should be displayed

  @TC_55 @Excel @Positive @Authenticated
  Scenario: The logged-in Profile menu shows account options
    Given the user opens the Buy Medicines page for Excel case "TC_55"
    When the user opens the header Profile menu
    Then the account menu should show these options:
      | option       |
      | Orders       |
      | Prescriptions|
      | Logout       |

  @TC_56 @Excel @Negative
  Scenario: The logged-out Profile icon prompts for login and OTP verification
    Given the user opens the Buy Medicines page for Excel case "TC_56"
    When the user opens the header Profile menu
    Then the login and OTP popup should be displayed

  @TC_57 @Excel @Positive
  Scenario: The floating WhatsApp widget opens Apollo support
    Given the user opens the Buy Medicines page for Excel case "TC_57"
    When the user clicks the floating WhatsApp support widget
    Then the Apollo WhatsApp support chat or prompt should open

  @TC_58 @Excel @Positive
  Scenario: The header remains sticky while scrolling to Minimum 50 Percent Off
    Given the user opens the Buy Medicines page for Excel case "TC_58"
    Then the header should remain sticky and accessible

  @TC_59 @Excel @Parameterized @Boundary
  Scenario: The cart badge displays a double-digit product count
    Given the user opens the Buy Medicines page for Excel case "TC_59"
    And the cart is prepared with 12 products
    Then the header cart badge should show 12

  @TC_60 @Excel @Parameterized @Negative
  Scenario Outline: Opening the <utility> utility offline shows friendly feedback
    Given the user opens the Buy Medicines page for Excel case "TC_60"
    When the user opens the "<utility>" utility while offline
    Then a friendly offline or retry message should be visible

    Examples:
      | utility |
      | Cart    |
      | Profile |

  @TC_61 @Excel @Positive @Authenticated
  Scenario: Logging out clears the account session
    Given the user opens the Buy Medicines page for Excel case "TC_61"
    When the user selects Logout from the account menu
    Then the profile should remain in the logged-out Login state
