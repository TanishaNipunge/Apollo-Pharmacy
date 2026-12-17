@TS_02 @CorporateLogin
Feature: Corporate Account Login Drawer and Empty Cart

  As a guest corporate user on Apollo Pharmacy
  I want to validate the corporate login screen with Emp/Rtd ID and empty cart navigation
  So that invalid inputs are blocked and invalid employee IDs show clear error messages

  @Corp_TC_08 @Static @Positive
  Scenario: Verify static UI elements and default state in corporate login drawer
    Given I open the Login to your corporate account drawer
    Then the corporate login screen should show default Company Email ID selected and disabled submit button

  @Corp_TC_09 @Negative
  Scenario: Keep submit button disabled for empty and incomplete email formats
    Given I open the Login to your corporate account drawer
    When I enter "" in the corporate email field
    Then the corporate submit button should be "Disabled"
    When I enter "akashlilindkfjju@" in the corporate email field
    Then the corporate submit button should be "Disabled"
    When I enter "72674878327738" in the corporate email field
    Then the corporate submit button should be "Disabled"

  @Corp_TC_10 @Negative
  Scenario: Validate invalid Emp/Rtd ID after selecting Tata company
    Given I open the Login to your corporate account drawer
    When I select Emp-Rtd ID option
    And I search "tata", select "TCS/Tata Consultancy Services", and enter Emp-Rtd ID "EMP12345"
    Then the corporate submit button should be "Enabled"
    And submitting Emp-Rtd ID should show "Invalid Emp/Rtd ID"

  @Corp_TC_11 @Parameterized
  Scenario Outline: Validate Emp/Rtd ID button state and error across parameters
    Given I open the Login to your corporate account drawer
    When I select Emp-Rtd ID option
    And I check Emp-Rtd ID for company "tata" option "TCS/Tata Consultancy Services" with id "<emp_id>" expecting button "<button_state>" and error "<expected_error>"

    Examples:
      | emp_id   | button_state | expected_error    |
      | EMP12345 | Enabled      | Invalid Emp/Rtd ID |
      | TATA999  | Enabled      | Invalid Emp/Rtd ID |
      |          | Disabled     | None               |

  @Corp_TC_12 @Corp_TC_05_Excel @DataDriven
  Scenario: Validate Emp/Rtd ID dataset using Excel sheet
    Given I open the Login to your corporate account drawer
    
When I validate Emp-Rtd ID dataset from Excel "tests/TestData/CorporateData/CorporateLogin_TestData.xlsx" sheet "Corporate_EmpId_Data"


  @Corp_TC_13 @Corp_TC_05_Json @DataDriven
  Scenario: Validate Emp/Rtd ID dataset using JSON file
    Given I open the Login to your corporate account drawer
    When I validate Emp-Rtd ID dataset from JSON "tests/TestData/CorporateData/CorporateEmpIdData.json"

  @Corp_TC_14 @Corp_TC_05_Table @DataDriven
  Scenario: Validate Emp/Rtd ID dataset using feature DataTable
    Given I open the Login to your corporate account drawer
    When I validate Emp-Rtd ID dataset from the DataTable:
      | Row_ID | Company_Search | Company_Option                | Emp_ID   | Expected_Button | Expected_Error     |
      | ROW_01 | tata           | TCS/Tata Consultancy Services | EMP12345 | Enabled         | Invalid Emp/Rtd ID |
      | ROW_02 | tata           | TCS/Tata Consultancy Services | TATA999  | Enabled         | Invalid Emp/Rtd ID |
      | ROW_03 | tata           | TCS/Tata Consultancy Services |          | Disabled        | None               |

  @Corp_TC_15 @Positive
  Scenario: Navigate to empty cart page from header cart icon
    When I click the Cart icon in the top-right header as a guest
    Then I should see the empty cart page with YOUR CART IS EMPTY and GO TO PHARMACY button
