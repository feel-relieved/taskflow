const openButton = document.querySelector("#open-task");
const cancelButton = document.querySelector("#cancel-task");
const dialog = document.querySelector("#task-dialog");
const form = document.querySelector("#task-form");
const titleInput = document.querySelector("#task-title");
const titleError = document.querySelector("#title-error");
const todoList = document.querySelector("#todo-list");

function clearError() {
  titleInput.removeAttribute("aria-invalid");
  titleError.textContent = "";
}

openButton.hidden = false;
openButton.addEventListener("click", () => dialog.showModal());
cancelButton.addEventListener("click", () => dialog.close());
titleInput.addEventListener("input", clearError);

// The browser also closes the dialog when the user presses Escape.
dialog.addEventListener("close", () => {
  form.reset();
  clearError();
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const title = titleInput.value.trim();

  if (!title) {
    titleError.textContent = "Wpisz nazwę zadania.";
    titleInput.setAttribute("aria-invalid", "true");
    titleInput.focus();
    return;
  }

  const task = document.createElement("li");
  task.lang = "pl";
  task.textContent = title;
  todoList.prepend(task);
  dialog.close();
});
