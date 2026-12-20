<?php
require_once __DIR__ . '/../services/LoanService.php';

Flight::route('GET /loans', function () {
    $service = new LoanService();
    Flight::json($service->getForUser(Flight::get('user')));
});

Flight::route('GET /loans/@id', function ($id) {
    $service = new LoanService();
    Flight::json($service->getById($id));
})->addMiddleware(new RoleMiddleware(["admin"]));

Flight::route('POST /loans', function () {
    $service = new LoanService();
    Flight::json($service->createForUser(Flight::get('user'), getJsonBody()), 201);
});

Flight::route('PUT /loans/@id', function ($id) {
    $service = new LoanService();
    Flight::json($service->updateForUser(Flight::get('user'), $id, getJsonBody()));
});

Flight::route('DELETE /loans/@id', function ($id) {
    $service = new LoanService();
    $service->delete($id);
    Flight::json(["message" => "Deleted"]);
})->addMiddleware(new RoleMiddleware(["admin"]));
