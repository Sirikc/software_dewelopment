// 3.3
class Library {
  constructor({ books, users, loans }) {
    this.books = books
    this.users = users
    this.loans = loans
    this.currentUser = null
  }

  find({ query = "", genre = "", sortKey, sortDir = 1 } = {}) {
    const search = query.toLowerCase()

    let result = this.books.filter(book => {
      const matchesQuery =
        book.title.toLowerCase().includes(search) ||
        book.author.toLowerCase().includes(search)

      const matchesGenre = !genre || book.genre === genre

      return matchesQuery && matchesGenre
    })

    if (sortKey) {
      result = [...result].sort((a, b) => {
        if (typeof a[sortKey] === "string") {
          return a[sortKey].localeCompare(b[sortKey], "ru") * sortDir
        }

        return (a[sortKey] - b[sortKey]) * sortDir
      })
    }

    return result
  }

  takeBook(bookId) {
    if (!this.currentUser) {
      throw new Error("Войдите, чтобы взять книгу")
    }

    const book = this.books.find(book => book.id === bookId)

    if (!book) {
      throw new Error("Книга не найдена")
    }

    if (!book.available) {
      throw new Error("Книга уже выдана")
    }

    const id = Math.max(0, ...this.loans.map(loan => loan.id)) + 1

    this.loans.push({
      id,
      userId: this.currentUser.id,
      bookId,
      takenAt: new Date().toISOString().slice(0, 10),
      returnedAt: null,
      rating: null
    })

    book.available = false
  }

  getActiveLoans(userId) {
    return this.loans.filter(loan =>
      loan.userId === userId && !loan.returnedAt
    )
  }
}

const library = new Library({ books, users, loans })

console.log(library.find().length)
console.log(library.find({ query: "БУЛ" }).map(b => b.title))
console.log(library.find({ genre: "Повесть" }).length)
console.log(library.find({ query: "гипер", genre: "Роман" }).length)
console.log(library.find({ sortKey: "title" }).map(b => b.title))
console.log(library.find({ sortKey: "year", sortDir: -1 })[0].title)
console.log(library.books[0].title)
