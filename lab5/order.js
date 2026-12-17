// 5.1
function showStep(text) {
  console.log(text)
  const li = document.createElement("li")
  li.textContent = text
  document.getElementById("order").append(li)
}

showStep("order.js")
document.addEventListener("DOMContentLoaded", () => showStep("DOMContentLoaded"))
window.addEventListener("load", () => showStep("load"))
