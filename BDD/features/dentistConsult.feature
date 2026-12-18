@Dentists
Feature: Consult Dentists Online

  @TC_21 @Positive
  Scenario: TC_01 - Filter by dental sub-speciality
    Given user is on dentists page
    When user selects sub-speciality "<sub_speciality>"
    Then dentists for "<sub_speciality>" appear

    Examples:
      | sub_speciality   |
      | Child Specialist |
      | Dentist          |
      | Endodontics      |

  @TC_22 @Negative
  Scenario: TC_02- Try booking after slot timer expires
    Given user is on dentists page
    When user checks wait time for "Dr. Ivy Ghosh" is more than 5 minutes
    And user clicks book on "Dr. Ivy Ghosh"
    Then instant booking is blocked and slot or login screen appears

  @TC_23 @Static
  Scenario: TC_02 - Check fixed details on dentist card
    Given user is on dentists page
    Then dentist card for "<doctor_name>" shows name, specialty, experience, qualifications, clinic, fee, and book button

    Examples:
      | doctor_name     |
      | Dr. Ivy Ghosh   |
      | Dr. Bristi Nath |

  @TC_24 @DataDriven
  Scenario: TC_04 - Check search bar blocks SQL and HTML injection
    Given user is on specialties page
    When user types injection payload "<payload>" in search bar
    Then no script alert runs and page stays safe

    Examples:
      | payload                   |
      | <script>alert(1)</script> |
      | ' OR 1=1 --               |

  @TC_25 @Parameterized
  Scenario: TC_05 - Filter by consultation fee
    Given user is on dentists page
    When user selects fee bracket "<fee_range>"
    Then dentist results update for fee "<fee_range>"

    Examples:
      | fee_range |
      | 100-500   |
      | 500-1000  |
      | 1000+     |
