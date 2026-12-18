@BuyMedicine @Search
Feature: Medicine Search Bar and Autocomplete

  Background:
    Given the user opens the Apollo Pharmacy Buy Medicines page

  @FunctionalTC_11 @TC_12 @TC_14 @Parameterized @Positive
  Scenario Outline: Verify medicine search by brand name, generic salt, and health symptom
    When the user searches for medicine query "<query>"
    Then search results containing "<expected_keyword>" should be displayed

    Examples:

      | query       | expected_keyword |
      | Dolo 650    | Dolo 650         |
      | Paracetamol | Paracetamol      |
      | Fever       | Fever            |

  @FunctionalTC_13 @Positive @Autocomplete
  Scenario: Verify dynamic autocomplete suggestions on typing
    When the user types "Cet" into the search bar without pressing Enter
    Then the autocomplete dropdown should display matching suggestions for "cet"

  @FunctionalTC_19 @Positive @Autocomplete
  Scenario: Verify clearing search query using the X clear icon
    When the user types "Revital" slowly into the search bar without pressing Enter
    And the user clicks the search clear icon
    Then the search text should clear and the autocomplete dropdown should close

  @FunctionalTC_15 @DataDriven @JSON @Positive
  Scenario: Verify search bar is case-insensitive using JSON data
    When the user searches the uppercase query from JSON test data
    And the user searches the lowercase query from JSON test data
    Then both case-insensitive queries should return the same matching products

  @FunctionalTC_16 @DataDriven @JSON @Positive
  Scenario: Verify search trims leading and trailing blank spaces using JSON data
    When the user searches the whitespace-padded query from JSON test data
    Then the search results should display trimmed product results from JSON test data

  @FunctionalTC_17 @TC_18 @DataDriven @CSV @Negative
  Scenario Outline: Verify negative search handling using CSV data
    When the user runs negative search test "<tc_id>" from CSV file "<csv_file>"
    Then the negative search result for "<tc_id>" should match the expected CSV outcome

    Examples:

      | tc_id | csv_file               |
      | TC_17 | searchNegativeData.csv |
      | TC_18 | searchNegativeData.csv |

  @FunctionalTC_20 @TC_21 @Parameterized @Negative
  Scenario Outline: Verify pressing Enter with an empty or blank-spaces search bar
    When the user submits "<input_type>" search input
    Then the page should remain on the current search view without an empty search error

    Examples:

      | input_type |
      | empty      |
      | spaces     |

  @TC_Excel_Search @DataDriven @Excel @Positive
  Scenario Outline: Verify medicine search using multi-sheet Excel sheet name, row, and column
    When the user searches for medicine query from Excel "BuyMedicine_Search_MultiSheet.xlsx" sheet "<sheet_name>" row <row_num> column <query_col>
    Then search results should match expected keyword from Excel "BuyMedicine_Search_MultiSheet.xlsx" sheet "<sheet_name>" row <row_num> column <expected_col>

    Examples:

      | sheet_name    | row_num | query_col | expected_col |
      | BrandSearch   | 1       | 2         | 3            |
      | GenericSearch | 1       | 2         | 3            |
      | SymptomSearch | 1       | 2         | 3            |
