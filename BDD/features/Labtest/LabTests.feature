Feature: Apollo Pharmacy Lab Tests

  Background:
    Given User opens Apollo Lab Tests Pune page

 
  @TC_49 @static
  Scenario: Check Vital Organs heading and View All link
    Then Vital Organs heading should display with count 8
    And View All link should be visible and clickable

  
  @TC_51 @navigation
  Scenario: Check navigation to the Vital Organs listing page
    When User clicks View All under Vital Organs
    Then User should navigate to Vital Organs listing page
    And URL should contain the expected query parameters
    And All 8 organ categories should be displayed


  @TC_54 @positive
  Scenario: Check Cardiac Risk Panel Prime details
    When User opens Heart category
    And User selects Apollo Cardiac Risk Panel Prime
    Then Cardiac Risk Panel should display 38 tests
    And Cardiac Risk Panel price should be 979
    And Cardiac Risk Panel MRP should be 2447

 
  @TC_58 @negative @skip
  Scenario: Check sample collection availability for an unavailable location
    When User opens Cardiac Risk Panel Superior
    Then No clinic locations should be available

  
  @TC_53 @datadriven @json
  Scenario: Check organ category listings using JSON test data
    When User verifies organ categories using JSON test data
