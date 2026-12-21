# AGENTS.md

## Project
Library Book Management System: a web application for managing a library's books, authors, categories, members and loans (borrowing and returning), for librarians and library members.
Roles: admin, member. Entities: users, authors, categories, books, loans.
External API: Open Library (book info and covers).
Current milestone: 4 (authentication, authorization, middleware, logging and connected frontend).

## Technology stack
- Frontend: HTML, CSS, vanilla JavaScript, Bootstrap 5 (CDN), single-page application (SPA). No jQuery, no frameworks.
- Backend: PHP with FlightPHP (REST API), PDO, MySQL, JWT authentication, OpenAPI/Swagger
- Local server: XAMPP

## Folder structure
- index.html: the SPA entry point, in the project root
- frontend/: css/, js/ (api.js for AJAX and the session, pages.js for page logic, app.js for the router and navbar), views/ (one HTML file per view), static/ (images)
- backend/: index.php (FlightPHP entry point), helpers.php, composer.json, .htaccess, openapi.json (API documentation), swagger/ (Swagger UI page), routes/ (one file per entity), services/ (BaseService and one service per entity, plus AuthService, JwtService and OpenLibraryService), dao/ (BaseDao and one DAO class per entity), middleware/ (AuthMiddleware, RoleMiddleware, RequestLogMiddleware, ErrorMiddleware), config/ (config.example.php is committed, config.php is not), logs/, library_db.sql (database export with sample data)
- docs/: AI_LOG.md and other documentation
- .github/agents/: custom agents. .agents/skills/: skills

## Frontend rules
- Each view is in its own file in frontend/views/. index.html loads them without page reloads.
- Use Bootstrap 5 classes; avoid inline styles. Theme: black and white, mobile friendly.
- Keep the JavaScript beginner-level: plain functions and loops, no advanced concepts.
- Do not write code comments.
- All data comes from the REST API with AJAX (fetch). Only frontend/js/api.js calls fetch; page code and views use its api() function. There is no static data.
- The JWT token and the user are stored in localStorage and the token is sent in the Authorization header with every request. On 401 the user is sent to the login page, on 403 a message is shown.
- Buttons and pages for admins have the class admin-only, and the navbar and views use logged-in-only and logged-out-only. Always escape API data with escapeHtml before putting it into HTML.
- Frontend code never contains PHP or SQL.

## Backend rules
- Requests go: route -> service -> DAO -> database.
- Only services call DAO classes. Routes never call DAO classes directly.
- All SQL uses PDO prepared statements.
- Routes return JSON with correct HTTP status codes.
- Routes only call services and return JSON. They contain no SQL and no validation.
- Every service extends BaseService, holds the validation rules and is the only layer that creates DAO objects. Services throw an Exception with code 400 (invalid data) or 404 (not found), and the FlightPHP error handler in index.php turns it into a JSON response.
- The external API (Open Library) is called only from OpenLibraryService, with a timeout. Failures are written to backend/logs/error.log and the user gets a friendly message.
- Every route is documented in backend/openapi.json. Update it whenever a route changes. The only libraries allowed besides FlightPHP are Swagger UI (loaded from a CDN) and Bootstrap.
- Every DAO class extends BaseDao and lists the columns that may be written. Table and column names come only from DAO code, never from user input.
- Database credentials are read from backend/config/config.php. Keep config.example.php in sync with it, with no real values.
- Middleware (authentication, role check, request logging, error handling) is reusable and registered in FlightPHP.
- AuthMiddleware returns 401 and RoleMiddleware returns 403 by throwing an Exception. RequestLogMiddleware and the other middleware are registered in index.php with Flight::group, and ErrorMiddleware is registered with Flight::map('error'). Routes only add RoleMiddleware to the routes that need a role.
- Roles: an admin can do everything. A member can read books, authors, categories and their own loans, borrow a book for themselves and return their own loans, and cannot open the users routes or change other records.
- JWT tokens are created and checked by JwtService (HS256, written by hand, no extra library). The secret is jwt_secret in config.php. Passwords are hashed with password_hash and the hash is never returned.
- Logging uses writeInfoLog and writeErrorLog from helpers.php. backend/logs/info.log gets every request (time, method, route, status, user and role), successful logins and registrations and external API calls. backend/logs/error.log gets unhandled exceptions, database errors, failed logins, rejected requests (401 and 403) and external API failures.

## Conventions
- PHP classes: PascalCase (UserService, UserDao). Files are named after the class.
- JavaScript and PHP variables: camelCase. Database tables and columns: snake_case, tables in plural.
- API routes: plural nouns (/books, /loans).

## Rules for AI assistants
- Only work on the current milestone and do not add extra features.
- Do not add new libraries or frameworks without asking me first.
- Do not change the database schema without asking me first.
- Never put passwords, keys or secrets in code; they belong in backend/config/config.php, which is not committed. Keep config.example.php updated instead.
- Do not edit files in backend/logs/.
- Make small changes and explain what you changed and why.
