const library = new Library()
const state = { query: "", genre: "", sortKey: "", sortDir: 1 }

// 6.1
function first() {
  console.log("Первый обработчик")
}

function second() {
  console.log("Второй обработчик")
}

$("h1").on("click", first)
$("h1").on("click", second)
$("h1").off("click", second)

$(document).on("click", function (event) {
  console.log(event.type, event.target.tagName, event.clientX, event.clientY)
})

function task6_1(stop = false) {
  $("body").on("click", () => console.log("BODY"))
  $("#books tbody").on("click", function (event) {
    console.log("TBODY")
    if (stop) event.stopPropagation()
  })

  if (stop) return
  $("#books").on("click", () => console.log("books"))
  $("#catalog").on("click", () => console.log("catalog"))
  $("#catalog")[0].addEventListener("click", () => console.log("catalog capture"), true)
}

$(function () {
  console.log("DOM готов")
})

$(window).on("load", () => console.log("load"))
$("#search-form").on("submit", function (event) {
  event.preventDefault()
})

$("#search-form [name=q]").on("input", function () {
  state.query = $(this).val()
  refresh()
})

$("#search-form [name=genre]").on("change", function () {
  state.genre = $(this).val()
  refresh()
})

$("#books thead").on("click", "th[data-sort]", function () {
  const key = $(this).data("sort")
  if (state.sortKey === key) state.sortDir *= -1
  else state.sortDir = 1
  state.sortKey = key
  refresh()
})

$("#books tbody").on("click", ".take", function () {
  const id = $(this).closest("tr").data("id")
  act(() => library.takeBook(id), "Книга выдана")
})

$("#auth").on("click", "#login-btn", function () {
  showLogin($("#login").hasClass("hidden"))
})

$("#auth").on("click", "#logout-btn", function () {
  act(() => library.logout(), "Вы вышли из библиотеки")
  renderAuth()
})

$(document).on("keydown", function (event) {
  if (event.key === "Escape") showLogin(false)
})

$("#login-form").on("submit", function (event) {
  event.preventDefault()
  const login = $(this).find("[name=login]").val().trim()
  const password = $(this).find("[name=password]").val()
  try {
    library.login(login, password)
    showLogin(false)
    renderAuth()
    showMessage("")
    refresh()
  } catch (error) {
    $("#login-error").text(error.message)
  }
})

$("#add-form").on("reset", function () {
  $("#add-error").text("")
})

$("#add-form").on("submit", function (event) {
  event.preventDefault()
  const form = $(this)
  const data = {
    title: form.find("[name=title]").val(),
    author: form.find("[name=author]").val(),
    year: form.find("[name=year]").val(),
    genre: form.find("[name=genre]").val(),
    condition: form.find("[name=condition]:checked").val(),
    available: form.find("[name=available]").prop("checked")
  }
  try {
    library.addBook(data)
    form.trigger("reset")
    $("#search-form").trigger("reset")
    state.query = ""
    state.genre = ""
    refresh()
    showMessage("Книга добавлена")
  } catch (error) {
    $("#add-error").text(error.message)
  }
})

$("#my-list").on("click", "button", function () {
  const id = $(this).data("id")
  act(() => library.returnBook(id), "Книга возвращена")
})

$("#history").on("change", "select", function () {
  const id = $(this).data("id")
  const rating = Number($(this).val())
  act(() => library.rateLoan(id, rating), "Оценка сохранена")
})

$(window).on("resize", function () {
  console.log(window.innerWidth)
})

const title = $(document).prop("title")
$(document).on("visibilitychange", function () {
  $(document).prop("title", $(document).prop("hidden") ? "Вернись" : title)
})

// 6.2
function showMessage(text, error = false) {
  $("#message").text(text).toggleClass("error", error)
}

function act(action, message) {
  try {
    action()
    refresh()
    showMessage(message)
  } catch (error) {
    showMessage(error.message, true)
  }
}

function showLogin(open) {
  $("#login").toggleClass("hidden", !open)
  $("#login-error").text("")
  $("#login-btn").text(open ? "Закрыть" : "Войти")
  if (open) $("#login-form [name=login]").trigger("focus")
  else $("#login-form").trigger("reset")
}

function renderAuth() {
  const user = library.currentUser
  const auth = $("#auth")
  if (user) {
    auth.text("Здравствуйте, " + user.name + "! ")
    auth.append($("<button>", { id: "logout-btn", text: "Выйти" }))
  } else {
    auth.text("Гость. ")
    auth.append($("<button>", { id: "login-btn", text: "Войти" }))
  }
}

function stars(rating) {
  const n = Math.round(rating)
  return "★".repeat(n) + "☆".repeat(5 - n)
}

function createRow(book) {
  const row = $("<tr>").addClass("book")
  row.attr("data-id", book.id)
  row.attr("data-genre", book.genre)
  row.attr("data-available", book.available)
  row.toggleClass("unavailable", !book.available)

  for (const key of ["title", "author", "year", "genre"]) {
    row.append($("<td>").addClass(key).text(book[key]))
  }

  const rating = $("<td>").addClass("rating star")
  rating.attr("data-value", book.rating).attr("title", book.rating)
  rating.toggleClass("top", book.rating >= 4.7)
  rating.text(stars(book.rating))
  row.append(rating)

  const button = $("<button>", { type: "button", class: "take" })
  button.prop("disabled", !book.available)
  button.text(book.available ? "Взять" : "Выдана")
  row.append($("<td>").append(button))
  return row
}

function renderCatalog(list) {
  const body = $("#books tbody").empty()
  for (const book of list) body.append(createRow(book))
  $("#empty").prop("hidden", list.length > 0)
}

function renderMyBooks() {
  const list = $("#my-list").empty()
  const history = $("#history").empty()
  const user = library.currentUser
  $("#past").prop("hidden", !user)
  if (!user) {
    $("#my-hint").text("Войдите, чтобы увидеть свои книги")
    return
  }

  const active = library.getActiveLoans(user.id)
  $("#my-hint").text(active.length ? "" : "На руках нет книг")
  for (const loan of active) {
    const book = library.books.find(book => book.id === loan.bookId)
    const li = $("<li>").attr("data-book-id", book.id)
    li.text(book.title + " — взята " + loan.takenAt + " ")
    const button = $("<button>").text("Вернуть").attr("data-id", loan.id)
    list.append(li.append(button))
  }

  for (const loan of library.getHistory(user.id)) {
    const book = library.books.find(book => book.id === loan.bookId)
    const li = $("<li>").text(book.title + " — ")
    const select = $("<select>").attr("data-id", loan.id)
    select.attr("aria-label", "Оценка книги " + book.title)
    select.append($("<option>").val("").text("Оценить").prop("disabled", true))
    for (let i = 1; i <= 5; i++) {
      select.append($("<option>").val(i).text(stars(i)))
    }
    select.val(loan.rating || "")
    history.append(li.append(select))
  }
}

function refresh() {
  renderCatalog(library.find(state))
  renderMyBooks()
}

async function init() {
  try {
    await library.load()
    renderAuth()
    refresh()
  } catch (error) {
    showMessage("Не удалось загрузить данные: " + error.message, true)
  }
}

init()
