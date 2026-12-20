<?php
class JwtService {
    private $secret;
    private $hours;

    public function __construct() {
        $config = require __DIR__ . '/../config/config.php';
        if (empty($config['jwt_secret'])) {
            throw new Exception("jwt_secret is missing in config.php");
        }
        $this->secret = $config['jwt_secret'];
        $this->hours = $config['jwt_hours'] ?? 24;
    }

    public function create($user) {
        $header = $this->encode(json_encode(["alg" => "HS256", "typ" => "JWT"]));
        $payload = $this->encode(json_encode([
            "id" => $user["id"],
            "name" => $user["name"],
            "role" => $user["role"],
            "iat" => time(),
            "exp" => time() + $this->hours * 3600
        ]));
        $signature = $this->encode(hash_hmac("sha256", $header . "." . $payload, $this->secret, true));
        return $header . "." . $payload . "." . $signature;
    }

    public function verify($token) {
        $parts = explode(".", $token);
        if (count($parts) !== 3) {
            return null;
        }
        $expected = $this->encode(hash_hmac("sha256", $parts[0] . "." . $parts[1], $this->secret, true));
        if (!hash_equals($expected, $parts[2])) {
            return null;
        }
        $payload = json_decode($this->decode($parts[1]), true);
        if (!is_array($payload) || !isset($payload["exp"]) || $payload["exp"] < time()) {
            return null;
        }
        return $payload;
    }

    private function encode($data) {
        return rtrim(strtr(base64_encode($data), "+/", "-_"), "=");
    }

    private function decode($data) {
        return base64_decode(strtr($data, "-_", "+/"));
    }
}
