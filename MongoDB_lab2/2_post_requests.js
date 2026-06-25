db = db.getSiblingDB("task_manager_db");

print("Поточна база даних: " + db.getName());

// Перевірка наявності колекцій
const requiredCollections = ["users", "projects", "tasks"];

requiredCollections.forEach((collectionName) => {
  if (!db.getCollectionNames().includes(collectionName)) {
    throw new Error(
      "Колекція " +
        collectionName +
        " не знайдена. Спочатку виконайте лабораторну роботу №1."
    );
  }
});

print("\n========================================");
print("POST-ЗАПИТИ TASK MANAGER");
print("========================================");

// =====================================================
// ОЧИЩЕННЯ ПОПЕРЕДНІХ ТЕСТОВИХ ДОКУМЕНТІВ
// =====================================================

print("\nОчищення попередніх тестових документів...");

// Спочатку видаляємо завдання
printjson(
  db.tasks.deleteMany({
    title: {
      $regex: "^LAB2 POST",
    },
  })
);

// Потім видаляємо проєкт
printjson(
  db.projects.deleteMany({
    title: {
      $regex: "^LAB2 POST",
    },
  })
);

// В останню чергу видаляємо користувача
printjson(
  db.users.deleteMany({
    email: "[lab2.post.user@gmail.com](mailto:lab2.post.user@gmail.com)",
  })
);

print("Попередні тестові документи видалено.");

// =====================================================
// POST /users
// Створення нового користувача
// =====================================================

print("\n1. POST /users");
print("Створення нового користувача...");

const newUserId = ObjectId();

const userInsertResult = db.users.insertOne({
  _id: newUserId,
  name: "Тестовий користувач LAB2",
  email: "[lab2.post.user@gmail.com](mailto:lab2.post.user@gmail.com)",
  role: "user",
  createdAt: new Date(),
});

printjson(userInsertResult);

print("\nСтворений користувач:");

printjson(
  db.users.findOne(
    {
      _id: newUserId,
    },
    {
      name: 1,
      email: 1,
      role: 1,
      createdAt: 1,
    }
  )
);

// =====================================================
// ПОШУК ІСНУЮЧОГО КОРИСТУВАЧА
// Він буде другим учасником проєкту
// =====================================================

const existingUser = db.users.findOne({
  role: "manager",
  _id: {
    $ne: newUserId,
  },
});

if (!existingUser) {
  throw new Error("Не знайдено існуючого користувача з роллю manager.");
}

print("\nІснуючий користувач для зв'язку:");

printjson({
  _id: existingUser._id,
  name: existingUser.name,
  role: existingUser.role,
});

// =====================================================
// POST /projects
// Створення нового проєкту
// =====================================================

print("\n2. POST /projects");
print("Створення нового проєкту...");

const newProjectId = ObjectId();

const projectInsertResult = db.projects.insertOne({
  _id: newProjectId,
  title: "LAB2 POST Тестовий проєкт",
  description:
    "Тимчасовий проєкт, створений для демонстрації POST-запиту в лабораторній роботі №2",
  ownerId: newUserId,
  memberIds: [newUserId, existingUser._id],
  status: "planning",
  createdAt: new Date(),
  dueDate: new Date("2026-12-20T18:00:00Z"),
});

printjson(projectInsertResult);

print("\nСтворений проєкт:");

printjson(
  db.projects.findOne(
    {
      _id: newProjectId,
    },
    {
      title: 1,
      description: 1,
      ownerId: 1,
      memberIds: 1,
      status: 1,
      createdAt: 1,
      dueDate: 1,
    }
  )
);

// =====================================================
// POST /tasks
// Створення нового завдання
// =====================================================

print("\n3. POST /tasks");
print("Створення нового завдання...");

const newTaskId = ObjectId();

const taskInsertResult = db.tasks.insertOne({
  _id: newTaskId,
  title: "LAB2 POST Створити тестове завдання",
  description:
    "Тестове завдання для перевірки операції створення документа через insertOne",
  projectId: newProjectId,
  createdById: newUserId,
  assigneeId: existingUser._id,
  status: "todo",
  priority: "medium",
  tags: ["lab2", "post", "mongodb"],
  checklist: [
    {
      title: "Створити користувача",
      completed: true,
    },
    {
      title: "Створити проєкт",
      completed: true,
    },
    {
      title: "Створити завдання",
      completed: true,
    },
    {
      title: "Перевірити результат",
      completed: false,
    },
  ],
  dueDate: new Date("2026-11-30T18:00:00Z"),
  createdAt: new Date(),
  updatedAt: null,
});

printjson(taskInsertResult);

print("\nСтворене завдання:");

printjson(
  db.tasks.findOne(
    {
      _id: newTaskId,
    },
    {
      title: 1,
      description: 1,
      projectId: 1,
      createdById: 1,
      assigneeId: 1,
      status: 1,
      priority: 1,
      tags: 1,
      checklist: 1,
      dueDate: 1,
      createdAt: 1,
      updatedAt: 1,
    }
  )
);

// =====================================================
// ПЕРЕВІРКА ЗВ'ЯЗКІВ
// =====================================================

print("\n4. Перевірка зв'язків між документами:");

const savedUser = db.users.findOne({
  _id: newUserId,
});

const savedProject = db.projects.findOne({
  _id: newProjectId,
});

const savedTask = db.tasks.findOne({
  _id: newTaskId,
});

print("Користувач знайдений: " + (savedUser !== null));

print("Проєкт знайдений: " + (savedProject !== null));

print("Завдання знайдене: " + (savedTask !== null));

print(
  "ownerId проєкту відповідає користувачу: " +
    savedProject.ownerId.equals(savedUser._id)
);

print(
  "projectId завдання відповідає проєкту: " +
    savedTask.projectId.equals(savedProject._id)
);

print(
  "createdById завдання відповідає користувачу: " +
    savedTask.createdById.equals(savedUser._id)
);

// =====================================================
// ПІДРАХУНОК ДОКУМЕНТІВ ПІСЛЯ POST
// =====================================================

print("\n5. Кількість документів після POST-запитів:");

print("users: " + db.users.countDocuments({}));

print("projects: " + db.projects.countDocuments({}));

print("tasks: " + db.tasks.countDocuments({}));

// =====================================================
// ПІДСУМОК
// =====================================================

print("\n========================================");
print("POST /users виконано успішно.");
print("POST /projects виконано успішно.");
print("POST /tasks виконано успішно.");
print("Зв'язки між документами перевірені.");
print("Aggregation не використовувалась.");
print("========================================");
