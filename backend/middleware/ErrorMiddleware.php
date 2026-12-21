<?php
class ErrorMiddleware {
    public static function handle(Throwable $e) {
        $code = $e->getCode();
        $request = Flight::request()->method . " " . strtok(Flight::request()->url, "?");

        if (in_array($code, [401, 403], true)) {
            writeErrorLog($request . " " . $code . " " . currentUserText() . " REJECTED " . $e->getMessage());
            sendError($e->getMessage(), $code);
        } elseif (in_array($code, [400, 404, 503], true)) {
            sendError($e->getMessage(), $code);
        } elseif ($e instanceof PDOException && $code === "23000") {
            writeErrorLog($request . " 400 " . currentUserText() . " DATABASE " . $e->getMessage());
            sendError("This record conflicts with other data, for example a duplicate email or a record that is still in use", 400);
        } elseif ($e instanceof PDOException) {
            writeErrorLog($request . " 500 " . currentUserText() . " DATABASE " . $e->getMessage() . " (" . basename($e->getFile()) . ":" . $e->getLine() . ")");
            sendError("Server error", 500);
        } else {
            writeErrorLog($request . " 500 " . currentUserText() . " " . get_class($e) . ": " . $e->getMessage() . " (" . basename($e->getFile()) . ":" . $e->getLine() . ")");
            sendError("Server error", 500);
        }
    }
}
