<?php
/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */

namespace PrestaShopBundle\Controller\Admin\Improve\International;

use PrestaShop\PrestaShop\Adapter\LegacyContext;
use PrestaShop\PrestaShop\Adapter\Translations\TranslationRouteFinder;
use PrestaShop\PrestaShop\Core\Addon\Theme\Theme;
use PrestaShop\PrestaShop\Core\Form\ChoiceProvider\TranslationTypeChoiceProvider;
use PrestaShop\PrestaShop\Core\Form\FormHandlerInterface;
use PrestaShop\PrestaShop\Core\Kpi\Row\HookableKpiRowFactory;
use PrestaShop\PrestaShop\Core\Language\Copier\LanguageCopierConfig;
use PrestaShop\PrestaShop\Core\Language\Copier\LanguageCopierInterface;
use PrestaShop\PrestaShop\Core\Language\LanguageInterface;
use PrestaShop\PrestaShop\Core\Language\LanguageRepositoryInterface;
use PrestaShop\PrestaShop\Core\Language\Pack\Import\LanguagePackImporterInterface;
use PrestaShop\PrestaShop\Core\Security\Permission;
use PrestaShop\PrestaShop\Core\Translation\Export\TranslationCatalogueExporter;
use PrestaShop\PrestaShop\Core\Translation\Storage\Provider\Definition\ProviderDefinitionInterface;
use PrestaShopBundle\Controller\Admin\PrestaShopAdminController;
use PrestaShopBundle\Controller\Attribute\AllShopContext;
use PrestaShopBundle\Exception\InvalidModuleException;
use PrestaShopBundle\Form\Admin\Improve\International\Translations\ModifyTranslationsType;
use PrestaShopBundle\Security\Attribute\AdminSecurity;
use PrestaShopBundle\Translation\Exporter\ThemeExporter;
use Symfony\Component\DependencyInjection\Attribute\Autowire;
use Symfony\Component\HttpFoundation\BinaryFileResponse;
use Symfony\Component\HttpFoundation\RedirectResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpFoundation\ResponseHeaderBag;

/**
 * Admin controller for the International pages.
 */
#[AllShopContext]
class TranslationsController extends PrestaShopAdminController
{
    public const CONTROLLER_NAME = 'ADMINTRANSLATIONS';

    /**
     * @deprecated
     */
    public const controller_name = self::CONTROLLER_NAME;

    /**
     * Renders the translation page
     */
    #[AdminSecurity("is_granted('read', request.get('_legacy_controller'))")]
    public function overviewAction(
        Request $request,
        LanguageRepositoryInterface $languageRepository,
        TranslationTypeChoiceProvider $typeChoiceProvider,
    ): Response {
        $type = $request->query->getString('type');
        $selected = $request->query->getString('selected');
        $lang = $request->query->getString('lang');

        // Opened without what to translate
        if ('' === $type || '' === $lang) {
            return $this->redirectToRoute('admin_international_translations_show_settings');
        }

        $isTheme = ProviderDefinitionInterface::TYPE_THEMES === $type && ModifyTranslationsType::CORE_TRANSLATIONS_CHOICE_INDEX !== $selected;
        /** @var LanguageInterface|null $language */
        $language = $languageRepository->getOneByIsoCode($lang);
        $title = $this->trans('Translations', [], 'Admin.Navigation.Menu');
        $name = $isTheme || ProviderDefinitionInterface::TYPE_MODULES === $type ? $selected : array_search($type, $typeChoiceProvider->getChoices(), true);

        return $this->render('@PrestaShop/Admin/Improve/International/Translations/overview.html.twig', [
            'is_shop_context' => $this->getShopContext()->getShopConstraint()->isSingleShopContext(),
            'layoutTitle' => sprintf('%s: %s', $name ?: $title, $language?->getName() ?? strtoupper($lang)),
            'canEdit' => $this->isGranted(Permission::CREATE, self::CONTROLLER_NAME) || $this->isGranted(Permission::UPDATE, self::CONTROLLER_NAME),
            'locale' => $request->query->getString('locale') ?: $language?->getLocale() ?? $lang,
            // The theme the translations are saved for. The API reads those of a core theme as the core's own, without a theme
            'translatedTheme' => $isTheme && !in_array($selected, Theme::CORE_THEMES, true) ? $selected : null,
        ]);
    }

    /**
     * Extract theme using locale and theme name.
     *
     * @param Request $request
     *
     * @return BinaryFileResponse
     */
    #[AdminSecurity("is_granted('read', request.get('_legacy_controller'))")]
    public function exportThemeAction(
        Request $request,
        LanguageRepositoryInterface $langRepository,
        #[Autowire(service: 'prestashop.translation.theme.exporter')]
        ThemeExporter $themeExporter
    ): Response {
        $themeName = $request->request->get('theme-name');
        $isoCode = $request->request->get('iso_code');

        $locale = $langRepository->getOneByIsoCode($isoCode)->getLocale();

        $zipFile = $themeExporter->createZipArchive($themeName, $locale, true);

        $response = new BinaryFileResponse($zipFile);
        $response->deleteFileAfterSend(true);

        $themeExporter->cleanArtifacts($themeName);

        return $response->setContentDisposition(ResponseHeaderBag::DISPOSITION_ATTACHMENT);
    }

