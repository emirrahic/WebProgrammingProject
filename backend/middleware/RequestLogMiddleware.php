<?php
class RequestLogMiddleware {
    private static $registered = false;
    private static $start;

    public function before($params) {
        self::register();
    }

    public static function register() {
        if (self::$registered) {
            return;
        }
        self::$registered = true;
        self::$start = microtime(true);
        register_shutdown_function(function () {
            RequestLogMiddleware::write();
        });
    }

    public static function write() {
        $milliseconds = round((microtime(true) - self::$start) * 1000);
        $path = strtok(Flight::request()->url, "?");
        writeInfoLog(Flight::request()->method . " " . $path . " " . Flight::response()->status() . " " . currentUserText() . " " . $milliseconds . "ms");
    }
}
