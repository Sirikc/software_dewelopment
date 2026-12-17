const library = new Library({ books, users, loans })

const state = { query: "", genre: "", sortKey: "", sortDir: 1 }
const search = document.getElementById("search-form")

function refresh() {
  renderCatalog(library.find(state))
  renderMyBooks()
}

search.addEventListener("submit", event => event.preventDefault())

search.elements.q.addEventListener("input", () => {
  state.query = search.elements.q.value
  refresh()
})

search.elements.genre.addEventListener("change", () => {
  state.genre = search.elements.genre.value
  refresh()
})

function sortBooks(key) {
  if (state.sortKey === key) state.sortDir *= -1
  else state.sortDir = 1
  state.sortKey = key
  refresh()
}

function createRow(book) {
  const row = document.createElement("tr")
  row.className = "book"
  row.dataset.id = book.id
  row.dataset.genre = book.genre
  row.dataset.available = book.available
  if (!book.available) row.classList.add("unavailable")

  for (const key of ["title", "author", "year", "genre"]) {
    const cell = row.insertCell()
    cell.className = key
    cell.textContent = book[key]
  }

  const rating = row.insertCell()
  rating.className = "rating star"
  rating.dataset.value = book.rating
  const n = Math.round(book.rating)
  rating.textContent = "★".repeat(n) + "☆".repeat(5 - n)
  rating.title = book.rating
  if (book.rating >= 4.7) rating.classList.add("top")

  const button = document.createElement("button")
  button.type = "button"
  button.className = "take"
  button.disabled = !book.available
  button.textContent = book.available ? "Взять" : "Выдана"
  row.insertCell().append(button)
  return row
}

function renderCatalog(list) {
  const body = document.querySelector("#books tbody")
  body.replaceChildren()
  for (const book of list) body.append(createRow(book))
  document.getElementById("empty").hidden = list.length > 0
}

// 4.1
function task4_1(stop = false) {
  const catalog = document.getElementById("catalog")
  const table = document.getElementById("books")
  const body = table.tBodies[0]
  const button = body.querySelector('tr[data-id="2"] .take')
  if (!library.currentUser && button) {
    button.disabled = false
    button.textContent = "Взять"
  }

  document.body.addEventListener("click", () => console.log("BODY"))
  if (stop) {
    body.addEventListener("click", event => {
      console.log("TBODY")
      event.stopPropagation()
    })
    return
  }

  table.addEventListener("click", () => console.log("books"))
  body.addEventListener("click", () => console.log("TBODY"))
  catalog.addEventListener("click", () => console.log("catalog"))
  catalog.addEventListener("click", () => console.log("catalog capture"), true)
}

// 4.2
document.querySelector("#books thead").addEventListener("click", event => {
  const header = event.target.closest("th[data-sort]")
  if (!header) return
  sortBooks(header.dataset.sort)
})

document.querySelector("#books tbody").addEventListener("click", event => {
  const button = event.target.closest(".take")
  if (!button) return
  const id = Number(button.closest("tr").dataset.id)
  act(() => library.takeBook(id), "Книга выдана")
})

// 4.3
const auth = document.getElementById("auth")
const login = document.getElementById("login")
const loginForm = document.getElementById("login-form")
const loginError = document.getElementById("login-error")

function renderAuth() {
  const user = library.currentUser
  auth.textContent = user ? "Здравствуйте, " + user.name + "! " : "Гость. "
  const button = document.createElement("button")
  button.type = "button"
  button.id = user ? "logout-btn" : "login-btn"
  button.textContent = user ? "Выйти" : "Войти"
  auth.append(button)
}

function showMessage(text, error = false) {
  const message = document.getElementById("message")
  message.textContent = text
  message.classList.toggle("error", error)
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
  login.classList.toggle("hidden", !open)
  loginError.textContent = ""
  const button = document.getElementById("login-btn")
  if (button) button.textContent = open ? "Закрыть" : "Войти"
  if (open) loginForm.elements.login.focus()
  else loginForm.reset()
}

auth.addEventListener("click", event => {
  if (event.target.id === "login-btn") {
    showLogin(login.classList.contains("hidden"))
  }
  if (event.target.id === "logout-btn") {
    act(() => library.logout(), "Вы вышли из библиотеки")
    renderAuth()
  }
})

document.addEventListener("keydown", event => {
  if (event.key === "Escape") showLogin(false)
})

loginForm.addEventListener("submit", event => {
  event.preventDefault()
  const fields = loginForm.elements
  try {
    library.login(fields.login.value.trim(), fields.password.value)
    showLogin(false)
    renderAuth()
    showMessage("")
    refresh()
  } catch (error) {
    loginError.textContent = error.message
  }
})

// 4.4
const addForm = document.getElementById("add-form")
const addError = document.getElementById("add-error")

addForm.addEventListener("reset", () => {
  addError.textContent = ""
})

addForm.addEventListener("submit", event => {
  event.preventDefault()
  const data = Object.fromEntries(new FormData(addForm))
  try {
    library.addBook(data)
    addForm.reset()
    search.reset()
    state.query = ""
    state.genre = ""
    refresh()
    showMessage("Книга добавлена")
  } catch (error) {
    addError.textContent = error.message
  }
})

// 4.5
const myList = document.getElementById("my-list")
const historyList = document.getElementById("history")

function renderMyBooks() {
  myList.replaceChildren()
  historyList.replaceChildren()
  const user = library.currentUser
  const hint = document.getElementById("my-hint")
  document.getElementById("past").hidden = !user
  if (!user) {
    hint.textContent = "Войдите, чтобы увидеть свои книги"
    return
  }

  const active = library.getActiveLoans(user.id)
  hint.textContent = active.length ? "" : "На руках нет книг"
  for (const loan of active) {
    const book = library.books.find(book => book.id === loan.bookId)
    const li = document.createElement("li")
    li.dataset.bookId = book.id
    li.textContent = book.title + " — взята " + loan.takenAt + " "
    const button = document.createElement("button")
    button.textContent = "Вернуть"
    button.dataset.id = loan.id
    li.append(button)
    myList.append(li)
  }

  for (const loan of library.getHistory(user.id)) {
    const book = library.books.find(book => book.id === loan.bookId)
    const li = document.createElement("li")
    li.textContent = book.title + " — "
    const select = document.createElement("select")
    select.dataset.id = loan.id
    select.setAttribute("aria-label", "Оценка книги " + book.title)
    select.add(new Option("Оценить", ""))
    select.options[0].disabled = true
    for (let i = 1; i <= 5; i++) {
      select.add(new Option("★".repeat(i) + "☆".repeat(5 - i), i))
    }
    select.value = loan.rating || ""
    li.append(select)
    historyList.append(li)
  }
}

myList.addEventListener("click", event => {
  const button = event.target.closest("button")
  if (!button) return
  act(() => library.returnBook(Number(button.dataset.id)), "Книга возвращена")
})

historyList.addEventListener("change", event => {
  const select = event.target
  if (!select.matches("select")) return
  act(() => library.rateLoan(Number(select.dataset.id), Number(select.value)), "Оценка сохранена")
})

renderAuth()
refresh()
