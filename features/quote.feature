Feature: Auto insurance quotes

  Background:
    Given I open the quote form

  @smoke
  Scenario: A driver gets a standard liability quote
    When I request a quote for age 35 with "Liability" coverage and 0 claims
    Then the monthly premium is "$66.00"

  @smoke
  Scenario: A driver below the minimum age cannot get a quote
    When I request a quote for age 17 with "Liability" coverage and 0 claims
    Then the form shows "Enter a whole-number age from 18 to 85."
    And no quote is displayed

  @regression
  Scenario Outline: Coverage, age, and claims determine the monthly premium
    When I request a quote for age <age> with "<coverage>" coverage and <claims> claims
    Then the monthly premium is "<premium>"

    Examples:
      | age | coverage      | claims | premium |
      | 18  | Liability     | 0      | $95.00  |
      | 24  | Comprehensive | 2      | $175.00 |
      | 25  | Comprehensive | 1      | $125.00 |
      | 85  | Liability     | 0      | $65.00  |

  @regression
  Scenario: An invalid submission clears the previous quote
    When I request a quote for age 35 with "Liability" coverage and 0 claims
    Then the monthly premium is "$65.00"
    When I request a quote for age 86 with "Liability" coverage and 0 claims
    Then the form shows "Enter a whole-number age from 18 to 85."
    And no quote is displayed
