db = db.getSiblingDB("task_manager_db");

print("Поточна база даних:");
print(db.getName());

print("Перевірка з'єднання:");
printjson(db.runCommand({ ping: 1 }));

if (db.getCollectionNames().includes("test")) {
  db.test.drop();
}

print("Створення тестової колекції:");
printjson(db.createCollection("test"));

print("Додавання одного документа:");
printjson(
  db.test.insertOne({
    message: "MongoDB працює правильно",
    number: 1,
    active: true,
    createdAt: new Date(),
  })
);

print("Додавання декількох документів:");
printjson(
  db.test.insertMany([
    {
      message: "Другий тестовий документ",
      number: 2,
      active: true,
      createdAt: new Date(),
    },
    {
      message: "Третій тестовий документ",
      number: 3,
      active: false,
      createdAt: new Date(),
    },
  ])
);

print("Документи колекції:");
printjson(db.test.find().toArray());

print("Видалення документа з номером 2:");
printjson(db.test.deleteOne({ number: 2 }));

print("Документи після видалення:");
printjson(db.test.find().toArray());

print("Очищення колекції:");
printjson(db.test.deleteMany({}));

print("Видалення тестової колекції:");
printjson(db.test.drop());

print("Базові команди MongoDB виконані успішно.");
db = db.getSiblingDB("task_manager_db");

print("Поточна база даних: " + db.getName());

// Видалення старих колекцій для чистого повторного запуску
const collectionsToDrop = ["tasks", "projects", "users"];

collectionsToDrop.forEach((collectionName) => {
  if (db.getCollectionNames().includes(collectionName)) {
    db.getCollection(collectionName).drop();
    print("Стару колекцію " + collectionName + " видалено");
  }
});

// =====================================================
// КОЛЕКЦІЯ USERS
// =====================================================

print("\nСтворення колекції users...");

printjson(
  db.createCollection("users", {
    validator: {
      $jsonSchema: {
        bsonType: "object",

        required: ["name", "email", "role", "createdAt"],

        additionalProperties: false,

        properties: {
          _id: {
            bsonType: "objectId",
          },

          name: {
            bsonType: "string",
            minLength: 2,
            maxLength: 60,
          },

          email: {
            bsonType: "string",
            minLength: 5,
            maxLength: 100,
          },

          role: {
            bsonType: "string",
            enum: ["user", "manager", "admin"],
          },

          createdAt: {
            bsonType: "date",
          },
        },
      },
    },

    validationLevel: "strict",
    validationAction: "error",
  })
);

print("Колекцію users створено");

printjson(
  db.users.createIndex(
    { email: 1 },
    {
      unique: true,
      name: "unique_user_email",
    }
  )
);

// =====================================================
// КОЛЕКЦІЯ PROJECTS
// =====================================================

print("\nСтворення колекції projects...");

printjson(
  db.createCollection("projects", {
    validator: {
      $jsonSchema: {
        bsonType: "object",

        required: [
          "title",
          "description",
          "ownerId",
          "memberIds",
          "status",
          "createdAt",
          "dueDate",
        ],

        additionalProperties: false,

        properties: {
          _id: {
            bsonType: "objectId",
          },

          title: {
            bsonType: "string",
            minLength: 3,
            maxLength: 100,
          },

          description: {
            bsonType: "string",
            minLength: 5,
            maxLength: 500,
          },

          ownerId: {
            bsonType: "objectId",
          },

          memberIds: {
            bsonType: "array",
            minItems: 1,
            maxItems: 20,
            uniqueItems: true,

            items: {
              bsonType: "objectId",
            },
          },

          status: {
            bsonType: "string",
            enum: ["planning", "active", "completed", "archived"],
          },

          createdAt: {
            bsonType: "date",
          },

          dueDate: {
            bsonType: ["date", "null"],
          },
        },
      },
    },

    validationLevel: "strict",
    validationAction: "error",
  })
);

print("Колекцію projects створено");

printjson(
  db.projects.createIndex(
    { ownerId: 1 },
    {
      name: "project_owner_index",
    }
  )
);

printjson(
  db.projects.createIndex(
    { status: 1 },
    {
      name: "project_status_index",
    }
  )
);

// =====================================================
// КОЛЕКЦІЯ TASKS
// =====================================================

print("\nСтворення колекції tasks...");

