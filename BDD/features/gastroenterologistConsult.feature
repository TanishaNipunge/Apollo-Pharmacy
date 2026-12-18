@Gastroenterologists
Feature: Consult Gastroenterologists Online

  @TC_16 @Positive
  Scenario: TC_16 - Filter by Online Consult mode
    Given user is on gastro doctors page
    When user selects "Online Consult" mode on gastro page
    Then online gastro doctors appear

  @TC_17 @Negative
  Scenario: TC_17 - Book doctor without login
    Given user is on gastro doctors page
    When user clicks book on a gastro doctor without login
    Then login popup appears

  @TC_18 @Static
  Scenario: TC_18 - Check static page heading and doctor count
    Given user is on gastro doctors page
    Then gastro heading shows "Consult Gastroenterologists Online - GI Medicines Specialists" and "77 doctors"

  @TC_19 @DataDriven
  Scenario: TC_19 - Check invalid or blank location in modal
    Given user is on gastro doctors page
    When user types "<location>" in gastro location box
    Then no location suggestions appear

    Examples:
      | location       |
      | 000000         |
      | XyzFakeCity999 |
      |                |

  @TC_20 @Parameterized
  Scenario: TC_20 - Filter by years of experience
    Given user is on gastro doctors page
    When user filters gastro experience by "<experience>"
    Then gastro doctors with "<experience>" experience appear

    Examples:
      | experience  |
      | 0-5 years   |
      | 6-10 years  |
      | 11-16 years |