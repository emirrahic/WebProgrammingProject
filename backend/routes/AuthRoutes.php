<?php
require_once __DIR__ . '/../services/AuthService.php';

Flight::route('POST /auth/register', function () {
    $service = new AuthService();
    Flight::json($service->register(getJsonBody()), 201);
});

Flight::route('POST /auth/login', function () {
    $service = new AuthService();
    Flight::json($service->login(getJsonBody()));
});
