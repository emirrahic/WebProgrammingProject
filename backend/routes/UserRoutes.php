<?php
require_once __DIR__ . '/../services/UserService.php';

Flight::route('GET /users', function () {
    $service = new UserService();
    Flight::json($service->getAll());
})->addMiddleware(new RoleMiddleware(["admin"]));

Flight::route('GET /users/@id', function ($id) {
    $service = new UserService();
    Flight::json($service->getById($id));
})->addMiddleware(new RoleMiddleware(["admin"]));

Flight::route('POST /users', function () {
    $service = new UserService();
    Flight::json($service->create(getJsonBody()), 201);
})->addMiddleware(new RoleMiddleware(["admin"]));

Flight::route('PUT /users/@id', function ($id) {
    $service = new UserService();
    Flight::json($service->update($id, getJsonBody()));
})->addMiddleware(new RoleMiddleware(["admin"]));

Flight::route('DELETE /users/@id', function ($id) {
    $service = new UserService();
    $service->delete($id);
    Flight::json(["message" => "Deleted"]);
})->addMiddleware(new RoleMiddleware(["admin"]));
