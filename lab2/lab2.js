// 2.1
{
  document.querySelector("h1").textContent = "Библиотека колледжа"

  document.querySelector("footer").textContent = new Date().getFullYear()

  const auth = document.getElementById("auth")

  auth.textContent = "Здравствуйте, Анна!"
  auth.insertAdjacentHTML("beforeend", '<a href="#">Выйти</a>')

  auth.textContent = "Здравствуйте, <b>Анна</b>!"
  auth.insertAdjacentHTML("beforeend", '<a href="#">Выйти</a>')

  auth.innerHTML = "Здравствуйте, <b>Анна</b>!"
  auth.insertAdjacentHTML("beforeend", '<a href="#">Выйти</a>')
}

// 2.2
{
  const headers = document.querySelectorAll("th[data-sort]")
  console.log(Array.from(headers, th => th.dataset.sort))

  document.querySelectorAll(".take").forEach(button => {
    button.setAttribute(
      "title",
      button.disabled ? "Книга выдана" : "Взять книгу"
    )
  })

  const row = document.querySelector('.book[data-id="6"]')

  if (row) {
    row.dataset.available = "true"

    const button = row.querySelector(".take")
    button.disabled = false
    button.textContent = "Взять"
  }
}

// 2.3
{
  document.querySelectorAll("tr.book").forEach(row => {
    const rating = Number(row.querySelector(".rating").textContent)

    if (rating >= 4.5) {
      row.classList.add("highlight")
    }
  })

  const login = document.getElementById("login")
  login.classList.remove("hidden")
  login.classList.add("hidden")

  const firstRow = document.querySelector("tr.book")
  console.log(firstRow.classList.contains("highlight"))
  console.log(firstRow.className)

  document.querySelectorAll('.book[data-available="false"]').forEach(row => {
    row.style.opacity = "0.5"
  })

  document.querySelectorAll(".book").forEach(row => {
    row.style.removeProperty("opacity")
  })
}

// 2.4
{
  const list = document.getElementById("my-list")

  const hyperion = document.createElement("li")
  hyperion.textContent = "Гиперион"
  list.append(hyperion)

  const war = document.createElement("li")
  war.textContent = "Война и мир"
  list.prepend(war)

  const heart = document.createElement("li")
  heart.textContent = "Собачье сердце"
  list.firstElementChild.after(heart)

  list.lastElementChild.remove()

  const solaris = document.createElement("li")
  solaris.textContent = "Солярис"
  list.children[1].replaceWith(solaris)

  const tbody = document.querySelector("#books tbody")
  const copy = tbody.firstElementChild.cloneNode(true)

  copy.dataset.id = "7"
  copy.querySelector(".title").textContent = "Копия"
  tbody.append(copy)
}

// 2.5
{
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
    action.append(button)

    row.append(title, author, year, genre, rating, action)

    return row
  }

  function renderCatalog(list) {
    const tbody = document.querySelector("#books tbody")
    tbody.replaceChildren(...list.map(createRow))
  }

  renderCatalog(books)
  renderCatalog(books.filter(b => b.available))
  renderCatalog(books.filter(b => b.genre === "Роман"))
  renderCatalog([...books].sort((a, b) => b.year - a.year))
  renderCatalog([])
  renderCatalog([...books, {
    id: 100,
    title: "<i>Тест</i>",
    author: "Тест",
    year: 2026,
    genre: "Роман",
    rating: 5,
    available: true
  }])
}

// 2.6
{
  function renderMyBooks(userId) {
    const list = document.getElementById("my-list")
    list.replaceChildren()

    const userLoans = loans.filter(loan =>
      loan.userId === userId && !loan.returnedAt
    )

    userLoans.forEach(loan => {
      const book = books.find(book => book.id === loan.bookId)

      if (book) {
        const item = document.createElement("li")
        item.textContent = book.title + " — взята " + loan.takenAt
        list.append(item)
      }
    })
  }

  renderMyBooks(1)
  renderMyBooks(2)
  renderMyBooks(99)
}
