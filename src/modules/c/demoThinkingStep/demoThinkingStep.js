import { LightningElement, api } from "lwc";

const SKILL_ICON =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADQAAAA0CAYAAADFeBvrAAADZ0lEQVR4AeyZW1rkIBBG42xsdE/9bvvee9JZmfOfNGG4VDLcko5++lGBEKiqQxEI7a/pm/39AJ09oGaELpfL1cmn8kfLu3y4lg5kBuQ6v0oBouzh6VkevMovwCjrdj1FQHRS07OAyJUoAfMe1Rg3HkgwdECMZuepkp+b088DyeU0Mh+qe7ndbk/kEu6V+fTBsz1Fll4kb5IwpX6Gz6YQKHqgmzc5O0O4/I/qwrR7NLErySKiKK3aDoGiRlI0wywEus8UL88OyCNftuyFQFvtvsyzWqBopLZCP3gEiqd7LVC3nxoE9pPdpu+hQIIBhHeVjZK8e4BSBatAMp598qhzrxPhkhuWpXpMWgUqVF8MqAEiOqHaZ9WV9o/eXSn5LTFTCJRuYGaHjkrLieFR8kBunwEqHY0OhntXRYLoWNEgSjy7Nxxw9UDoAkoyf+4of0pFbQBWVp4czFYkWCCGQUVA5W7+v6VAGH2+jldhAi1AsQiZYBrYdNZY0Z7V1QKlirP3IgABZtXwbD2/bILlzfOaWqBcQ1AjGEa4BSTQMhcBQ898U3MZCiTDWcRU15rSz50iPUOBNNet80uRI0EjpjULE9EOqifqp+VPs8GczlVAcjhSKuWZUrW5SjgU1q6I6AYEoSz19akKqEa9oGrAOEx2gSy+7Qa0GABM5a1oAZNOL3VpS7sD4ZaDsqYRv0uUwqSLRDbdsdUCFDm29nKiPBErSqmTSZf62xageivqoSgxEIju7kl1pdG5dyi4HgbkfAmjFJbd4/7sUCBFhAgBUvPuLJT0Xcrk5ibeApTOe/PlxKIlgmI5ZwO2HnfXtQB1G91TwQ9Q7eiyrI8Qw6451XeJkAPgwPYpRzgGjBKp+5dkBxvo9pUtQCWrTckp1TvRWeBk7PezFqBN+xo1pgKy2W7wQz+AxUCdDhDV0WK6dAQQmyhHg6Fi0qiyGkgbIyOtrj4dPb28YatQDWQpOVPdECC3EBzGZdjzs6YViA/MEICfnZbl0684rkH67eeq2zIHk9rwylqBvAJX4D1ig8MQZVc9Z8CyAQ4RacROasMPcBOQFgY2Mq9ERh6ZWEW7p9zkoLyiBxHxA0t0FGmK0OK8oFCGHA3G7ACGmbK4M+ddQGgQFCFn08z+/aJne9VxSMxg8KcbCCVnkm8H9BcAAP//X33BQwAAAAZJREFUAwDnyjKH/15DiwAAAABJRU5ErkJggg==";

export default class DemoThinkingStep extends LightningElement {
  static renderMode = "light";

  @api text;
  @api count;
  @api unit = "results";
  @api skill = false;
  @api showCount = false;
  @api hideSpark = false;
  @api fadeSpark = false;

  skillIcon = SKILL_ICON;

  get countLabel() {
    return `${this.count} ${this.unit}`;
  }

  get sparkClass() {
    return this.fadeSpark ? "step__spark step__spark--fade" : "step__spark";
  }
}
