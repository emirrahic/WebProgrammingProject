<?php
require_once __DIR__ . '/../services/JwtService.php';

class AuthMiddleware {
    public function before($params) {
        $header = getAuthHeader();
        if (strpos($header, "Bearer ") !== 0) {
            throw new Exception("You must log in first", 401);
        }

        $jwtService = new JwtService();
        $user = $jwtService->verify(substr($header, 7));
        if (!$user) {
            throw new Exception("Your session is invalid or has expired, please log in again", 401);
        }

        Flight::set('user', $user);
    }
}
