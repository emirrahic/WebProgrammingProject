# Library Book Management System

University web project (PHP + JS + MySQL). **Current stage: Milestone 4** (authentication, authorization, middleware, logging and the frontend connected to the API).

## Description
A web app for managing a library: books, authors, categories, members and loans (borrowing/returning).

## Technology

The frontend is made with HTML, CSS, vanilla JavaScript and Bootstrap 5, which is loaded from a CDN. It works as a single-page application: the navigation changes the content without reloading the page. The backend is a PHP REST API built with FlightPHP, PDO and MySQL.

## Roles
- admin- full CRUD on all entities
- member- can view books and see their own loans



## Entities
Users, Authors, Categories, Books, Loans. ERD: it is added

## External API

The project uses the Open Library API to look up book information and covers. The backend endpoint is `GET /external/books?q=title`, which returns up to 5 results with title, author, first publish year, ISBN and cover URL. The request has a 5 second timeout. If Open Library is not available, the failure is written to `backend/logs/error.log` and the endpoint returns a friendly message with status 503, so the rest of the application keeps working. Open Library does not need an API key, so the config file only holds its URL and the timeout. The Books page has a search box that uses this endpoint. 
## Run the frontend locally
The SPA loads views with `fetch()`, so it needs a local web server (opening index.html directly will not work).I use the VS Code "Live Server" extension on `index.html`.

## Database schema (Milestone 2)

The database is called `library_db` and has five tables. The whole schema with sample data is in `backend/library_db.sql`.

| Table | Columns |
|---|---|
| users | id (PK), name, email (unique), password_hash, role (admin or member) |
| authors | id (PK), name, country |
| categories | id (PK), name, description |
| books | id (PK), title, isbn, copies, author_id (FK to authors), category_id (FK to categories) |
| loans | id (PK), user_id (FK to users), book_id (FK to books), loan_date, due_date, return_date, status (borrowed or returned) |

An author can write many books and a category can group many books. A user can have many loans and a book can be in many loans, so loans connect users and books.

![ERD](Er%20diagram.png)

## DAO layer (Milestone 2)

`backend/dao/BaseDao.php` has the reusable methods getAll, getById, insert, update and delete, all using PDO prepared statements. Each entity has its own class that extends it: UserDao, AuthorDao, CategoryDao, BookDao and LoanDao. The database credentials are read from `backend/config/config.php`, which is not committed. `backend/config/config.example.php` is the template.

## Test accounts

| Role | Email | Password |
|---|---|---|
| admin | admin@example.com | admin123 |
| member | amar@example.com | member123 |

Use these accounts to log in. New accounts created with Register always get the member role.

## Run the database locally

1. Start Apache and MySQL in XAMPP.
2. Open phpMyAdmin, click Import and import `backend/library_db.sql`. It creates the database `library_db` with the tables and sample data.
3. Copy `backend/config/config.example.php` to `backend/config/config.php` and enter your own MySQL username and password.

## Business logic and REST API (Milestone 3)

Each entity has a service in `backend/services/` that extends `BaseService`. The services hold the validation rules and are the only layer that calls the DAO classes. The routes in `backend/routes/` only call the services and return JSON.

Validation rules include:
- required fields and maximum lengths
- a valid email and a role of admin or member for users, with the password stored as a hash and never returned
- copies of a book must be a whole number of 0 or more, and the author and category must exist
- a loan needs an existing user and book, valid dates, a due date that is not before the loan date, and a book can only be borrowed while a copy is available

Every entity has these endpoints: `GET /authors`, `GET /authors/{id}`, `POST /authors`, `PUT /authors/{id}` and `DELETE /authors/{id}`, and the same for `/categories`, `/users`, `/books` and `/loans`. They return 200 for success, 201 when a record is created, 400 for invalid data, 404 when a record is not found and 500 for server errors. The API returns 401 when the user is not logged in or the token is invalid or expired, and 403 when the role is not allowed.

## Run the API locally

1. Install Composer from getcomposer.org.
2. Open a terminal in the `backend` folder and run `composer install`. This downloads FlightPHP into the `vendor` folder, which is not committed.
3. Make sure `backend/config/config.php` exists (see above) and has all the keys from `config.example.php`, including `jwt_secret` with your own long random text.
4. Open `http://localhost/WebProgrammingProject-main/backend/authors` in the browser. It should show the authors as JSON.

## API documentation

The API is documented in `backend/openapi.json`. The Swagger page is at `http://localhost/WebProgrammingProject-main/backend/swagger/`. If your project folder has a different name, change the `servers` url in `openapi.json`.

## Authentication and roles (Milestone 4)

Users register with `POST /auth/register` and log in with `POST /auth/login`. Passwords are stored as hashes. Login returns a JWT token, which the frontend sends in the `Authorization: Bearer <token>` header. `AuthMiddleware` checks the token on all routes except register and login and returns 401 if it is missing, invalid or expired. `RoleMiddleware` is a reusable role check that returns 403.

| | admin | member |
|---|---|---|
| Books, authors, categories | create, read, update, delete | read only |
| Members (users) | create, read, update, delete | no access |
| Loans | create, read, update, delete | read own loans, borrow a book, return own loans |
| Open Library search | yes | yes |

## Middleware and logging

`RequestLogMiddleware` writes every request to the info log. `ErrorMiddleware` catches unhandled exceptions, writes them to the error log and returns a JSON message without stack traces or SQL.

- `backend/logs/info.log`: every request (time, method, route, status, user and role), successful logins and registrations, and external API calls.
- `backend/logs/error.log`: unhandled exceptions, database errors, failed logins, rejected requests (401 and 403) and external API failures.

Both files are created automatically and are not committed.

## Frontend

The frontend loads all data from the API with AJAX and has no static data. The token is sent with every request. On 401 the user is sent to the login page, and on 403 a message is shown. Admins see the Members page and the Add, Edit, Delete and Return buttons, and members only see what they are allowed to read. The dashboard is personalized, and the Books page has a search box for the external API.

Open the application at `http://localhost/WebProgrammingProject-main/`.
