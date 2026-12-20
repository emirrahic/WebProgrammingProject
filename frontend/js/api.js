const API_URL = "backend";
let nextMessage = null;

function getToken() {
  return localStorage.getItem("token");
}

function getUser() {
  const text = localStorage.getItem("user");
  return text ? JSON.parse(text) : null;
}

function isLoggedIn() {
  return getToken() !== null && getUser() !== null;
}

function isAdmin() {
  const user = getUser();
  return user !== null && user.role === "admin";
}

function saveSession(token, user) {
  localStorage.setItem("token", token);
  localStorage.setItem("user", JSON.stringify(user));
}

function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  updateNavbar();
}

function escapeHtml(text) {
  if (text === null || text === undefined) return "";
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function showMessage(text, type) {
  document.getElementById("message").innerHTML =
    "<div class='alert alert-" + type + "'>" + escapeHtml(text) + "</div>";
}

function redirectToLogin(text) {
  logout();
  nextMessage = { text: text, type: "warning" };
  if (location.hash === "#login") {
    loadPage();
  } else {
    location.hash = "#login";
  }
}

function api(method, path, data, onSuccess, onError) {
  const headers = { "Content-Type": "application/json" };
  const token = getToken();
  if (token) headers["Authorization"] = "Bearer " + token;

  const options = { method: method, headers: headers };
  if (data) options.body = JSON.stringify(data);

  fetch(API_URL + path, options)
    .then(function (response) {
      return response.json().then(function (body) {
        if (response.status === 401 && path !== "/auth/login") {
          redirectToLogin("Your session has ended, please log in again");
        } else if (response.ok) {
          onSuccess(body);
        } else if (onError) {
          onError(body.error);
        } else {
          showMessage(body.error, "danger");
        }
      });
    })
    .catch(function () {
      showMessage("Something went wrong. Please try again.", "danger");
    });
}
