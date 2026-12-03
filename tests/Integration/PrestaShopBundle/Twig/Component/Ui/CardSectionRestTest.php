<?php
/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */

declare(strict_types=1);

namespace Tests\Integration\PrestaShopBundle\Twig\Component\Ui;

use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;
use Symfony\Component\Form\Extension\Core\Type\FormType;
use Symfony\Component\Form\Extension\Core\Type\HiddenType;
use Symfony\Component\Form\Extension\Core\Type\TextType;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Session\Session;
use Symfony\Component\HttpFoundation\Session\Storage\MockArraySessionStorage;

/**
 * card_section_rest.html.twig, the last section of a kit form's card: the visible fields the page placed in no section,
 * nothing when only hidden ones are left (they go with form_end()).
 */
class CardSectionRestTest extends KernelTestCase
{
    public function testAFieldPlacedInNoSectionShowsUnderOtherSettings(): void
    {
        $html = $this->render(['vat_prefix' => TextType::class]);

        $this->assertStringContainsString('<section class="ps-card-section" aria-labelledby="country-more_title" id="country-more">', $html);
        $this->assertStringContainsString('>Other settings</h2><p class="ps-card-section__description">Settings added by your modules.</p>', $html);
        $this->assertStringContainsString('id="country_vat_prefix"', $html);
        $this->assertStringNotContainsString('id="country_name"', $html);
    }

    public function testOnlyHiddenFieldsLeftAddNoSection(): void
    {
        $html = $this->render(['tracking' => HiddenType::class]);

        $this->assertStringNotContainsString('ps-card-section', $html);
        $this->assertStringNotContainsString('country_tracking', $html);
    }

    public function testEveryFieldPlacedAddsNoSection(): void
    {
        $this->assertStringNotContainsString('ps-card-section', $this->render([]));
    }

    /**
     * @param array<string, class-string> $moduleFields
     */
    private function render(array $moduleFields): string
    {
        self::bootKernel();
        $request = new Request();
        $request->setSession(new Session(new MockArraySessionStorage()));
        static::getContainer()->get('request_stack')->push($request);
        $builder = static::getContainer()->get('form.factory')->createNamedBuilder('country', FormType::class, null, ['csrf_protection' => true]);
        $builder->add('name', TextType::class, ['label' => 'Country']);
        foreach ($moduleFields as $name => $type) {
            $builder->add($name, $type);
        }
        // The page places its own fields, then the rest
        $template = "{% form_theme form '@PrestaShop/Admin/TwigTemplateForm/ui_kit_layout.html.twig' %}{% do form.name.setRendered() %}"
            . "{{ include('@PrestaShop/Admin/Component/Ui/card_section_rest.html.twig', {form: form, id: 'country-more'}) }}";

        return static::getContainer()->get('twig')->createTemplate($template)->render(['form' => $builder->getForm()->createView()]);
    }
}
