const form = document.querySelector("#todo-form");
const input = document.querySelector("#todo-input");
const list = document.querySelector("#todo-list");
const empty = document.querySelector("#empty");
const counter = document.querySelector("#counter");

async function fetchTodos() {
    const response = await fetch("/api/todos");
    const todos = await response.json();
    renderTodos(todos);
}

function renderTodos(todos) {
    list.innerHTML = "";

    const completedCount = todos.filter((todo) => todo.completed).length;
    counter.textContent = `${completedCount} / ${todos.length}`;
    empty.hidden = todos.length > 0;

    for (const todo of todos) {
        const item = document.createElement("li");
        item.className = todo.completed ? "todo completed" : "todo";

        const toggle = document.createElement("button");
        toggle.className = "toggle";
        toggle.type = "button";
        toggle.title = todo.completed ? "標記為未完成" : "標記為完成";
        toggle.textContent = todo.completed ? "✓" : "";
        toggle.addEventListener("click", () => toggleTodo(todo.id));

        const title = document.createElement("span");
        title.className = "title";
        title.textContent = todo.title;

        const remove = document.createElement("button");
        remove.className = "remove";
        remove.type = "button";
        remove.title = "刪除";
        remove.textContent = "刪除";
        remove.addEventListener("click", () => deleteTodo(todo.id));

        item.append(toggle, title, remove);
        list.append(item);
    }
}

async function addTodo(title) {
    const response = await fetch("/api/todos", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({title})
    });

    if (!response.ok) {
        throw new Error("新增失敗");
    }

    await fetchTodos();
}

async function toggleTodo(id) {
    await fetch(`/api/todos/${id}/toggle`, {
        method: "PATCH"
    });
    await fetchTodos();
}

async function deleteTodo(id) {
    await fetch(`/api/todos/${id}`, {
        method: "DELETE"
    });
    await fetchTodos();
}

form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const title = input.value.trim();
    if (!title) {
        return;
    }

    await addTodo(title);
    input.value = "";
    input.focus();
});

fetchTodos();
