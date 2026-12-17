Feature: Popular Health Checkup Packages

  Background:
    Given User opens Apollo Lab Tests Pune page for Popular Health Checkup Packages

  @TC_38 @datadriven @excel @positive
  Scenario: Verify Popular Health Checkup Packages cards using Excel test data
    When User scrolls to Popular Health Checkup Packages section
    Then Popular Health Checkup Packages cards from Excel should display tests, highlights, price, MRP, discount, and TAT

  @TC_42 @excel @positive
  Scenario: Verify clicking Add button for Apollo Thyroid Assessment Basic
    When User adds Apollo Thyroid Assessment Basic from Excel to cart
    Then Popular package Add button should be clicked successfully

  @TC_44 @excel @positive
  Scenario: Verify sorting Popular Health Checkup Packages by price Low to High and High to Low
    When User opens Popular Health Checkup Packages listing page
    Then Packages should sort accurately by Price Low to High and High to Low within Excel range

  @TC_45 @datatable @positive
  Scenario: Verify Must Have Tests sidebar filters isolate packages containing both tests
    When User opens Popular Health Checkup Packages listing page
    And User applies the following Must Have Tests filters:
      | filterGroup     | filterOption       |
      | Must Have Tests | CBC Test           |
      | Must Have Tests | Urine Routine Test |
    Then Filtered packages containing both tests should remain displayed

  @TC_48 @negative @excel
  Scenario: Verify invalid package search from Excel shows clean UI without runtime errors
    When User searches for invalid package query from Excel
    Then Clean no-match search UI should display without runtime errors or broken layout