printjson(
  db.createCollection("tasks", {
    validator: {
      $jsonSchema: {
        bsonType: "object",

        required: [
          "title",
          "description",
          "projectId",
          "createdById",
          "assigneeId",
          "status",
          "priority",
          "tags",
          "checklist",
          "dueDate",
          "createdAt",
          "updatedAt",
        ],

        additionalProperties: false,

        properties: {
          _id: {
            bsonType: "objectId",
          },

          title: {
            bsonType: "string",
            minLength: 3,
            maxLength: 120,
          },

          description: {
            bsonType: "string",
            minLength: 5,
            maxLength: 1000,
          },

          projectId: {
            bsonType: "objectId",
          },

          createdById: {
            bsonType: "objectId",
          },

          assigneeId: {
            bsonType: ["objectId", "null"],
          },

          status: {
            bsonType: "string",
            enum: ["todo", "in_progress", "review", "done"],
          },

          priority: {
            bsonType: "string",
            enum: ["low", "medium", "high", "critical"],
          },

          tags: {
            bsonType: "array",
            maxItems: 10,
            uniqueItems: true,

            items: {
              bsonType: "string",
              minLength: 2,
              maxLength: 30,
            },
          },

          checklist: {
            bsonType: "array",
            maxItems: 20,

            items: {
              bsonType: "object",

              required: ["title", "completed"],

              additionalProperties: false,

              properties: {
                title: {
                  bsonType: "string",
                  minLength: 2,
                  maxLength: 100,
                },

                completed: {
                  bsonType: "bool",
                },
              },
            },
          },

          dueDate: {
            bsonType: ["date", "null"],
          },

          createdAt: {
            bsonType: "date",
          },

          updatedAt: {
            bsonType: ["date", "null"],
          },
        },
      },
    },

    validationLevel: "strict",
    validationAction: "error",
  })
);

print("Колекцію tasks створено");

printjson(
  db.tasks.createIndex(
    { projectId: 1 },
    {
      name: "task_project_index",
    }
  )
);

printjson(
  db.tasks.createIndex(
    { assigneeId: 1 },
    {
      name: "task_assignee_index",
    }
  )
);

printjson(
  db.tasks.createIndex(
    { status: 1, priority: 1 },
    {
      name: "task_status_priority_index",
    }
  )
);

// =====================================================
// ПЕРЕВІРКА
// =====================================================

print("\nСписок створених колекцій:");

db.getCollectionNames()
  .sort()
  .forEach((collectionName) => {
    print("- " + collectionName);
  });

print("\nІндекси users:");
printjson(db.users.getIndexes());

print("\nІндекси projects:");
printjson(db.projects.getIndexes());

print("\nІндекси tasks:");
printjson(db.tasks.getIndexes());

print("\nУсі колекції та правила валідації створені успішно.");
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
db = db.getSiblingDB("task_manager_db");

print("Поточна база даних: " + db.getName());

// =====================================================
// 1. ПЕРЕВІРКА КІЛЬКОСТІ ДОКУМЕНТІВ
// =====================================================

print("\n1. Кількість документів:");

print("Користувачів: " + db.users.countDocuments({}));
print("Проєктів: " + db.projects.countDocuments({}));
print("Завдань: " + db.tasks.countDocuments({}));

// =====================================================
// 2. ВИВЕДЕННЯ ВСІХ КОРИСТУВАЧІВ
// =====================================================

print("\n2. Список користувачів:");

printjson(
  db.users
    .find(
      {},
      {
        name: 1,
        email: 1,
        role: 1,
      }
    )
    .sort({ name: 1 })
    .toArray()
);

// =====================================================
// 3. ПОШУК АКТИВНИХ ПРОЄКТІВ
// =====================================================

print("\n3. Активні проєкти:");

printjson(
  db.projects
    .find(
      { status: "active" },
      {
        title: 1,
        status: 1,
        dueDate: 1,
      }
    )
    .toArray()
);

// =====================================================
// 4. ПОШУК ЗАВДАНЬ ВИСОКОГО ПРІОРИТЕТУ
// =====================================================

print("\n4. Завдання з високим або критичним пріоритетом:");

printjson(
  db.tasks
    .find(
      {
        priority: {
          $in: ["high", "critical"],
        },
      },
      {
        title: 1,
        status: 1,
        priority: 1,
        dueDate: 1,
      }
    )
    .sort({ dueDate: 1 })
    .toArray()
);

