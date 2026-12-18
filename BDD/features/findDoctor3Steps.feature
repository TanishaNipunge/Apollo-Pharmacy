@FindDoctors
Feature: Find Doctors Search Box

  @TC_01 @Positive
  Scenario: Search valid doctor
    Given user is on doctor search page
    When user searches "Orthopedic"
    Then matching doctors appear

  @TC_02 @Negative
  Scenario: Search invalid text
    Given user is on doctor search page
    When user searches "xyz123@@!"
    Then user sees "No result found"
    But search page keeps working

  @TC_03 @Static
  Scenario: Search fixed specialty
    Given user is on doctor search page
    When user searches fixed word "Cardiologist"
    Then heart doctors appear
    But "No result found" does not appear

  @TC_04 @DataDriven 
  Scenario Outline: Search multiple inputs
    Given user is on doctor search page
    When user searches "<search_input>"
    Then user sees "<expected_result>"
    But search page keeps working

    Examples:

      | search_input | expected_result                  |
      | Dentist      | matching specialties and doctors |
      | Gynecologist | matching specialties and doctors |
      | qwerty999    | No result found                  |

  @TC_05 @Parameterized
  Scenario Outline: Update results for search term
    Given user is on doctor search page
    When user searches "<search_term>"
    Then doctors update for "<search_term>"
    And filter tabs update

    Examples:

      | search_term  |
      | Pediatrician |
      | Orthopedic   |


@JSON
Scenario: Search doctors using JSON test data
  Given user is on doctor search page
  When user searches using JSON test data
  Then search results should match JSON test data


@Excel
Scenario: Search doctors using Excel test data
  Given user is on doctor search page
  When user searches using Excel test data
  Then search results should match Excel test data
