<?php

declare(strict_types=1);

use Illuminate\Contracts\Console\Kernel as ConsoleKernel;
use Illuminate\Foundation\Application;
use Illuminate\Http\Request;

define('LARAVEL_START', microtime(true));

// Ensure writable directories exist inside Vercel's /tmp filesystem
$tmpStorage = '/tmp/storage';
$tmpDirs = [
    $tmpStorage,
    "{$tmpStorage}/app",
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

$sqlitePath = getenv('DB_DATABASE') ?: '/tmp/database.sqlite';
$needsInit = ! file_exists($sqlitePath) || filesize($sqlitePath) === 0;
if (! file_exists($sqlitePath)) {
    touch($sqlitePath);
}

require __DIR__.'/../vendor/autoload.php';

/** @var Application $app */
$app = require_once __DIR__.'/../bootstrap/app.php';
$app->useStoragePath($tmpStorage);

if ($needsInit) {
    /** @var ConsoleKernel $console */
    $console = $app->make(ConsoleKernel::class);
    $console->call('migrate', ['--force' => true]);
    $console->call('db:seed', ['--force' => true]);
}

$app->handleRequest(Request::capture());
