<?php

declare(strict_types=1);

namespace App\Tests\Controller;

use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

final class HealthControllerTest extends WebTestCase
{
    public function testHealthReturnsOk(): void
    {
        $client = static::createClient();
        $client->request('GET', '/api/health');

        self::assertResponseStatusCodeSame(200);
        self::assertResponseHeaderSame('Content-Type', 'application/json');
        self::assertJsonStringEqualsJsonString(
            '{"status":"ok"}',
            (string) $client->getResponse()->getContent(),
        );
    }

    public function testHealthRejectsOtherMethods(): void
    {
        $client = static::createClient();
        $client->request('POST', '/api/health');

        self::assertResponseStatusCodeSame(405);
    }

    public function testHealthIsDocumented(): void
    {
        $client = static::createClient();
        $client->request('GET', '/api/docs', server: ['HTTP_ACCEPT' => 'application/vnd.openapi+json']);

        self::assertResponseStatusCodeSame(200);

        $documentation = json_decode((string) $client->getResponse()->getContent(), true, flags: \JSON_THROW_ON_ERROR);
        $operation = $documentation['paths']['/api/health']['get'] ?? null;

        self::assertIsArray($operation);
        self::assertNotEmpty($operation['description']);
        self::assertSame(['status' => 'ok'], $operation['responses']['200']['content']['application/json']['example']);
        self::assertArrayHasKey('405', $operation['responses']);
    }
}
