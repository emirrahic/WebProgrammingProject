const allPages = ["login", "register", "dashboard", "books", "authors", "categories", "members", "loans"];
const publicPages = ["login", "register", "dashboard"];

function showOnly(selector, visible) {
  const items = document.querySelectorAll(selector);
  for (let i = 0; i < items.length; i++) {
    items[i].classList.toggle("d-none", !visible);
  }
}

function updateNavbar() {
  showOnly(".logged-in-only", isLoggedIn());
  showOnly(".logged-out-only", !isLoggedIn());
  showOnly(".admin-only", isAdmin());
  const user = getUser();
  document.getElementById("userName").innerText = user ? user.name + " (" + user.role + ")" : "";
}

function loadPage() {
  let page = location.hash.replace("#", "");
  if (!allPages.includes(page)) page = "dashboard";

  document.getElementById("message").innerHTML = "";
  if (nextMessage) {
    showMessage(nextMessage.text, nextMessage.type);
    nextMessage = null;
  }

  if (!publicPages.includes(page) && !isLoggedIn()) {
    redirectToLogin("Please log in first");
    return;
  }
  if (page === "members" && !isAdmin()) {
    nextMessage = { text: "Only admins can open this page", type: "danger" };
    location.hash = "#dashboard";
    return;
  }

  const links = document.querySelectorAll(".nav-link");
  for (let i = 0; i < links.length; i++) {
    links[i].classList.toggle("active", links[i].getAttribute("href") === "#" + page);
  }

  fetch("frontend/views/" + page + ".html")
    .then(function (res) { return res.text(); })
    .then(function (html) {
      document.getElementById("content").innerHTML = html;
      updateNavbar();
      setupPage(page);
    });
}

window.addEventListener("hashchange", loadPage);
window.addEventListener("load", loadPage);
