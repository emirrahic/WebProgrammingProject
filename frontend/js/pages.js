const pageConfig = {
  authors: { path: "/authors", columns: ["id", "name", "country"], lookups: [] },
  categories: { path: "/categories", columns: ["id", "name", "description"], lookups: [] },
  members: { path: "/users", columns: ["id", "name", "email", "role"], lookups: [] },
  books: { path: "/books", columns: ["id", "title", "author_name", "category_name", "isbn", "copies"], lookups: ["authors", "categories"] },
  loans: { path: "/loans", columns: ["id", "book_title", "user_name", "loan_date", "due_date", "return_date", "status"], lookups: ["books"] }
};

const selectLists = {
  author_id: ["authors", "name"],
  category_id: ["categories", "name"],
  user_id: ["users", "name"],
  book_id: ["books", "title"]
};

let currentPage = "";
let currentItems = [];
let lookups = {};
let editId = null;
let searchResults = [];

function setupPage(page) {
  currentPage = page;
  if (page === "login") {
    document.getElementById("loginForm").onsubmit = login;
  } else if (page === "register") {
    document.getElementById("registerForm").onsubmit = register;
  } else if (page === "dashboard") {
    loadDashboard();
  } else {
    document.getElementById("itemForm").onsubmit = saveForm;
    if (page === "loans" && !isAdmin()) document.getElementById("addButton").innerText = "Borrow a book";
    loadTable();
  }
}

function login(event) {
  event.preventDefault();
  const form = event.target;
  const data = {
    email: form.elements["email"].value,
    password: form.elements["password"].value
  };
  api("POST", "/auth/login", data, function (result) {
    saveSession(result.token, result.user);
    location.hash = "#dashboard";
  });
}

function register(event) {
  event.preventDefault();
  const form = event.target;
  const data = {
    name: form.elements["name"].value,
    email: form.elements["email"].value,
    password: form.elements["password"].value
  };
  api("POST", "/auth/register", data, function () {
    nextMessage = { text: "Your account was created. You can log in now.", type: "success" };
    location.hash = "#login";
  });
}

function loadLookups(names, callback) {
  lookups = {};
  loadNext(names, 0, callback);
}

function loadNext(names, index, callback) {
  if (index >= names.length) {
    callback();
    return;
  }
  api("GET", "/" + names[index], null, function (items) {
    lookups[names[index]] = items;
    loadNext(names, index + 1, callback);
  });
}

function nameOf(list, id, field) {
  if (!list) return "";
  for (let i = 0; i < list.length; i++) {
    if (list[i].id == id) return list[i][field];
  }
  return "";
}

function loadDashboard() {
  if (!isLoggedIn()) return;
  document.getElementById("welcome").innerText = "Welcome, " + getUser().name;

  const names = ["books", "authors", "categories", "loans"];
  if (isAdmin()) names.push("users");

  loadLookups(names, function () {
    if (!document.getElementById("countBooks")) return;
    document.getElementById("countBooks").innerText = lookups.books.length;
    document.getElementById("countAuthors").innerText = lookups.authors.length;
    document.getElementById("countCategories").innerText = lookups.categories.length;
    document.getElementById("countLoans").innerText = lookups.loans.length;
    document.getElementById("loansLabel").innerText = isAdmin() ? "Loans" : "My loans";
    if (isAdmin()) document.getElementById("countMembers").innerText = lookups.users.length;

    let html = "";
    const loans = lookups.loans;
    for (let i = loans.length - 1; i >= 0 && i >= loans.length - 5; i--) {
      html += "<tr><td>" + escapeHtml(nameOf(lookups.books, loans[i].book_id, "title")) + "</td>" +
        "<td>" + escapeHtml(loans[i].due_date) + "</td>" +
        "<td>" + escapeHtml(loans[i].status) + "</td></tr>";
    }
    if (html === "") html = "<tr><td colspan='3'>No loans yet</td></tr>";
    document.getElementById("recentLoans").innerHTML = html;
  });
}

function loadTable() {
  const config = pageConfig[currentPage];
  const names = config.lookups.slice();
  if (currentPage === "loans" && isAdmin()) names.push("users");

  loadLookups(names, function () {
    api("GET", config.path, null, function (items) {
      currentItems = items;
      showTable();
    });
  });
}

function cellValue(item, column) {
  if (column === "author_name") return nameOf(lookups.authors, item.author_id, "name");
  if (column === "category_name") return nameOf(lookups.categories, item.category_id, "name");
  if (column === "book_title") return nameOf(lookups.books, item.book_id, "title");
  if (column === "user_name") return isAdmin() ? nameOf(lookups.users, item.user_id, "name") : getUser().name;
  return item[column];
}

