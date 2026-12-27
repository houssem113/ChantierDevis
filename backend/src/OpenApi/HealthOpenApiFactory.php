<?php

declare(strict_types=1);

namespace App\OpenApi;

use ApiPlatform\OpenApi\Factory\OpenApiFactoryInterface;
use ApiPlatform\OpenApi\Model\MediaType;
use ApiPlatform\OpenApi\Model\Operation;
use ApiPlatform\OpenApi\Model\PathItem;
use ApiPlatform\OpenApi\Model\Response;
use ApiPlatform\OpenApi\OpenApi;
use Symfony\Component\DependencyInjection\Attribute\AsDecorator;
use Symfony\Component\DependencyInjection\Attribute\AutowireDecorated;

/**
 * Documente GET /api/health : API Platform ne décrit que ses propres ressources, pas les contrôleurs.
 */
#[AsDecorator('api_platform.openapi.factory')]
final readonly class HealthOpenApiFactory implements OpenApiFactoryInterface
{
    public function __construct(
        #[AutowireDecorated]
        private OpenApiFactoryInterface $decorated,
    ) {
    }

    public function __invoke(array $context = []): OpenApi
    {
        $openApi = ($this->decorated)($context);

        $openApi->getPaths()->addPath('/api/health', new PathItem(get: new Operation(
            operationId: 'getHealth',
            tags: ['Santé'],
            responses: [
                '200' => new Response(
                    description: "L'application répond.",
                    content: new \ArrayObject([
                        'application/json' => new MediaType(
                            schema: new \ArrayObject([
                                'type' => 'object',
                                'required' => ['status'],
                                'properties' => ['status' => ['type' => 'string', 'enum' => ['ok']]],
                            ]),
                            example: ['status' => 'ok'],
                        ),
                    ]),
                ),
                '405' => new Response(description: 'Méthode non autorisée : seul GET est accepté.'),
            ],
            summary: "Indique que l'application répond.",
            description: 'Endpoint public, sans paramètre. Ne vérifie pas la base de données.',
            parameters: [],
        )));

        return $openApi;
    }
}
