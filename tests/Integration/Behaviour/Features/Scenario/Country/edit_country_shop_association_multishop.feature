# ./vendor/bin/behat -c tests/Integration/Behaviour/behat.yml -s country --tags edit-country-shop-association-multishop
@restore-all-tables-before-feature
@restore-shops-after-feature
@clear-cache-after-feature
@edit-country-shop-association-multishop
Feature: Edit the shops of a country in multishop
  As a BO user
  I must be able to remove a country from a shop by unticking it

  Scenario: unticking a shop removes the country from it
    Given I enable multishop feature
    And language "language1" with locale "en-US" exists
    And shop "shop1" with name "test_shop" exists
    And shop group "default_shop_group" with name "Default" exists
    And I add a shop "shop2" with name "test_shop2" and color "blue" for the group "default_shop_group"
    And I add a shop "shop3" with name "test_shop3" and color "red" for the group "default_shop_group"
    And I add new country "shared_country" with following properties:
      | name[en-US]                | Shared Country                                   |
      | iso_code                   | QO                                               |
      | call_prefix                | 27                                               |
      | default_currency           | 1                                                |
      | zone                       | 1                                                |
      | need_zip_code              | true                                             |
      | zip_code_format            | NNNNN                                            |
      | address_format             | firstname lastname\naddress1\ncity\nCountry:name |
      | is_enabled                 | true                                             |
      | contains_states            | false                                            |
      | need_identification_number | false                                            |
      | display_tax_label          | true                                             |
      | shop_association           | 1                                                |
    And I edit country "shared_country" with following properties:
      | shop_association | shop1, shop2, shop3 |
    And country "shared_country" should be associated to shops "shop1, shop2, shop3"
    When I edit country "shared_country" with following properties:
      | shop_association | shop3 |
    Then no exception should have been thrown
    And country "shared_country" should be associated to shops "shop3"

  Scenario: a shop of a disabled group, which the tree does not list, keeps the country
    Given I add a shop group "hidden_group" with name "Hidden"
    And I add a shop "shop4" with name "test_shop4" and color "green" for the group "hidden_group"
    And I edit country "shared_country" with following properties:
      | shop_association | shop3, shop4 |
    And shop group "hidden_group" is disabled
    When I edit country "shared_country" with following properties:
      | shop_association | shop1 |
    Then no exception should have been thrown
    And country "shared_country" should be associated to shops "shop1, shop4"
