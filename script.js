const STORAGE_KEY = "myTodoListTodos";
const INITIALIZED_KEY = "myTodoListInitialized";
const VALID_PRIORITIES = ["높음", "보통", "낮음"];

// DOM 요소 참조
const todoList = document.getElementById("todoList");
const todoCount = document.getElementById("todoCount");
const todoInput = document.getElementById("todoInput");
const prioritySelect = document.getElementById("prioritySelect");
const addButton = document.querySelector(".add-button");
const resetAllButton = document.getElementById("resetAllButton");
const filterButtons = document.querySelectorAll(".filter-button");

// 할 일 객체 배열과 현재 필터 상태 ("all" | "active" | "completed")
let todos = [];
let currentFilter = "all";

// 우선순위가 올바른 값인지 확인하고, 없으면 기본값 "보통" 반환
function normalizePriority(priority) {
  return VALID_PRIORITIES.includes(priority) ? priority : "보통";
}

// 우선순위에 맞는 CSS 클래스명 반환
function getPriorityClassName(priority) {
  if (priority === "높음") {
    return "priority-high";
  }
  if (priority === "낮음") {
    return "priority-low";
  }
  return "priority-medium";
}

// 1. localStorage에 할 일 배열 저장
function saveTodos() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  localStorage.setItem(INITIALIZED_KEY, "true");
}

// 2. localStorage에서 할 일 데이터 복원
function loadTodos() {
  const savedRaw = localStorage.getItem(STORAGE_KEY);
  const wasInitialized = localStorage.getItem(INITIALIZED_KEY) === "true";

  // 저장된 데이터가 없는 경우
  if (savedRaw === null) {
    // 이미 한 번 초기화한 적이 있다면 빈 배열 유지
    if (wasInitialized) {
      todos = [];
      return;
    }

    // 최초 방문 시 HTML에 작성된 기본 항목을 객체 배열로 변환
    const initialItems = todoList.querySelectorAll("li");
    todos = Array.from(initialItems).map((item, index) => ({
      id: Date.now() + index,
      text: item.textContent.trim(),
      completed: item.classList.contains("completed"),
      priority: "보통"
    }));

    saveTodos();
    return;
  }

  // 저장된 JSON 문자열을 객체 배열로 복원
  try {
    const parsed = JSON.parse(savedRaw);
    if (!Array.isArray(parsed)) {
      todos = [];
      return;
    }

    todos = parsed.map((item, index) => ({
      id: item && item.id !== undefined ? item.id : Date.now() + index,
      text: item && typeof item.text === "string" ? item.text : "",
      completed: Boolean(item && item.completed),
      priority: normalizePriority(item && item.priority)
    }));
  } catch (error) {
    todos = [];
  }
}

// 3. 전체 할 일 개수와 완료된 할 일 개수 표시 (원본 todos 배열 기준)
function updateCount() {
  const total = todos.length;
  const completed = todos.filter((todo) => todo.completed).length;

  todoCount.textContent = `전체 ${total}개 / 완료 ${completed}개`;
}

// 4. 현재 선택된 필터 버튼 스타일과 aria-pressed 갱신
function updateFilterButtons() {
  filterButtons.forEach((button) => {
    const isSelected = button.dataset.filter === currentFilter;
    button.classList.toggle("is-active", isSelected);
    button.setAttribute("aria-pressed", String(isSelected));
  });
}

// 5. 현재 필터 조건에 맞는 할 일 목록 반환 (원본 todos 배열은 변경하지 않음)
function getFilteredTodos() {
  if (currentFilter === "active") {
    return todos.filter((todo) => !todo.completed);
  }
  if (currentFilter === "completed") {
    return todos.filter((todo) => todo.completed);
  }
  return todos;
}

// 6. 한 개의 할 일 항목(li)에 완료 버튼, 우선순위 배지, 삭제 버튼 구성
function setupTodo(item, todo) {
  if (todo.completed) {
    item.classList.add("completed");
  } else {
    item.classList.remove("completed");
  }

  // 완료 및 완료 취소 버튼
  const textButton = document.createElement("button");
  textButton.type = "button";
  textButton.classList.add("todo-text");
  textButton.setAttribute("aria-pressed", String(todo.completed));
  textButton.dataset.help = todo.completed ? "클릭하면 완료 취소" : "클릭하면 완료";

  const label = document.createElement("span");
  label.textContent = todo.text;
  textButton.append(label);

  textButton.addEventListener("click", () => {
    todos = todos.map((target) =>
      target.id === todo.id
        ? { ...target, completed: !target.completed }
        : target
    );
    saveTodos();
    renderTodos();
  });

  // 우선순위 표시 배지
  const priorityBadge = document.createElement("span");
  const priorityValue = normalizePriority(todo.priority);
  priorityBadge.classList.add("priority-badge", getPriorityClassName(priorityValue));
  priorityBadge.textContent = priorityValue;

  // 개별 삭제 버튼
  const deleteButton = document.createElement("button");
  deleteButton.type = "button";
  deleteButton.classList.add("delete-button");
  deleteButton.textContent = "삭제";
  deleteButton.dataset.help = "이 할 일 삭제";
  deleteButton.setAttribute("aria-label", `${todo.text} 삭제`);

  deleteButton.addEventListener("click", () => {
    todos = todos.filter((target) => target.id !== todo.id);
    saveTodos();
    renderTodos();
  });

  item.textContent = "";
  item.append(textButton, priorityBadge, deleteButton);
}

// 7. 필터링된 할 일 배열을 화면(#todoList)에 출력
function renderTodos() {
  const visibleTodos = getFilteredTodos();
  todoList.textContent = "";

  visibleTodos.forEach((todo) => {
    const item = document.createElement("li");
    setupTodo(item, todo);
    todoList.append(item);
  });

  updateFilterButtons();
  updateCount();
}

// 8. 새 할 일 추가
function addTodo() {
  const text = todoInput.value.trim();
  const priority = normalizePriority(prioritySelect.value);

  if (text === "") {
    alert("할 일을 입력하세요.");
    todoInput.focus();
    return;
  }

  const newTodo = {
    id: Date.now() + Math.random(),
    text: text,
    completed: false,
    priority: priority
  };

  todos.push(newTodo);
  saveTodos();
  renderTodos();

  // 입력창 초기화 및 포커스 이동
  todoInput.value = "";
  todoInput.focus();
}

// 9. 전체 초기화 처리
function resetAllTodos() {
  const shouldReset = confirm("모든 할 일을 삭제하고 초기화하시겠습니까?");
  if (!shouldReset) {
    return;
  }

  todos = [];
  localStorage.removeItem(STORAGE_KEY);
  localStorage.setItem(INITIALIZED_KEY, "true");
  currentFilter = "all";

  renderTodos();
}

// 10. 이벤트 리스너 등록 및 초기 실행
addButton.addEventListener("click", addTodo);

todoInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    addTodo();
  }
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;
    renderTodos();
  });
});

resetAllButton.addEventListener("click", resetAllTodos);

loadTodos();
renderTodos();