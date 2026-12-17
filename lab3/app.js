// 3.1 (консоль)
function task3_1() {
  const body = document.querySelector("#books tbody")
  body.prepend(body.lastElementChild)

  const rows = Array.from(body.rows)
  rows.sort((a, b) => a.cells[0].textContent.localeCompare(b.cells[0].textContent, "ru"))
  for (const row of rows) body.append(row)

  const template = document.createElement("template")
  template.innerHTML = '<li><span class="title"></span> <span class="due"></span></li>'
  const list = document.getElementById("my-list")

  function addItem(id, title, date) {
    const item = template.content.cloneNode(true)
    item.querySelector("li").dataset.bookId = id
    item.querySelector(".title").textContent = title
    item.querySelector(".due").textContent = "вернуть до " + date
    list.append(item)
  }

  addItem(1, "Война и мир", "12.12")
  addItem(5, "Собачье сердце", "15.12")
}

// 3.2 (консоль)
function task3_2() {
  const auth = document.getElementById("auth")
  auth.innerHTML = '<button id="login-btn" type="button">Войти</button>'
  document.getElementById("login-form").addEventListener("submit", event => event.preventDefault())

  const button = document.getElementById("login-btn")
  const login = document.getElementById("login")

  button.addEventListener("click", () => {
    const hidden = login.classList.toggle("hidden")
    button.textContent = hidden ? "Войти" : "Закрыть"
  })

  document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      login.classList.add("hidden")
      button.textContent = "Войти"
    }
  })

  const title = document.querySelector("h1")

  function first() {
    console.log("Первый обработчик")
  }

  function second() {
    console.log("Второй обработчик")
  }

  title.addEventListener("click", first)
  title.addEventListener("click", second)
  title.removeEventListener("click", second)

  document.addEventListener("click", event => {
    console.log(event.type, event.target.tagName, event.clientX, event.clientY)
  })
}

// 3.4
library.currentUser = users[0]

const state = {
  query: "",
  genre: "",
  sortKey: "",
  sortDir: 1
}

function createRow(book) {
  const row = document.createElement("tr")
  row.classList.add("book")
  row.dataset.id = book.id
  row.dataset.genre = book.genre
  row.dataset.available = book.available

  const title = document.createElement("td")
  title.classList.add("title")
  title.textContent = book.title

  const author = document.createElement("td")
  author.classList.add("author")
  author.textContent = book.author

  const year = document.createElement("td")
  year.classList.add("year")
  year.textContent = book.year

  const genre = document.createElement("td")
  genre.classList.add("genre")
  genre.textContent = book.genre

  const rating = document.createElement("td")
  rating.classList.add("rating")
  rating.textContent = book.rating

  const action = document.createElement("td")
  const button = document.createElement("button")
  button.classList.add("take")
  button.type = "button"
  button.disabled = !book.available
  button.textContent = book.available ? "Взять" : "Выдана"
  button.addEventListener("click", () => take(book.id))
  action.append(button)

  row.append(title, author, year, genre, rating, action)

  return row
}

function renderCatalog(list) {
  const tbody = document.querySelector("#books tbody")
  tbody.replaceChildren(...list.map(createRow))
}

function refresh() {
  renderCatalog(library.find(state))
}

// 3.5
function take(bookId) {
  try {
    library.takeBook(bookId)
    refresh()
    renderMyBooks()
  } catch (e) {
    alert(e.message)
  }
}

function renderMyBooks() {
  const list = document.getElementById("my-list")
  list.replaceChildren()

  const activeLoans = library.getActiveLoans(library.currentUser.id)

  activeLoans.forEach(loan => {
    const book = library.books.find(book => book.id === loan.bookId)

    if (book) {
      const item = document.createElement("li")
      item.textContent = book.title + " — взята " + loan.takenAt
      list.append(item)
    }
  })
}

const searchForm = document.getElementById("search-form")
const searchInput = searchForm.elements.q
const genreSelect = searchForm.elements.genre

searchForm.addEventListener("submit", event => {
  event.preventDefault()
})

searchInput.addEventListener("input", () => {
  state.query = searchInput.value
  refresh()
})

genreSelect.addEventListener("change", () => {
  state.genre = genreSelect.value
  refresh()
})

document.querySelectorAll("th[data-sort]").forEach(th => {
  th.addEventListener("click", () => {
    const key = th.dataset.sort

    if (state.sortKey === key) {
      state.sortDir *= -1
    } else {
      state.sortKey = key
      state.sortDir = 1
    }

    refresh()
  })
})

refresh()
renderMyBooks()