function showTable() {
  if (!document.getElementById("tableBody")) return;
  const columns = pageConfig[currentPage].columns;
  let html = "";
  for (let i = 0; i < currentItems.length; i++) {
    html += "<tr>";
    for (let j = 0; j < columns.length; j++) {
      html += "<td>" + escapeHtml(cellValue(currentItems[i], columns[j])) + "</td>";
    }
    if (isAdmin() || currentPage === "loans") html += "<td>" + actionButtons(currentItems[i]) + "</td>";
    html += "</tr>";
  }
  if (html === "") html = "<tr><td colspan='8'>No records yet</td></tr>";
  document.getElementById("tableBody").innerHTML = html;
}

function actionButtons(item) {
  let html = "";
  if (currentPage === "loans" && item.status === "borrowed") {
    html += "<button class='btn btn-sm btn-dark me-1' onclick='returnLoan(" + item.id + ")'>Return</button>";
  }
  if (isAdmin()) {
    html += "<button class='btn btn-sm btn-outline-dark me-1' onclick='openForm(" + item.id + ")'>Edit</button>";
    html += "<button class='btn btn-sm btn-dark' onclick='deleteItem(" + item.id + ")'>Delete</button>";
  }
  return html;
}

function findItem(id) {
  for (let i = 0; i < currentItems.length; i++) {
    if (currentItems[i].id == id) return currentItems[i];
  }
  return null;
}

function fillSelects(form) {
  for (const name in selectLists) {
    if (!form.elements[name]) continue;
    const list = lookups[selectLists[name][0]] || [];
    let html = "";
    for (let i = 0; i < list.length; i++) {
      html += "<option value='" + list[i].id + "'>" + escapeHtml(list[i][selectLists[name][1]]) + "</option>";
    }
    form.elements[name].innerHTML = html;
  }
}

function openForm(id) {
  const form = document.getElementById("itemForm");
  form.reset();
  document.getElementById("formError").innerText = "";
  fillSelects(form);
  editId = id;

  if (id) {
    const item = findItem(id);
    for (const key in item) {
      if (form.elements[key] && item[key] !== null) form.elements[key].value = item[key];
    }
  } else if (form.elements["loan_date"]) {
    form.elements["loan_date"].value = new Date().toISOString().slice(0, 10);
  }

  document.getElementById("modalTitle").innerText = id ? "Edit" : "Add";
  new bootstrap.Modal(document.getElementById("formModal")).show();
}

function readForm() {
  const form = document.getElementById("itemForm");
  const data = {};
  for (let i = 0; i < form.elements.length; i++) {
    const field = form.elements[i];
    if (!field.name) continue;
    if (field.name === "password" && field.value === "") continue;
    data[field.name] = field.value;
  }
  return data;
}

function saveForm(event) {
  event.preventDefault();
  const path = pageConfig[currentPage].path;
  const done = function () {
    bootstrap.Modal.getInstance(document.getElementById("formModal")).hide();
    showMessage("Saved", "success");
    loadTable();
  };
  const failed = function (message) {
    document.getElementById("formError").innerText = message;
  };

  if (editId) {
    api("PUT", path + "/" + editId, readForm(), done, failed);
  } else {
    api("POST", path, readForm(), done, failed);
  }
}

function deleteItem(id) {
  if (!confirm("Delete this record?")) return;
  api("DELETE", pageConfig[currentPage].path + "/" + id, null, function () {
    showMessage("Deleted", "success");
    loadTable();
  });
}

function returnLoan(id) {
  const loan = findItem(id);
  const data = {
    user_id: loan.user_id,
    book_id: loan.book_id,
    loan_date: loan.loan_date,
    due_date: loan.due_date,
    status: "returned"
  };
  api("PUT", "/loans/" + id, data, function () {
    showMessage("Book returned", "success");
    loadTable();
  });
}

function searchBooks() {
  const query = document.getElementById("searchInput").value.trim();
  const box = document.getElementById("searchResults");
  if (query === "") {
    box.innerText = "Enter a title or an author to search";
    return;
  }
  box.innerText = "Searching...";

  api("GET", "/external/books?q=" + encodeURIComponent(query), null, function (books) {
    searchResults = books;
    let html = "";
    for (let i = 0; i < books.length; i++) {
      html += "<div class='d-flex align-items-center border bg-white p-2 mb-2'>";
      if (books[i].cover_url) html += "<img class='search-cover' src='" + escapeHtml(books[i].cover_url) + "' alt='Cover'>";
      html += "<div><strong>" + escapeHtml(books[i].title) + "</strong><br>" +
        escapeHtml(books[i].author) + " " + escapeHtml(books[i].first_publish_year) +
        "<br>ISBN: " + escapeHtml(books[i].isbn) + "</div>";
      if (isAdmin()) html += "<button class='btn btn-sm btn-dark ms-auto' onclick='useResult(" + i + ")'>Use</button>";
      html += "</div>";
    }
    box.innerHTML = html === "" ? "No books found" : html;
  }, function (message) {
    box.innerText = message;
  });
}

function useResult(index) {
  openForm(null);
  const form = document.getElementById("itemForm");
  form.elements["title"].value = searchResults[index].title;
  form.elements["isbn"].value = searchResults[index].isbn;
}
