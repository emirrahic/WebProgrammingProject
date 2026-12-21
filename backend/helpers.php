<?php
date_default_timezone_set('Europe/Sarajevo');

function getJsonBody() {
    $data = json_decode(Flight::request()->getBody(), true);
    return is_array($data) ? $data : [];
}

function sendError($message, $code) {
    Flight::response()
        ->status($code)
        ->header('Content-Type', 'application/json')
        ->write(json_encode(["error" => $message]))
        ->send();
}

function writeLog($file, $level, $message) {
    $line = "[" . date("Y-m-d H:i:s") . "] " . $level . " " . $message . "\n";
    @file_put_contents(__DIR__ . "/logs/" . $file, $line, FILE_APPEND);
}

function writeInfoLog($message) {
    writeLog("info.log", "INFO", $message);
}

function writeErrorLog($message) {
    writeLog("error.log", "ERROR", $message);
}

function currentUserText() {
    $user = Flight::get('user');
    if ($user) {
        return "user=" . $user["id"] . " role=" . $user["role"];
    }
    return "user=guest";
}

function getAuthHeader() {
    if (!empty($_SERVER['HTTP_AUTHORIZATION'])) {
        return $_SERVER['HTTP_AUTHORIZATION'];
    }
    if (!empty($_SERVER['REDIRECT_HTTP_AUTHORIZATION'])) {
        return $_SERVER['REDIRECT_HTTP_AUTHORIZATION'];
    }
    if (function_exists('getallheaders')) {
        foreach (getallheaders() as $name => $value) {
            if (strtolower($name) === 'authorization') {
                return $value;
            }
        }
    }
    return "";
}
