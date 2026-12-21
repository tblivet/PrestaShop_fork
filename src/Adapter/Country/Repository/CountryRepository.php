<?php
/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
declare(strict_types=1);

namespace PrestaShop\PrestaShop\Adapter\Country\Repository;

use Country;
use Doctrine\DBAL\Connection;
use PrestaShop\PrestaShop\Adapter\Country\Validate\CountryValidator;
use PrestaShop\PrestaShop\Core\Domain\Country\Exception\CannotAddCountryException;
use PrestaShop\PrestaShop\Core\Domain\Country\Exception\CannotDeleteCountryException;
use PrestaShop\PrestaShop\Core\Domain\Country\Exception\CannotEditCountryException;
use PrestaShop\PrestaShop\Core\Domain\Country\Exception\CountryConstraintException;
use PrestaShop\PrestaShop\Core\Domain\Country\Exception\CountryNotFoundException;
use PrestaShop\PrestaShop\Core\Domain\Country\Exception\DuplicateCountryIsoCodeException;
use PrestaShop\PrestaShop\Core\Domain\Country\ValueObject\CountryId;
use PrestaShop\PrestaShop\Core\Exception\CoreException;
use PrestaShop\PrestaShop\Core\Repository\AbstractObjectModelRepository;
use Symfony\Component\DependencyInjection\Attribute\Autowire;

/**
 * Provides methods to access data storage of Country
 */
final class CountryRepository extends AbstractObjectModelRepository implements CountryRepositoryInterface
{
    public function __construct(
        private readonly CountryValidator $countryValidator,
        private readonly Connection $connection,
        #[Autowire('%database_prefix%')]
        private readonly string $dbPrefix,
    ) {
    }

    /**
     * The shops the country is in that a shop tree does not list (their group is disabled or deleted, or the shop is
     * deleted): a save from the tree must leave them as they are
     *
     * @return int[]
     */
    public function getShopIdsOutsideActiveGroups(CountryId $countryId): array
    {
        $shopIds = $this->connection->createQueryBuilder()
            ->select('cs.id_shop')
            ->from($this->dbPrefix . 'country_shop', 'cs')
            ->innerJoin('cs', $this->dbPrefix . 'shop', 's', 's.id_shop = cs.id_shop')
            ->innerJoin('s', $this->dbPrefix . 'shop_group', 'sg', 'sg.id_shop_group = s.id_shop_group')
            ->where('cs.id_country = :countryId')
            ->andWhere('sg.active = 0 OR sg.deleted = 1 OR s.deleted = 1')
            ->orderBy('cs.id_shop', 'ASC')
            ->setParameter('countryId', $countryId->getValue())
            ->executeQuery()
            ->fetchFirstColumn();

        return array_map('intval', $shopIds);
    }

    /**
     * @param CountryId $countryId
     *
     * @throws CountryNotFoundException
     */
    public function assertCountryExists(CountryId $countryId): void
    {
        $this->assertObjectModelExists(
            $countryId->getValue(),
            'country',
            CountryNotFoundException::class
        );
    }

    /**
     * @param CountryId $countryId
     *
     * @return Country
     *
     * @throws CountryNotFoundException
     */
    public function get(CountryId $countryId): Country
    {
        /** @var Country $country */
        $country = $this->getObjectModel(
            $countryId->getValue(),
            Country::class,
            CountryNotFoundException::class
        );

        return $country;
    }

    /**
     * @param Country $country
     *
     * @return Country
     *
     * @throws CountryConstraintException
     * @throws DuplicateCountryIsoCodeException
     * @throws CoreException
     */
    public function add(Country $country): Country
    {
        $this->countryValidator->validate($country);

        $this->addObjectModel($country, CannotAddCountryException::class);

        return $country;
    }

    /**
     * @param Country $country
     *
     * @return Country
     *
     * @throws CannotEditCountryException
     * @throws DuplicateCountryIsoCodeException
     * @throws CoreException
     */
    public function update(Country $country): Country
    {
        $this->countryValidator->validate($country);

        $this->updateObjectModel($country, CannotEditCountryException::class);

        return $country;
    }

    public function delete(CountryId $countryId): void
    {
        $this->deleteObjectModel($this->get($countryId), CannotDeleteCountryException::class);
    }
}
