<?php
/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */

declare(strict_types=1);

namespace Tests\Integration\PrestaShopBundle\Twig\Component\Ui;

use PrestaShopBundle\Form\Admin\Type\SwitchType;
use Symfony\Component\Form\Extension\Core\Type\ChoiceType;
use Symfony\Component\Form\Extension\Core\Type\FormType;
use Symfony\Component\Form\Extension\Core\Type\TextType;
use Symfony\Component\Form\FormFactoryInterface;
use Symfony\Component\Form\FormView;

/**
 * A form view built from a form fixture of the stories (ui/src/stories/fixtures/*.json with "kind": "form"): the story
 * and the kit theme render the same fields. No token: the story cannot know it.
 */
final class FormFixture
{
    private const TYPES = [
        'choice' => ChoiceType::class,
        'switch' => SwitchType::class,
        'text' => TextType::class,
    ];

    public static function build(FormFactoryInterface $factory, string $name): FormView
    {
        $fixture = json_decode(file_get_contents(__DIR__ . '/../../../../../../ui/src/stories/fixtures/' . $name . '.json'), true, 512, JSON_THROW_ON_ERROR);

        $builder = $factory->createNamedBuilder($fixture['name'], FormType::class, $fixture['data'], ['csrf_protection' => false]);
        foreach ($fixture['fields'] as $field) {
            $builder->add($field['name'], self::TYPES[$field['type']], $field['options'] ?? []);
        }

        return $builder->getForm()->createView();
    }
}
