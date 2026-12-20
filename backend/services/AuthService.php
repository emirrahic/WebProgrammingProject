<?php
require_once __DIR__ . '/UserService.php';
require_once __DIR__ . '/JwtService.php';
require_once __DIR__ . '/../dao/UserDao.php';

class AuthService {
    private $userDao;
    private $userService;

    public function __construct() {
        $this->userDao = new UserDao();
        $this->userService = new UserService();
    }

    public function register($data) {
        $data["role"] = "member";
        if (isset($data["email"]) && is_string($data["email"]) && $this->userDao->getByEmail($data["email"])) {
            throw new Exception("This email is already registered", 400);
        }
        $user = $this->userService->create($data);
        writeInfoLog("REGISTER user=" . $user["id"] . " email=" . $user["email"]);
        return $user;
    }

    public function login($data) {
        $email = $data["email"] ?? "";
        $password = $data["password"] ?? "";
        if (!is_string($email) || !is_string($password) || $email === "" || $password === "") {
            throw new Exception("Email and password are required", 400);
        }

        $user = $this->userDao->getByEmail($email);
        if (!$user || !password_verify($password, $user["password_hash"])) {
            writeErrorLog("FAILED LOGIN email=" . $email);
            throw new Exception("Invalid email or password", 401);
        }

        $jwtService = new JwtService();
        writeInfoLog("LOGIN user=" . $user["id"] . " role=" . $user["role"]);
        return [
            "token" => $jwtService->create($user),
            "user" => [
                "id" => $user["id"],
                "name" => $user["name"],
                "email" => $user["email"],
                "role" => $user["role"]
            ]
        ];
    }
}
