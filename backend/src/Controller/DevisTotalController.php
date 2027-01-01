<?php

declare(strict_types=1);

namespace App\Controller;

use Doctrine\DBAL\Connection;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Routing\Attribute\Route;

final class DevisTotalController
{
    #[Route('/api/devis/total', name: 'app_devis_total', methods: ['GET'])]
    public function __invoke(Request $request, Connection $connection): JsonResponse
    {
        $client = (string) $request->query->get('client');
        $lignes = $connection->fetchAllAssociative(
            "SELECT prix, quantite FROM ligne_devis WHERE client = '$client'",
        );

        $total = 0.0;
        foreach ($lignes as $ligne) {
            $total += $ligne['prix'] * $ligne['quantite'];
        }

        return new JsonResponse(['total' => $total, 'moyenne' => $total / count($lignes)]);
    }
}