    /**
     * Show translations settings page.
     *
     * @param Request $request
     *
     * @return Response
     */
    #[AdminSecurity("is_granted('read', request.get('_legacy_controller'))")]
    public function showSettingsAction(
        Request $request,
        #[Autowire(service: 'prestashop.admin.translations_settings.modify_translations.form_handler')]
        FormHandlerInterface $modifyTranslationsFormHandler,
        #[Autowire(service: 'prestashop.admin.translations_settings.add_update_language.form_handler')]
        FormHandlerInterface $addUpdateLanguageFormHandler,
        #[Autowire(service: 'prestashop.admin.translations_settings.export_catalogues.form_handler')]
        FormHandlerInterface $exportTranslationCataloguesFormHandler,
        #[Autowire(service: 'prestashop.admin.translations_settings.copy_language.form_handler')]
        FormHandlerInterface $copyLanguageFormHandler,
        LegacyContext $legacyContext,
        #[Autowire(service: 'prestashop.core.kpi_row.factory.translations_page')]
        HookableKpiRowFactory $kpiRowFactory
    ): Response {
        $legacyController = $request->attributes->get('_legacy_controller');
        $modifyTranslationsForm = $modifyTranslationsFormHandler->getForm();
        $addUpdateLanguageForm = $addUpdateLanguageFormHandler->getForm();
        $exportCataloguesForm = $exportTranslationCataloguesFormHandler->getForm();
        $copyLanguageForm = $copyLanguageFormHandler->getForm();

        return $this->render('@PrestaShop/Admin/Improve/International/Translations/translations_settings.html.twig', [
            'layoutTitle' => $this->trans('Translations', [], 'Admin.Navigation.Menu'),
            'enableSidebar' => true,
            'help_link' => $this->generateSidebarLink($legacyController),
            'kpiRow' => ($this->getConfiguration()->get('PS_DISPLAY_BACKOFFICE_KPIS') ?? true) ? $kpiRowFactory->build() : null,
            'copyLanguageForm' => $copyLanguageForm->createView(),
            'exportCataloguesForm' => $exportCataloguesForm->createView(),
            'addUpdateLanguageForm' => $addUpdateLanguageForm->createView(),
            'modifyTranslationsForm' => $modifyTranslationsForm->createView(),
            'addLanguageUrl' => $legacyContext->getAdminLink('AdminLanguages', true, ['addlang' => '']),
        ]);
    }

    /**
     * Modify translations action.
     *
     * @param Request $request
     *
     * @return RedirectResponse
     */
    #[AdminSecurity("is_granted('read', request.get('_legacy_controller'))")]
    public function modifyTranslationsAction(
        Request $request,
        #[Autowire(service: 'prestashop.adapter.translation_route_finder')]
        TranslationRouteFinder $routeFinder
    ): RedirectResponse {
        if (empty($request->request->all('form')['language'])) {
            $this->addFlash('error', $this->trans('Select a language.', [], 'Admin.International.Notification'));

            return $this->redirectToRoute('admin_international_translations_show_settings');
        }

        try {
            $route = $routeFinder->findRoute($request);
            $routeParameters = $routeFinder->findRouteParameters($request);
        } catch (InvalidModuleException $e) {
            $this->addFlash('error', $this->trans('This module does not exist: %s. Select another one.', [$e->getMessage()], 'Admin.International.Notification'));

            return $this->redirectToRoute('admin_international_translations_show_settings');
        }

        // If route parameters are empty we are redirecting to a legacy route
        return empty($routeParameters) ? $this->redirect($route) : $this->redirectToRoute($route, $routeParameters);
    }

    /**
     * Add language pack for new languages and updates for the existing ones action.
     *
     * @param Request $request
     *
     * @return RedirectResponse
     */
    #[AdminSecurity("is_granted('create', request.get('_legacy_controller'))")]
    public function addUpdateLanguageAction(
        Request $request,
        #[Autowire(service: 'prestashop.admin.translations_settings.add_update_language.form_handler')]
        FormHandlerInterface $formHandler,
        #[Autowire(service: 'prestashop.adapter.language.pack.importer')]
        LanguagePackImporterInterface $languagePackImporter,
        LanguageRepositoryInterface $languageRepository
    ): RedirectResponse {
        $addUpdateLanguageForm = $formHandler->getForm();
        $addUpdateLanguageForm->handleRequest($request);

        if ($addUpdateLanguageForm->isSubmitted()) {
            $data = $addUpdateLanguageForm->getData();
            $isoCode = $data['iso_localization_pack'];

            $isNewLanguage = $languageRepository->getOneByIsoCode($isoCode) === null;
            $errors = $languagePackImporter->import($isoCode);

            if (empty($errors)) {
                $this->addFlash(
                    'success',
                    $isNewLanguage
                        ? $this->trans('The language was added.', [], 'Admin.International.Notification')
                        : $this->trans('The translations are up to date.', [], 'Admin.International.Notification')
                );

                return $this->redirectToRoute('admin_international_translations_show_settings');
            }

            foreach ($errors as $error) {
                $this->addFlash('error', $error);
            }
        }

        return $this->redirectToRoute('admin_international_translations_show_settings');
    }

