const STORAGE_KEY = "myTodoListData";

const todoList = document.getElementById("todoList");
const todoCount = document.getElementById("todoCount");
const todoInput = document.getElementById("todoInput");
const addButton = document.querySelector(".add-button");

let todos = [];

// 1. localStorage에 할 일 배열 저장
function saveTodos() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

// 2. 초기 데이터 불러오기 (저장된 값이 없으면 HTML 기본 항목 사용)
function loadTodos() {
  const savedData = localStorage.getItem(STORAGE_KEY);

  if (savedData === null) {
    const initialItems = todoList.querySelectorAll("li");
    todos = [];

    initialItems.forEach((item, index) => {
      todos.push({
        id: Date.now() + index,
        text: item.textContent.trim(),
        completed: item.classList.contains("completed")
      });
    });

    saveTodos();
    return;
  }

  try {
    const parsed = JSON.parse(savedData);
    todos = Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    todos = [];
  }
}

// 3. 전체 개수와 완료 개수 표시
function updateCount() {
  const total = todos.length;
  const completed = todos.filter((todo) => todo.completed).length;

  todoCount.textContent = `전체 ${total}개 / 완료 ${completed}개`;
}

// 4. 한 개의 할 일 항목(li)에 완료/삭제 기능과 버튼 연결
function setupTodo(item, todo) {
  if (todo.completed) {
    item.classList.add("completed");
  } else {
    item.classList.remove("completed");
  }

  // 완료 버튼 생성
  const textButton = document.createElement("button");
  textButton.type = "button";
  textButton.classList.add("todo-text");
  textButton.setAttribute("aria-pressed", String(todo.completed));
  textButton.dataset.help = todo.completed ? "클릭하면 완료 취소" : "클릭하면 완료";

  const label = document.createElement("span");
  label.textContent = todo.text;
  textButton.append(label);

  // 완료 및 완료 취소 기능 (addEventListener 사용)
  textButton.addEventListener("click", () => {
    todo.completed = !todo.completed;
    saveTodos();
    renderTodos();
  });

  // 삭제 버튼 생성
  const deleteButton = document.createElement("button");
  deleteButton.type = "button";
  deleteButton.classList.add("delete-button");
  deleteButton.textContent = "삭제";
  deleteButton.dataset.help = "이 할 일 삭제";
  deleteButton.setAttribute("aria-label", todo.text + " 삭제");

  // 할 일 삭제 기능 (addEventListener 사용)
  deleteButton.addEventListener("click", () => {
    todos = todos.filter((target) => target.id !== todo.id);
    saveTodos();
    renderTodos();
  });

  // 기존 글자를 비운 뒤 두 버튼 추가
  item.textContent = "";
  item.append(textButton, deleteButton);
}

// 5. todos 배열을 바탕으로 화면(#todoList) 출력
function renderTodos() {
  todoList.textContent = "";

  todos.forEach((todo) => {
    const item = document.createElement("li");
    setupTodo(item, todo);
    todoList.append(item);
  });

  updateCount();
}

// 6. 입력한 할 일 추가
function addTodo() {
  const text = todoInput.value.trim();

  // 빈 입력 방지
  if (text === "") {
    alert("할 일을 입력하세요.");
    todoInput.focus();
    return;
  }

  const newTodo = {
    id: Date.now() + Math.random(),
    text: text,
    completed: false
  };

  todos.push(newTodo);
  saveTodos();
  renderTodos();

  // 입력창 초기화
  todoInput.value = "";
  todoInput.focus();
}

// 7. 이벤트 연결 및 초기 실행
addButton.addEventListener("click", addTodo);

todoInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    addTodo();
  }
});

loadTodos();
renderTodos();