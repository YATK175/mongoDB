db = db.getSiblingDB("task_manager_db");

print("Поточна база даних: " + db.getName());

// Перевірка наявності колекцій
const requiredCollections = ["users", "projects", "tasks"];

requiredCollections.forEach((collectionName) => {
  if (!db.getCollectionNames().includes(collectionName)) {
    throw new Error(
      "Колекція " +
        collectionName +
        " не існує. Спочатку запустіть 2_create_collections.js"
    );
  }
});

// Очищення старих документів
db.tasks.deleteMany({});
db.projects.deleteMany({});
db.users.deleteMany({});

print("Старі документи видалено");

// =====================================================
// ІДЕНТИФІКАТОРИ КОРИСТУВАЧІВ
// =====================================================

const user1 = ObjectId();
const user2 = ObjectId();
const user3 = ObjectId();
const user4 = ObjectId();
const user5 = ObjectId();

// =====================================================
// ДОДАВАННЯ КОРИСТУВАЧІВ
// =====================================================

print("\nДодавання користувачів...");

printjson(
  db.users.insertMany([
    {
      _id: user1,
      name: "Ярослав Ткаченко",
      email: "yaroslav.tkachenko" + "@gmail.com",

      role: "manager",
      createdAt: new Date("2026-01-10T09:00:00Z"),
    },

    {
      _id: user2,
      name: "Анна Коваленко",
      email: "anna.kovalenko" + "@gmail.com",
      role: "manager",
      createdAt: new Date("2026-01-12T10:00:00Z"),
    },

    {
      _id: user3,
      name: "Олексій Бондаренко",
      email: "oleksii.bondarenko" + "@gmail.com",
      role: "user",
      createdAt: new Date("2026-01-15T11:00:00Z"),
    },

    {
      _id: user4,
      name: "Марія Мельник",
      email: "maria.melnyk" + "@gmail.com",
      role: "user",
      createdAt: new Date("2026-01-18T12:00:00Z"),
    },

    {
      _id: user5,
      name: "Олена Петренко",
      email: "olena.petrenko" + "@gmail.com",
      role: "admin",
      createdAt: new Date("2026-01-20T13:00:00Z"),
    },
  ])
);

print("Користувачів додано: " + db.users.countDocuments({}));

// =====================================================
// ІДЕНТИФІКАТОРИ ПРОЄКТІВ
// =====================================================

const project1 = ObjectId();
const project2 = ObjectId();
const project3 = ObjectId();
const project4 = ObjectId();

// =====================================================
// ДОДАВАННЯ ПРОЄКТІВ
// =====================================================

print("\nДодавання проєктів...");

printjson(
  db.projects.insertMany([
    {
      _id: project1,
      title: "Система керування завданнями",
      description:
        "Вебсистема для створення проєктів та керування командними завданнями",
      ownerId: user1,
      memberIds: [user1, user3, user4],
      status: "active",
      createdAt: new Date("2026-02-01T09:00:00Z"),
      dueDate: new Date("2026-07-30T18:00:00Z"),
    },

    {
      _id: project2,
      title: "Інтернет-магазин",
      description: "Проєкт розробки вебсайту для перегляду та продажу товарів",
      ownerId: user2,
      memberIds: [user2, user3, user5],
      status: "planning",
      createdAt: new Date("2026-02-10T10:00:00Z"),
      dueDate: new Date("2026-09-15T18:00:00Z"),
    },

    {
      _id: project3,
      title: "Система обліку помилок",
      description:
        "Сервіс для створення, перегляду та контролю програмних помилок",
      ownerId: user1,
      memberIds: [user1, user2, user4],
      status: "active",
      createdAt: new Date("2026-03-01T11:00:00Z"),
      dueDate: new Date("2026-08-20T18:00:00Z"),
    },

    {
      _id: project4,
      title: "Портал документації",
      description: "Система для збереження та перегляду технічної документації",
      ownerId: user5,
      memberIds: [user5, user2, user3],
      status: "completed",
      createdAt: new Date("2026-03-10T12:00:00Z"),
      dueDate: new Date("2026-05-30T18:00:00Z"),
    },
  ])
);

print("Проєктів додано: " + db.projects.countDocuments({}));

// =====================================================
// ДОДАВАННЯ ЗАВДАНЬ
// =====================================================

print("\nДодавання завдань...");

