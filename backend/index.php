<?php
require __DIR__ . '/vendor/autoload.php';
require __DIR__ . '/helpers.php';
require __DIR__ . '/middleware/RequestLogMiddleware.php';
require __DIR__ . '/middleware/AuthMiddleware.php';
require __DIR__ . '/middleware/RoleMiddleware.php';
require __DIR__ . '/middleware/ErrorMiddleware.php';

Flight::map('error', function (Throwable $e) {
    ErrorMiddleware::handle($e);
});

Flight::map('notFound', function () {
    RequestLogMiddleware::register();
    sendError("Route not found", 404);
});

Flight::group('', function () {
    require __DIR__ . '/routes/AuthRoutes.php';

    Flight::group('', function () {
        require __DIR__ . '/routes/AuthorRoutes.php';
        require __DIR__ . '/routes/CategoryRoutes.php';
        require __DIR__ . '/routes/UserRoutes.php';
        require __DIR__ . '/routes/BookRoutes.php';
        require __DIR__ . '/routes/LoanRoutes.php';
        require __DIR__ . '/routes/ExternalRoutes.php';
    }, [new AuthMiddleware()]);
}, [new RequestLogMiddleware()]);

Flight::start();
