Feature: Women Care Lab Tests

  Background:
    Given User opens Apollo Lab Tests Pune page for Women Care

  @TC_60 @static @positive
  Scenario: Verify Women Care section heading and View All link
    When User scrolls to Women Care section
    Then Women Care heading should display with count 5
    And Women Care View All link should be visible and clickable

  @TC_63 @navigation @positive 
  Scenario: Verify PCOD Screening opens listing with 9 items
    When User clicks PCOD Screening tile under Women Care
    Then User should navigate to PCOD Screening listing page
    And Pcod Screening heading should display with count 9
    And All 9 PCOD Screening items should be displayed

  @TC_64 @datadriven @csv @positive
  Scenario: Verify Women Care category tiles load diagnostic listings using CSV test data
    When User verifies Women Care category listings using CSV test data

  @TC_66 @positive
  Scenario: Verify clicking Add button for FSH LH and Prolactin Serum test
    When User opens PCOD Screening listing page
    And User adds FSH LH and Prolactin Serum test to cart
    Then Add button for FSH LH and Prolactin Serum should be clickable 

  @TC_67 @datatable @positive
  Scenario: Verify Top Deals and Lipid Profile Test filters isolate comprehensive PCOD packages
    Given the user is on "/lab-tests-category/pcod-screening"
    When the user applies the following sidebar filters:
      | Deals    | Top Deals          |
      | Lab Test | Lipid Profile Test |
    Then comprehensive PCOD packages should be displayed and single hormone tests excluded

  @TC_70 @negative
  Scenario: Verify 404 or fallback screen for invalid Women Care category slug
    When User opens an invalid Women Care category URL
    Then User-friendly error or fallback screen should be displayed without stack traces