printjson(
  db.tasks.insertMany([
    {
      title: "Створити структуру бази даних",
      description:
        "Розробити колекції users, projects та tasks з правилами валідації",
      projectId: project1,
      createdById: user1,
      assigneeId: user3,
      status: "done",
      priority: "high",
      tags: ["mongodb", "database"],
      checklist: [
        {
          title: "Створити users",
          completed: true,
        },
        {
          title: "Створити projects",
          completed: true,
        },
        {
          title: "Створити tasks",
          completed: true,
        },
      ],
      dueDate: new Date("2026-06-25T18:00:00Z"),
      createdAt: new Date("2026-06-20T09:00:00Z"),
      updatedAt: new Date("2026-06-24T15:00:00Z"),
    },

    {
      title: "Створити форму авторизації",
      description:
        "Реалізувати форму входу користувача до системи керування завданнями",
      projectId: project1,
      createdById: user1,
      assigneeId: user4,
      status: "in_progress",
      priority: "high",
      tags: ["frontend", "auth"],
      checklist: [
        {
          title: "Створити поля форми",
          completed: true,
        },
        {
          title: "Додати перевірку даних",
          completed: false,
        },
      ],
      dueDate: new Date("2026-07-01T18:00:00Z"),
      createdAt: new Date("2026-06-21T10:00:00Z"),
      updatedAt: new Date("2026-06-24T14:00:00Z"),
    },

    {
      title: "Розробити каталог товарів",
      description: "Створити сторінку для перегляду товарів та їх категорій",
      projectId: project2,
      createdById: user2,
      assigneeId: user3,
      status: "todo",
      priority: "medium",
      tags: ["catalog", "frontend"],
      checklist: [
        {
          title: "Створити картку товару",
          completed: false,
        },
        {
          title: "Додати список категорій",
          completed: false,
        },
      ],
      dueDate: new Date("2026-07-15T18:00:00Z"),
      createdAt: new Date("2026-06-22T11:00:00Z"),
      updatedAt: null,
    },

    {
      title: "Додати кошик покупок",
      description:
        "Реалізувати додавання, видалення та зміну кількості товарів у кошику",
      projectId: project2,
      createdById: user2,
      assigneeId: user5,
      status: "review",
      priority: "critical",
      tags: ["cart", "backend"],
      checklist: [
        {
          title: "Додати товар",
          completed: true,
        },
        {
          title: "Видалити товар",
          completed: true,
        },
        {
          title: "Порахувати суму",
          completed: false,
        },
      ],
      dueDate: new Date("2026-07-20T18:00:00Z"),
      createdAt: new Date("2026-06-20T12:00:00Z"),
      updatedAt: new Date("2026-06-23T16:00:00Z"),
    },

    {
      title: "Створити форму повідомлення про помилку",
      description: "Додати форму для реєстрації нової програмної помилки",
      projectId: project3,
      createdById: user1,
      assigneeId: user4,
      status: "in_progress",
      priority: "high",
      tags: ["bug", "form"],
      checklist: [
        {
          title: "Додати назву помилки",
          completed: true,
        },
        {
          title: "Додати опис",
          completed: true,
        },
        {
          title: "Додати пріоритет",
          completed: false,
        },
      ],
      dueDate: new Date("2026-07-05T18:00:00Z"),
      createdAt: new Date("2026-06-19T13:00:00Z"),
      updatedAt: new Date("2026-06-24T12:00:00Z"),
    },

    {
      title: "Додати фільтрацію помилок",
      description: "Реалізувати пошук помилок за статусом і рівнем пріоритету",
      projectId: project3,
      createdById: user2,
      assigneeId: user3,
      status: "todo",
      priority: "medium",
      tags: ["filter", "search"],
      checklist: [
        {
          title: "Фільтр за статусом",
          completed: false,
        },
        {
          title: "Фільтр за пріоритетом",
          completed: false,
        },
      ],
      dueDate: new Date("2026-07-10T18:00:00Z"),
      createdAt: new Date("2026-06-23T09:00:00Z"),
      updatedAt: null,
    },

    {
      title: "Перевірити документацію API",
      description:
        "Перевірити наявність опису всіх маршрутів та параметрів API",
      projectId: project4,
      createdById: user5,
      assigneeId: user2,
      status: "done",
      priority: "low",
      tags: ["api", "docs"],
      checklist: [
        {
          title: "Перевірити GET запити",
          completed: true,
        },
        {
          title: "Перевірити POST запити",
          completed: true,
        },
      ],
      dueDate: new Date("2026-05-20T18:00:00Z"),
      createdAt: new Date("2026-05-10T09:00:00Z"),
      updatedAt: new Date("2026-05-19T17:00:00Z"),
    },

    {
      title: "Підготувати інструкцію користувача",
      description:
        "Описати встановлення, запуск та використання порталу документації",
      projectId: project4,
      createdById: user5,
      assigneeId: null,
      status: "done",
      priority: "low",
      tags: ["manual", "documentation"],
      checklist: [
        {
          title: "Описати встановлення",
          completed: true,
        },
        {
          title: "Описати запуск",
          completed: true,
        },
        {
          title: "Додати приклади",
          completed: true,
        },
      ],
      dueDate: null,
      createdAt: new Date("2026-05-15T10:00:00Z"),
      updatedAt: new Date("2026-05-29T15:00:00Z"),
    },
  ])
);

print("Завдань додано: " + db.tasks.countDocuments({}));

// =====================================================
// ПЕРЕВІРКА КІЛЬКОСТІ ДОКУМЕНТІВ
// =====================================================

const usersCount = db.users.countDocuments({});
const projectsCount = db.projects.countDocuments({});
const tasksCount = db.tasks.countDocuments({});
const totalCount = usersCount + projectsCount + tasksCount;

print("\n====================================");
print("Кількість документів у базі:");
print("users: " + usersCount);
print("projects: " + projectsCount);
print("tasks: " + tasksCount);
print("загальна кількість: " + totalCount);
print("====================================");

print("\nПриклад користувача:");
printjson(db.users.findOne());

print("\nПриклад проєкту:");
printjson(db.projects.findOne());

print("\nПриклад завдання:");
printjson(db.tasks.findOne());

print("\nТестові дані успішно додані.");
