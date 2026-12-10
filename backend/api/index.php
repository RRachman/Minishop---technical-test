<?php

declare(strict_types=1);

use Illuminate\Foundation\Application;
use Illuminate\Http\Request;

define('LARAVEL_START', microtime(true));

// Ensure writable directories exist inside Vercel's /tmp filesystem
$tmpStorage = '/tmp/storage';
$tmpDirs = [
    $tmpStorage,
    "{$tmpStorage}/app",
    "{$tmpStorage}/bootstrap",
    "{$tmpStorage}/framework/cache/data",
    "{$tmpStorage}/framework/sessions",
    "{$tmpStorage}/framework/views",
    "{$tmpStorage}/logs",
];

foreach ($tmpDirs as $dir) {
    if (! is_dir($dir)) {
        mkdir($dir, 0755, true);
    }
}

$cacheVars = [
    'APP_SERVICES_CACHE' => "{$tmpStorage}/bootstrap/services.php",
    'APP_PACKAGES_CACHE' => "{$tmpStorage}/bootstrap/packages.php",
    'APP_CONFIG_CACHE' => "{$tmpStorage}/bootstrap/config.php",
    'APP_ROUTES_CACHE' => "{$tmpStorage}/bootstrap/routes-v7.php",
    'APP_EVENTS_CACHE' => "{$tmpStorage}/bootstrap/events.php",
];

foreach ($cacheVars as $key => $path) {
    $_ENV[$key] = $path;
    $_SERVER[$key] = $path;
    putenv("{$key}={$path}");
}

$sqlitePath = getenv('DB_DATABASE') ?: '/tmp/database.sqlite';
if (! file_exists($sqlitePath)) {
    touch($sqlitePath);
}

require __DIR__.'/../vendor/autoload.php';

/** @var Application $app */
$app = require_once __DIR__.'/../bootstrap/app.php';
$app->useStoragePath($tmpStorage);

// Prevent Symfony from treating /api/index.php's directory (/api) as the app base URL
$_SERVER['SCRIPT_NAME'] = '/index.php';
$_SERVER['PHP_SELF'] = '/index.php';

$app->handleRequest(Request::capture());
