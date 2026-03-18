const API = "http://localhost:3000/users";

const list = document.getElementById("list");
const message = document.getElementById("message");

function renderUsersRecursive(users, index = 0) {
  if (index >= users.length) return;

  const user = users[index];

  const div = document.createElement("div");
  div.className = "card";

  div.innerHTML = `
    <img src="${user.image || "https://via.placeholder.com/60"}" />
    <div>
      <strong>${user.name || "Без имени"}</strong><br>
      Email: ${user.email}<br>
      Phone: ${user.phone}<br>
      Company: ${user.company}
    </div>
    <button class="delete-btn" data-id="${user.id}">Удалить</button>
  `;

  list.appendChild(div);

  renderUsersRecursive(users, index + 1);
}

async function loadUsers() {
  list.innerHTML = "";
  try {
    const res = await fetch(API);
    const data = await res.json();

    renderUsersRecursive(data);

    showMessage("Данные загружены", "success");
  } catch {
    showMessage("Ошибка загрузки", "error");
  }
}

list.addEventListener("click", function (e) {
  if (e.target.classList.contains("delete-btn")) {
    const id = e.target.getAttribute("data-id");

    fetch(`${API}/${id}`, {
      method: "DELETE",
    })
      .then(() => {
        showMessage("Удалено", "success");
        loadUsers();
      })
      .catch(() => showMessage("Ошибка удаления", "error"));
  }
});

document.getElementById("search").addEventListener("input", async (e) => {
  const value = e.target.value.toLowerCase();

  const res = await fetch(API);
  const users = await res.json();

  const filtered = users.filter((u) =>
    (u.name || "").toLowerCase().includes(value),
  );

  list.innerHTML = "";
  renderUsersRecursive(filtered);
});

function validate(name, email, phone, password) {
  const nameRegex = /^[A-Za-zА-Яа-я ]{2,}$/;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const phoneRegex = /^\+?\d{9,15}$/;
  const passRegex = /^.{6,}$/;

  if (!nameRegex.test(name)) return "Имя неверное";
  if (!emailRegex.test(email)) return "Email неверный";
  if (!phoneRegex.test(phone)) return "Телефон неверный";
  if (!passRegex.test(password)) return "Пароль минимум 6 символов";

  return null;
}

document.getElementById("form").addEventListener("submit", async (e) => {
  e.preventDefault();

  const user = {
    name: document.getElementById("name").value,
    email: document.getElementById("email").value,
    phone: document.getElementById("phone").value,
    company: document.getElementById("company").value,
    image: document.getElementById("image").value,
    password: document.getElementById("password").value,
  };

  const error = validate(user.name, user.email, user.phone, user.password);

  if (error) {
    showMessage(error, "error");
    return;
  }

  try {
    await fetch(API, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(user),
    });

    showMessage("Пользователь добавлен", "success");
    e.target.reset();
    loadUsers();
  } catch {
    showMessage("Ошибка добавления", "error");
  }
});

function showMessage(text, type) {
  message.className = type;
  message.textContent = text;
}

document.getElementById("loadBtn").addEventListener("click", loadUsers);
