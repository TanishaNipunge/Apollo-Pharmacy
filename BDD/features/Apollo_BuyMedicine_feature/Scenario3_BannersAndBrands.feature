@BuyMedicine @Scenario3 @TS_04
Feature: Promotional Banners and Shop By Brand

  Background:
    Given the user opens the Apollo Pharmacy Buy Medicines page

  @TC_32 @Excel @Positive
  Scenario: Verify Trusted Alternatives banner opens generic medicines page
    When the user clicks the Trusted Alternatives banner using data for "TC_32"
    Then the generic medicines page should open

  @TC_33 @Excel @Positive
  Scenario: Verify Apollo SBI Card banner opens credit card details page
    When the user clicks Apply Now on the SBI Card banner using data for "TC_33"
    Then the SBI Card page should open

  @TC_34 @Parameterized @Positive
  Scenario Outline: Verify clicking a brand shows only that brand's products
    When the user goes to Shop By Brand
    And the user clicks the "<brand>" brand
    Then only "<brand>" products should be shown

    Examples:
      | brand   |
      | Whisper |
      | Aveeno  |
      | Volini  |

  @TC_35 @Positive
  Scenario: Verify right arrow slides Shop By Brand carousel forward
    When the user goes to Shop By Brand
    And the user clicks the right arrow on the brand carousel
    Then the next set of brands should appear

  @TC_36 @Positive
  Scenario: Verify left arrow slides Shop By Brand carousel back
    When the user goes to Shop By Brand
    And the user clicks the right arrow on the brand carousel
    And the user clicks the left arrow on the brand carousel
    Then "Whisper" and "Aveeno" should appear again

  @TC_37 @Parameterized @Positive
  Scenario Outline: Verify View All opens the A to Z brand list
    When the user goes to Shop By Brand
    And the user clicks "<link>" in the brand header
    Then the A to Z brand directory page should open

    Examples:
      | link     |
      | View All |

  @TC_38 @DataTable @Positive
  Scenario: Verify brand logos and names align properly
    When the user checks these brand cards in Shop By Brand:
      | brand    |
      | Whisper  |
      | Aveeno   |
      | Volini   |
      | Revital  |
      | MamyPoko |
      | Fast&Up  |
    Then all brand logos should load clearly and match their labels

  @TC_39 @Responsive @Positive
  Scenario: Verify banners and brands fit nicely on tablet screen
    When the user resizes the screen width to 768 pixels
    And the user scrolls through the banners and brand section
    Then the page should not scroll sideways

  @TC_40 @Negative @EdgeCase
  Scenario: Verify double-clicking Apply Now opens only one tab
    When the user scrolls to the SBI Card banner
    And the user double-clicks Apply Now quickly
    Then only one page should open with no errors

  @TC_41 @Positive
  Scenario: Verify mouse cursor becomes a hand on banners and brands
    When the user moves the mouse over the banner and a brand card
    Then the mouse cursor should be a pointer
