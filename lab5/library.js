class Library {
  constructor({ books = [], users = [], loans = [] } = {}) {
    this.books = books
    this.users = users
    this.loans = loans
    this.currentUser = null
    this.checkLoans()
  }

  checkLoans() {
    for (const loan of this.loans) {
      if (loan.returnedAt !== null) continue
      const book = this.books.find(book => book.id === loan.bookId)
      if (book) book.available = false
    }
  }

  find({ query = "", genre = "", sortKey = "", sortDir = 1 } = {}) {
    const text = query.trim().toLowerCase()
    const result = this.books.filter(book => {
      const title = book.title.toLowerCase()
      const author = book.author.toLowerCase()
      if (genre && book.genre !== genre) return false
      return title.includes(text) || author.includes(text)
    })

    if (sortKey) {
      result.sort((a, b) => {
        if (typeof a[sortKey] === "number") {
          return (a[sortKey] - b[sortKey]) * sortDir
        }
        return a[sortKey].localeCompare(b[sortKey], "ru") * sortDir
      })
    }
    return result
  }

  takeBook(bookId) {
    if (!this.currentUser) throw new Error("Войдите, чтобы взять книгу")
    const book = this.books.find(book => book.id === bookId)
    if (!book) throw new Error("Книга не найдена")
    if (!book.available) throw new Error("Книга уже выдана")

    const loan = {
      id: Math.max(0, ...this.loans.map(item => item.id)) + 1,
      userId: this.currentUser.id,
      bookId: book.id,
      takenAt: new Date().toISOString().slice(0, 10),
      returnedAt: null,
      rating: null
    }
    this.loans.push(loan)
    book.available = false
    this.save()
    return loan
  }

  getActiveLoans(userId) {
    return this.loans.filter(loan => loan.userId === userId && loan.returnedAt === null)
  }

  login(login, password) {
    const user = this.users.find(user => user.login === login && user.password === password)
    if (!user) throw new Error("Неверный логин или пароль")
    this.currentUser = user
    this.save()
    return user
  }

  logout() {
    this.currentUser = null
    this.save()
  }

  addBook(data) {
    const title = (data.title || "").trim()
    const author = (data.author || "").trim()
    const year = Number(data.year)
    const genres = ["Роман", "Фантастика", "Повесть"]

    if (title.length < 2) throw new Error("Введите хотя бы два символа в названии")
    if (!author) throw new Error("Укажите автора")
    if (!Number.isInteger(year) || year < 1450 || year > 2026) {
      throw new Error("Укажите целый год от 1450 до 2026")
    }
    if (!genres.includes(data.genre)) throw new Error("Выберите жанр из списка")

    const book = {
      id: Math.max(0, ...this.books.map(item => item.id)) + 1,
      title,
      author,
      year,
      genre: data.genre,
      condition: data.condition,
      available: data.available === true || data.available === "on",
      rating: 0
    }
    this.books.push(book)
    this.save()
    return book
  }

  getHistory(userId) {
    return this.loans.filter(loan => loan.userId === userId && loan.returnedAt !== null)
  }

  returnBook(loanId) {
    if (!this.currentUser) throw new Error("Сначала войдите")
    const loan = this.getActiveLoans(this.currentUser.id).find(item => item.id === loanId)
    if (!loan) throw new Error("Активная выдача не найдена")

    const book = this.books.find(book => book.id === loan.bookId)
    loan.returnedAt = new Date().toISOString().slice(0, 10)
    book.available = true
    this.save()
  }

  rateLoan(loanId, rating) {
    if (!this.currentUser) throw new Error("Сначала войдите")
    const loan = this.getHistory(this.currentUser.id).find(item => item.id === loanId)
    if (!loan) throw new Error("Выдача не найдена в истории")
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      throw new Error("Выберите оценку от 1 до 5")
    }

    loan.rating = rating
    const book = this.books.find(book => book.id === loan.bookId)
    const rated = this.loans.filter(item => item.bookId === book.id && item.rating !== null)
    let sum = 0
    for (const item of rated) sum += item.rating
    book.rating = Math.round(sum / rated.length * 10) / 10
    this.save()
  }

  // 5.3
  async load() {
    const saved = localStorage.getItem("library")
    let data
    if (saved) {
      data = JSON.parse(saved)
    } else {
      const res = await fetch("seed.json")
      if (!res.ok) throw new Error("HTTP " + res.status)
      data = await res.json()
    }
    this.books = data.books
    this.users = data.users
    this.loans = data.loans
    this.currentUser = this.users.find(user => user.id === data.currentUserId) || null
    this.checkLoans()
  }

  // 5.4
  save() {
    const data = {
      books: this.books,
      users: this.users,
      loans: this.loans,
      currentUserId: this.currentUser ? this.currentUser.id : null
    }
    localStorage.setItem("library", JSON.stringify(data))
  }
}
