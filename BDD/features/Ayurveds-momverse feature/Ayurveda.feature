@TS_01 @Ayurveda
Feature: Ayurveda Storefront Browsing as a Guest

  As a guest shopper on Apollo Pharmacy
  I want to browse the Ayurveda category, switch pages, and set my delivery pincode
  So that I can view Ayurvedic products without logging in

  @TC_01 @Positive
  Scenario: Open the Ayurveda section from the homepage menu
    Given I am browsing Apollo Pharmacy as a guest on the homepage
    When I select Ayurveda from the top category bar
    Then I should land on the Ayurveda page without being asked to log in

  @TC_02 @Static @Positive
  Scenario: Check the Home and Ayurveda breadcrumb trail
    Given I am on the Ayurveda category page as a guest
    Then I should see the Home and Ayurveda breadcrumb trail with Home clickable

  @TC_04 @Static @Positive
  Scenario: Check the 4-column product grid and card details
    Given I am on the Ayurveda category page as a guest
    Then the product cards should appear in 4 columns with an image, price, and Add button

  @TC_05 @Parameterized @Positive
  Scenario Outline: Move between Ayurveda listing pages using pagination
    Given I am on the Ayurveda category page as a guest
    When I go to page "<page_num>" from the bottom pagination bar
    Then I should be taken to page "<page_num>" without being asked to log in
    
    Examples:

      | page_num |
      | 2        |
      | 3        |
      | 5        |

  @TC_06 @Parameterized @Positive
  Scenario Outline: Change the delivery location using a valid pincode
    Given I am browsing Apollo Pharmacy as a guest on the homepage
    When I enter and select the delivery pincode "<pincode>"
    Then the header should show "<pincode>" as my delivery location without asking me to log in

    Examples:
      | pincode |
      | 411004  |
      | 400001  |

  @TC_06_Excel @DataDriven @Positive
  Scenario Outline: Change the delivery location using multi-sheet Excel data
    Given I am browsing Apollo Pharmacy as a guest on the homepage
    When I enter and select the delivery pincode from Excel sheet "<sheet>" row <row> column "<column>"
    Then the header should show the Excel pincode as my delivery location without asking me to log in

    Examples:
      | sheet         | row | column  |
      | PunePincodes  | 1   | Pincode |
      | MetroPincodes | 1   | 2       |

  @TC_07 @Negative @Parameterized
  Scenario Outline: Block invalid delivery pincodes
    Given I am browsing Apollo Pharmacy as a guest on the homepage
    When I try to submit an invalid pincode "<pincode>"
    Then the invalid pincode should be rejected and my delivery location should not change

    Examples:
      | pincode |
      | 000000  |
      | 123     |
      | abcdef  |
