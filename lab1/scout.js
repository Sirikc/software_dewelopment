// 1.6. A

function getBookRows() {
  return Array.from(document.querySelectorAll("tr.book"))
}

function getRowByBookId(id) {
  return getBookRows().find(row => row.dataset.id === String(id)) || null
}

function getAvailableTitles() {
  return getBookRows()
    .filter(row => row.dataset.available === "true")
    .map(row => row.querySelector(".title").textContent.trim())
}

function findByAuthor(text) {
  return getBookRows()
    .filter(row => row.querySelector(".author").textContent.toLowerCase().includes(text.toLowerCase()))
    .map(row => row.querySelector(".title").textContent.trim())
}

function getRowFromButton(btn) {
  return btn.closest("tr.book")
}

function readBooks() {
  return getBookRows().map(row => ({
    id: row.dataset.id,
    title: row.querySelector(".title").textContent.trim(),
    author: row.querySelector(".author").textContent.trim(),
    year: Number(row.cells[2].textContent.trim()),
    genre: row.dataset.genre,
    available: row.dataset.available === "true"
  }))
}

// 1.6. B

function getMyBookIds() {
  return Array.from(document.querySelectorAll("#my-list [data-book-id]"))
    .map(item => Number(item.dataset.bookId))
}
