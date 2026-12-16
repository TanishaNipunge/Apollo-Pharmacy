@BuyMedicine @Location
Feature: Delivery Location and Pincode Management

  Background:
    Given the user is on the Apollo Pharmacy Buy Medicines page

  @FunctionTC_01 @Positive
  Scenario: Verify location side panel opens on clicking Deliver To
    When the user clicks on Deliver To button
    Then the Location side panel should be displayed

  @FunctionalTC_02 @TC_05 @TC_06 @Parameterized
  Scenario Outline: Verify delivery pincode behavior using parameterized inputs
    When the user opens the delivery location modal
    And the user enters pincode <pincode>
    Then the user should see "<expected_result>"

    Examples:

      | pincode | expected_result |
      | 411045  | 411069          |
      | 882333  | No Result found |

  @FunctionalTC_10 @Positive
  Scenario: Verify selected delivery location persists after page refresh
    When the user selects delivery pincode "411043"
    Then the header should display pincode "411043"
    When the user refreshes the page
    Then the header should display pincode "411043"