// =====================================================
// 5. ПОШУК ЗАВДАНЬ ЗА СТАТУСОМ
// =====================================================

print("\n5. Завдання, які виконуються:");

printjson(
  db.tasks
    .find(
      { status: "in_progress" },
      {
        title: 1,
        priority: 1,
        assigneeId: 1,
      }
    )
    .toArray()
);

// =====================================================
// 6. ПОШУК ЗА ТЕГОМ У МАСИВІ
// =====================================================

print("\n6. Завдання з тегом frontend:");

printjson(
  db.tasks
    .find(
      { tags: "frontend" },
      {
        title: 1,
        tags: 1,
        status: 1,
      }
    )
    .toArray()
);

// =====================================================
// 7. ПОШУК У ВКЛАДЕНИХ ОБ'ЄКТАХ
// =====================================================

print("\n7. Завдання з невиконаними пунктами checklist:");

printjson(
  db.tasks
    .find(
      {
        checklist: {
          $elemMatch: {
            completed: false,
          },
        },
      },
      {
        title: 1,
        checklist: 1,
      }
    )
    .toArray()
);

// =====================================================
// 8. ОНОВЛЕННЯ ОДНОГО ЗАВДАННЯ
// =====================================================

print("\n8. Оновлення статусу завдання:");

const updateResult = db.tasks.updateOne(
  {
    title: "Додати фільтрацію помилок",
  },
  {
    $set: {
      status: "in_progress",
      updatedAt: new Date(),
    },
  }
);

printjson(updateResult);

print("\nОновлений документ:");

printjson(
  db.tasks.findOne(
    {
      title: "Додати фільтрацію помилок",
    },
    {
      title: 1,
      status: 1,
      updatedAt: 1,
    }
  )
);

// =====================================================
// 9. АГРЕГАЦІЯ: КІЛЬКІСТЬ ЗАВДАНЬ ЗА СТАТУСОМ
// =====================================================

print("\n9. Кількість завдань за статусом:");

printjson(
  db.tasks
    .aggregate([
      {
        $group: {
          _id: "$status",
          tasksCount: {
            $sum: 1,
          },
        },
      },
      {
        $sort: {
          tasksCount: -1,
        },
      },
    ])
    .toArray()
);

// =====================================================
// 10. LOOKUP: ЗАВДАННЯ РАЗОМ ІЗ НАЗВОЮ ПРОЄКТУ
// =====================================================

print("\n10. Завдання та їхні проєкти:");

printjson(
  db.tasks
    .aggregate([
      {
        $lookup: {
          from: "projects",
          localField: "projectId",
          foreignField: "_id",
          as: "project",
        },
      },
      {
        $unwind: "$project",
      },
      {
        $project: {
          _id: 0,
          taskTitle: "$title",
          taskStatus: "$status",
          priority: 1,
          projectTitle: "$project.title",
          projectStatus: "$project.status",
        },
      },
      {
        $sort: {
          projectTitle: 1,
          taskTitle: 1,
        },
      },
    ])
    .toArray()
);

// =====================================================
// 11. LOOKUP: ЗАВДАННЯ ТА ВИКОНАВЦІ
// =====================================================

print("\n11. Завдання та їхні виконавці:");

printjson(
  db.tasks
    .aggregate([
      {
        $match: {
          assigneeId: {
            $ne: null,
          },
        },
      },
      {
        $lookup: {
          from: "users",
          localField: "assigneeId",
          foreignField: "_id",
          as: "assignee",
        },
      },
      {
        $unwind: "$assignee",
      },
      {
        $project: {
          _id: 0,
          taskTitle: "$title",
          status: 1,
          assigneeName: "$assignee.name",
          assigneeRole: "$assignee.role",
        },
      },
    ])
    .toArray()
);

// =====================================================
// 12. ПЕРЕВІРКА РОБОТИ ВАЛІДАЦІЇ
// =====================================================

print("\n12. Перевірка валідатора users:");

try {
  db.users.insertOne({
    name: "A",
    email: "wrong-email",
    role: "unknown",
    createdAt: "2026-06-24",
    extraField: "Зайве поле",
  });

  print("ПОМИЛКА: неправильний документ було додано");
} catch (error) {
  print("Валідатор працює правильно.");
  print("Неправильний документ було відхилено.");
}

print("\nУсі запити виконані успішно.");