    /**
     * Extract catalogues using locale.
     *
     * @param Request $request
     *
     * @return BinaryFileResponse|RedirectResponse
     */
    #[AdminSecurity("is_granted('create', request.get('_legacy_controller'))")]
    public function exportCataloguesAction(
        Request $request,
        #[Autowire(service: 'prestashop.admin.translations_settings.export_catalogues.form_handler')]
        FormHandlerInterface $formHandler,
        LanguageRepositoryInterface $langRepository,
        #[Autowire(service: 'prestashop.translation.export.translation_catalogue')]
        TranslationCatalogueExporter $translationCatalogueExporter
    ): BinaryFileResponse|RedirectResponse {
        $exportTranslationCataloguesForm = $formHandler->getForm();
        $exportTranslationCataloguesForm->handleRequest($request);

        if ($exportTranslationCataloguesForm->isSubmitted()) {
            $data = $exportTranslationCataloguesForm->getData();

            // Get the language
            $isoCode = $data['iso_code'];

            $coreTypeSelector = $data['core_selectors'];
            $themesTypeSelector = $data['themes_selectors'];
            $modulesTypeSelector = $data['modules_selectors'];
            $selections = [];

            // Core translation types
            if (
                isset($coreTypeSelector['core_type'])
                && $coreTypeSelector['core_type']
                && isset($coreTypeSelector['selected_value'])
            ) {
                foreach ($coreTypeSelector['selected_value'] as $type) {
                    $selections[] = [
                        'type' => $type,
                        'selected' => null,
                    ];

                    /*
                     * Exporting mails will also export Mails_Body
                     */
                    if (ProviderDefinitionInterface::TYPE_MAILS === $type) {
                        $selections[] = [
                            'type' => ProviderDefinitionInterface::TYPE_MAILS_BODY,
                            'selected' => null,
                        ];
                    }
                }
            }

            // Theme translation type
            if (
                isset($themesTypeSelector['themes_type'])
                && $themesTypeSelector['themes_type']
                && isset($themesTypeSelector['selected_value'])
            ) {
                $selections[] = [
                    'type' => ProviderDefinitionInterface::TYPE_THEMES,
                    'selected' => $themesTypeSelector['selected_value'],
                ];
            }

            // Module translation type
            if (
                isset($modulesTypeSelector['modules_type'])
                && $modulesTypeSelector['modules_type']
                && isset($modulesTypeSelector['selected_value'])
            ) {
                $selections[] = [
                    'type' => ProviderDefinitionInterface::TYPE_MODULES,
                    'selected' => $modulesTypeSelector['selected_value'],
                ];
            }

            if (empty($selections)) {
                $this->addFlash(
                    'error',
                    $this->trans('Select what to export.', [], 'Admin.International.Notification')
                );

                return $this->redirectToRoute('admin_international_translations_show_settings');
            }

            $locale = $langRepository->getOneByIsoCode($isoCode)->getLocale();

            $zipFilename = $translationCatalogueExporter->export($selections, $locale);

            $response = new BinaryFileResponse($zipFilename);
            $response->deleteFileAfterSend(true);

            return $response->setContentDisposition(ResponseHeaderBag::DISPOSITION_ATTACHMENT);
        }

        return $this->redirectToRoute('admin_international_translations_show_settings');
    }

    /**
     * Copy language action.
     *
     * @param Request $request
     *
     * @return RedirectResponse
     */
    #[AdminSecurity("is_granted('create', request.get('_legacy_controller'))")]
    public function copyLanguageAction(
        Request $request,
        #[Autowire(service: 'prestashop.admin.translations_settings.copy_language.form_handler')]
        FormHandlerInterface $formHandler,
        #[Autowire(service: 'prestashop.adapter.language.copier')]
        LanguageCopierInterface $languageCopier
    ): RedirectResponse {
        $form = $formHandler->getForm();
        $form->handleRequest($request);

        if ($form->isSubmitted()) {
            $data = $form->getData();
            $languageCopierConfig = new LanguageCopierConfig(
                $data['from_theme'],
                $data['from_language'],
                $data['to_theme'],
                $data['to_language']
            );

            if ($errors = $languageCopier->copy($languageCopierConfig)) {
                $this->addFlashErrors($errors);
            } else {
                $this->addFlash(
                    'success',
                    $this->trans('The translations were copied.', [], 'Admin.International.Notification')
                );
            }
        }

        return $this->redirectToRoute('admin_international_translations_show_settings');
    }
}
