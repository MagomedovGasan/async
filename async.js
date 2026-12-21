const STORAGE_KEY = 'users'; 
const DATA_URL = './async.json'; 

const loadEl = document.getElementById('load');
const usersContainer = document.getElementById('users-container');
const getAllBtn = document.getElementById('get-all-btn');
const deleteAllBtn = document.getElementById('delete-all-btn');

// Отрисовка карточек
function renderUsers(users) {
  usersContainer.innerHTML = '';

  if (users.length === 0) {
    loadEl.textContent = 'Список пользователей пуст';
    return;
  }

  loadEl.textContent = '';

  users.forEach((user) => {
    const card = document.createElement('div');
    card.className = 'card';

    card.innerHTML = `
      <h3>${user.name} ${user.surname}</h3>
      <p>Возраст: ${user.age}</p>
      <p>Email: ${user.email}</p>
      <button class="danger delete-btn" data-id="${user.id}">Удалить</button>
    `;

    usersContainer.appendChild(card);
  });
}

// Общая функция загрузки данных с задержкой в 2 секунды
function fetchUsers() {
  loadEl.textContent = 'Данные загружаются';
  usersContainer.innerHTML = '';

  return new Promise((resolve, reject) => {
    setTimeout(() => {
      fetch(DATA_URL)
        .then((response) => {
          if (!response.ok) {
            throw new Error('Ошибка при загрузке данных');
          }
          return response.json();
        })
        .then((data) => resolve(data))
        .catch((error) => reject(error));
    }, 2000);
  });
}

// 1. При загрузке страницы
const rawStorage = localStorage.getItem(STORAGE_KEY); 

if (rawStorage === null) {
  fetchUsers()
    .then((data) => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      renderUsers(data);
    })
    .catch((error) => {
      console.error(error);
      loadEl.textContent = 'Ошибка при загрузке данных';
    });
} else {
  renderUsers(JSON.parse(rawStorage));
}

// 2. Удалить одну карточку
usersContainer.addEventListener('click', (event) => {
  if (event.target.classList.contains('delete-btn')) {
    const userId = Number(event.target.dataset.id);
    const currentUsers = JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; 
    const updatedUsers = currentUsers.filter((user) => user.id !== userId);

    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedUsers)); 
    renderUsers(updatedUsers);
  }
});

// 3. Удалить все карточки
deleteAllBtn.addEventListener('click', () => {
  const currentUsers = JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; 

  if (currentUsers.length === 0) {
    loadEl.textContent = 'Все карточки уже удалены';
    return;
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify([])); 
  renderUsers([]);
});

// 4. Получить все карточки
getAllBtn.addEventListener('click', () => {
  const currentUsers = JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; 

  fetchUsers()
    .then((data) => {
      if (currentUsers.length === data.length) {
        renderUsers(currentUsers);
        loadEl.textContent = 'Все пользователи уже отображены';
        return;
      }

      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      renderUsers(data);
    })
    .catch((error) => {
      console.error(error);
      loadEl.textContent = 'Ошибка при загрузке данных';
    });
});
