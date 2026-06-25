// =====================================================
// 1_get_queries.js
// =====================================================
{
db = db.getSiblingDB("task_manager_db");

print("Поточна база даних: " + db.getName());

// Перевірка наявності необхідних колекцій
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

// Отримання реальних ідентифікаторів із бази
const mainProject = db.projects.findOne({
  title: "Система керування завданнями",
});

const mainUser = db.users.findOne({
  name: "Олексій Бондаренко",
});

if (!mainProject || !mainUser) {
  throw new Error("Не знайдено тестовий проєкт або користувача.");
}

print("\n========================================");
print("GET-ЗАПИТИ ДО БАЗИ TASK MANAGER");
print("========================================");

// =====================================================
// GET /users
// Отримання списку всіх користувачів
// =====================================================

print("\n1. GET /users");
print("Список усіх користувачів:");

printjson(
  db.users
    .find(
      {},
      {
        _id: 0,
        name: 1,
        email: 1,
        role: 1,
        createdAt: 1,
      }
    )
    .sort({ name: 1 })
    .toArray()
);

// =====================================================
// GET /users/{id}
// Отримання одного користувача
// =====================================================

print("\n2. GET /users/{id}");
print("Отримання одного користувача:");

printjson(
  db.users.findOne(
    {
      _id: mainUser._id,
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
// GET /users?role=user
// Оператор $eq
// =====================================================

print("\n3. GET /users?role=user");
print("Користувачі з роллю user:");

printjson(
  db.users
    .find(
      {
        role: {
          $eq: "user",
        },
      },
      {
        _id: 0,
        name: 1,
        role: 1,
      }
    )
    .toArray()
);

// =====================================================
// GET /users?role!=admin
// Оператор $ne
// =====================================================

print("\n4. Користувачі, роль яких не admin:");

printjson(
  db.users
    .find(
      {
        role: {
          $ne: "admin",
        },
      },
      {
        _id: 0,
        name: 1,
        role: 1,
      }
    )
    .toArray()
);

// =====================================================
// GET /users?roles=user,manager
// Оператор $in
// =====================================================

print("\n5. Користувачі з роллю user або manager:");

printjson(
  db.users
    .find(
      {
        role: {
          $in: ["user", "manager"],
        },
      },
      {
        _id: 0,
        name: 1,
        role: 1,
      }
    )
    .toArray()
);

// =====================================================
// Оператор $nin
// =====================================================

print("\n6. Користувачі, роль яких не user і не admin:");

printjson(
  db.users
    .find(
      {
        role: {
          $nin: ["user", "admin"],
        },
      },
      {
        _id: 0,
        name: 1,
        role: 1,
      }
    )
    .toArray()
);

// =====================================================
// GET /projects
// Отримання всіх проєктів
// =====================================================

print("\n7. GET /projects");
print("Список проєктів:");

printjson(
  db.projects
    .find(
      {},
      {
        _id: 0,
        title: 1,
        status: 1,
        createdAt: 1,
        dueDate: 1,
      }
    )
    .sort({ createdAt: -1 })
    .toArray()
);

// =====================================================
// GET /projects/{id}
// =====================================================

print("\n8. GET /projects/{id}");
print("Отримання одного проєкту:");

printjson(
  db.projects.findOne(
    {
      _id: mainProject._id,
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
// GET /projects?status=active
// =====================================================

print("\n9. GET /projects?status=active");
print("Активні проєкти:");

printjson(
  db.projects
    .find(
      {
        status: "active",
      },
      {
        _id: 0,
        title: 1,
        status: 1,
        dueDate: 1,
      }
    )
    .sort({ dueDate: 1 })
    .toArray()
);

// =====================================================
// Пошук проєктів за датою завершення
// $gte та $lte
// =====================================================

print("\n10. Проєкти з датою завершення у заданому періоді:");

printjson(
  db.projects
    .find(
      {
        dueDate: {
          $gte: new Date("2026-06-01T00:00:00Z"),
          $lte: new Date("2026-09-30T23:59:59Z"),
        },
      },
      {
        _id: 0,
        title: 1,
        status: 1,
        dueDate: 1,
      }
    )
    .sort({ dueDate: 1 })
    .toArray()
);

// =====================================================
// GET /tasks
// Список усіх завдань
// =====================================================

print("\n11. GET /tasks");
print("Список усіх завдань:");

printjson(
  db.tasks
    .find(
      {},
      {
        _id: 0,
        title: 1,
        status: 1,
        priority: 1,
        tags: 1,
        dueDate: 1,
      }
    )
    .sort({ dueDate: 1 })
    .toArray()
);

// =====================================================
// GET /tasks/{id}
// =====================================================

const firstTask = db.tasks.findOne({});

print("\n12. GET /tasks/{id}");
print("Отримання одного завдання:");

printjson(
  db.tasks.findOne(
    {
      _id: firstTask._id,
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
    }
  )
);

// =====================================================
// GET /tasks?status=in_progress
// =====================================================

print("\n13. GET /tasks?status=in_progress");

printjson(
  db.tasks
    .find(
      {
        status: "in_progress",
      },
      {
        _id: 0,
        title: 1,
        status: 1,
        priority: 1,
        assigneeId: 1,
      }
    )
    .toArray()
);

// =====================================================
// GET /tasks?priority=high,critical
// =====================================================

print("\n14. Завдання високого або критичного пріоритету:");

printjson(
  db.tasks
    .find(
      {
        priority: {
          $in: ["high", "critical"],
        },
      },
      {
        _id: 0,
        title: 1,
        priority: 1,
        status: 1,
      }
    )
    .sort({ priority: 1, dueDate: 1 })
    .toArray()
);

// =====================================================
// Максимальна кількість фільтрів для GET /tasks
// =====================================================

print("\n15. GET /tasks з максимальною кількістю фільтрів:");

printjson(
  db.tasks
    .find(
      {
        projectId: mainProject._id,
        assigneeId: mainUser._id,
        status: {
          $eq: "done",
        },
        priority: {
          $in: ["high", "critical"],
        },
        tags: {
          $all: ["mongodb", "database"],
        },
        dueDate: {
          $gte: new Date("2026-06-01T00:00:00Z"),
          $lte: new Date("2026-08-31T23:59:59Z"),
        },
        createdAt: {
          $type: "date",
        },
      },
      {
        _id: 0,
        title: 1,
        status: 1,
        priority: 1,
        tags: 1,
        dueDate: 1,
        assigneeId: 1,
        projectId: 1,
      }
    )
    .sort({ dueDate: 1 })
    .skip(0)
    .limit(10)
    .toArray()
);

// =====================================================
// Логічний оператор $or
// =====================================================

print("\n16. Завдання зі статусом todo або review:");

printjson(
  db.tasks
    .find(
      {
        $or: [
          {
            status: "todo",
          },
          {
            status: "review",
          },
        ],
      },
      {
        _id: 0,
        title: 1,
        status: 1,
        priority: 1,
      }
    )
    .toArray()
);

// =====================================================
// Логічний оператор $and
// =====================================================

print("\n17. Активні завдання високого пріоритету:");

printjson(
  db.tasks
    .find(
      {
        $and: [
          {
            status: {
              $ne: "done",
            },
          },
          {
            priority: "high",
          },
        ],
      },
      {
        _id: 0,
        title: 1,
        status: 1,
        priority: 1,
      }
    )
    .toArray()
);

// =====================================================
// Логічний оператор $nor
// =====================================================

print("\n18. Завдання, які не todo і не мають low пріоритет:");

printjson(
  db.tasks
    .find(
      {
        $nor: [
          {
            status: "todo",
          },
          {
            priority: "low",
          },
        ],
      },
      {
        _id: 0,
        title: 1,
        status: 1,
        priority: 1,
      }
    )
    .toArray()
);

// =====================================================
// Логічний оператор $not
// =====================================================

print("\n19. Завдання, пріоритет яких не low:");

printjson(
  db.tasks
    .find(
      {
        priority: {
          $not: {
            $eq: "low",
          },
        },
      },
      {
        _id: 0,
        title: 1,
        priority: 1,
      }
    )
    .toArray()
);

// =====================================================
// Оператор $exists
// =====================================================

print("\n20. Завдання, у яких існує поле assigneeId:");

printjson(
  db.tasks
    .find(
      {
        assigneeId: {
          $exists: true,
        },
      },
      {
        _id: 0,
        title: 1,
        assigneeId: 1,
      }
    )
    .toArray()
);

// =====================================================
// Оператор $type
// =====================================================

print("\n21. Завдання, де dueDate має тип date:");

printjson(
  db.tasks
    .find(
      {
        dueDate: {
          $type: "date",
        },
      },
      {
        _id: 0,
        title: 1,
        dueDate: 1,
      }
    )
    .toArray()
);

// =====================================================
// Пошук у масиві tags за одним значенням
// =====================================================

print("\n22. Завдання з тегом frontend:");

printjson(
  db.tasks
    .find(
      {
        tags: "frontend",
      },
      {
        _id: 0,
        title: 1,
        tags: 1,
      }
    )
    .toArray()
);

// =====================================================
// Оператор $all
// =====================================================

print("\n23. Завдання з тегами mongodb і database:");

printjson(
  db.tasks
    .find(
      {
        tags: {
          $all: ["mongodb", "database"],
        },
      },
      {
        _id: 0,
        title: 1,
        tags: 1,
      }
    )
    .toArray()
);

// =====================================================
// Оператор $size
// =====================================================

print("\n24. Завдання, у яких рівно два теги:");

printjson(
  db.tasks
    .find(
      {
        tags: {
          $size: 2,
        },
      },
      {
        _id: 0,
        title: 1,
        tags: 1,
      }
    )
    .toArray()
);

// =====================================================
// Оператор $elemMatch для масиву об'єктів
// =====================================================

print("\n25. Завдання з невиконаним пунктом checklist:");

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
        _id: 0,
        title: 1,
        checklist: 1,
      }
    )
    .toArray()
);

// =====================================================
// Dot notation для вкладеного поля
// =====================================================

print("\n26. Пошук через dot notation:");

printjson(
  db.tasks
    .find(
      {
        "checklist.completed": false,
      },
      {
        _id: 0,
        title: 1,
        checklist: 1,
      }
    )
    .toArray()
);

// =====================================================
// Пагінація: sort, skip, limit
// =====================================================

print("\n27. Пагінація, сторінка 1:");

printjson(
  db.tasks
    .find(
      {},
      {
        _id: 0,
        title: 1,
        priority: 1,
        dueDate: 1,
      }
    )
    .sort({ dueDate: 1 })
    .skip(0)
    .limit(3)
    .toArray()
);

print("\n28. Пагінація, сторінка 2:");

printjson(
  db.tasks
    .find(
      {},
      {
        _id: 0,
        title: 1,
        priority: 1,
        dueDate: 1,
      }
    )
    .sort({ dueDate: 1 })
    .skip(3)
    .limit(3)
    .toArray()
);

// =====================================================
// Підрахунок документів
// =====================================================

print("\n29. countDocuments:");

print(
  "Кількість активних проєктів: " +
    db.projects.countDocuments({
      status: "active",
    })
);

print(
  "Кількість завдань зі статусом done: " +
    db.tasks.countDocuments({
      status: "done",
    })
);

print("\n30. estimatedDocumentCount:");

print(
  "Орієнтовна загальна кількість завдань: " + db.tasks.estimatedDocumentCount()
);

print("\n========================================");
print("Усі GET-запити виконані успішно.");
print("Aggregation не використовувалась.");
print("========================================");
}

// =====================================================
// 2_post_requests.js
// =====================================================
{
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
}

// =====================================================
// 3_put_patch_requests.js
// =====================================================
{
db = db.getSiblingDB("task_manager_db");

print("Поточна база даних: " + db.getName());

print("\n========================================");
print("PUT І PATCH ЗАПИТИ TASK MANAGER");
print("========================================");

// =====================================================
// ПОШУК ТЕСТОВИХ ДОКУМЕНТІВ ІЗ ПОПЕРЕДНЬОГО ФАЙЛА
// =====================================================

const testUser = db.users.findOne({
  email: "[lab2.post.user@gmail.com](mailto:lab2.post.user@gmail.com)",
});

const testProject = db.projects.findOne({
  title: "LAB2 POST Тестовий проєкт",
});

if (!testUser) {
  throw new Error(
    "Тестового користувача не знайдено. Спочатку запустіть 2_post_requests.js"
  );
}

if (!testProject) {
  throw new Error(
    "Тестовий проєкт не знайдено. Спочатку запустіть 2_post_requests.js"
  );
}

const testTask = db.tasks.findOne({
  projectId: testProject._id,
  tags: "lab2",
});

if (!testTask) {
  throw new Error(
    "Тестове завдання не знайдено. Спочатку запустіть 2_post_requests.js"
  );
}

print("\nТестові документи знайдено.");

printjson({
  userId: testUser._id,
  projectId: testProject._id,
  taskId: testTask._id,
});

// =====================================================
// 1. PUT /tasks/{id}
// ПОВНА ЗАМІНА ДОКУМЕНТА ЧЕРЕЗ replaceOne
// =====================================================

print("\n1. PUT /tasks/{id}");
print("Повна заміна тестового завдання...");

const replaceTaskResult = db.tasks.replaceOne(
  {
    _id: testTask._id,
  },
  {
    _id: testTask._id,

    title: "LAB2 PUT Оновлене тестове завдання",

    description: "Документ завдання був повністю замінений методом replaceOne",

    projectId: testProject._id,

    createdById: testUser._id,

    assigneeId: testTask.assigneeId,

    status: "in_progress",

    priority: "high",

    tags: ["lab2", "put", "mongodb"],

    checklist: [
      {
        title: "Знайти завдання",
        completed: true,
      },
      {
        title: "Повністю замінити документ",
        completed: true,
      },
      {
        title: "Перевірити нові дані",
        completed: false,
      },
    ],

    dueDate: new Date("2026-12-10T18:00:00Z"),

    createdAt: testTask.createdAt,

    updatedAt: new Date(),
  }
);

printjson(replaceTaskResult);

print("\nЗавдання після PUT:");

printjson(
  db.tasks.findOne({
    _id: testTask._id,
  })
);

// =====================================================
// 2. PATCH /users/{id}
// ЧАСТКОВЕ ОНОВЛЕННЯ КОРИСТУВАЧА
// =====================================================

print("\n2. PATCH /users/{id}");
print("Часткове оновлення користувача...");

const updateUserResult = db.users.updateOne(
  {
    _id: testUser._id,
  },
  {
    $set: {
      name: "Оновлений користувач LAB2",
      role: "manager",
    },
  }
);

printjson(updateUserResult);

print("\nКористувач після PATCH:");

printjson(
  db.users.findOne(
    {
      _id: testUser._id,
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
// 3. PATCH /projects/{id}
// ЧАСТКОВЕ ОНОВЛЕННЯ ПРОЄКТУ
// =====================================================

print("\n3. PATCH /projects/{id}");
print("Оновлення статусу та дати завершення проєкту...");

const updateProjectResult = db.projects.updateOne(
  {
    _id: testProject._id,
  },
  {
    $set: {
      status: "active",
      dueDate: new Date("2026-12-31T18:00:00Z"),
    },
  }
);

printjson(updateProjectResult);

print("\nПроєкт після PATCH:");

printjson(
  db.projects.findOne(
    {
      _id: testProject._id,
    },
    {
      title: 1,
      status: 1,
      ownerId: 1,
      memberIds: 1,
      dueDate: 1,
    }
  )
);

// =====================================================
// 4. PATCH /tasks
// ОНОВЛЕННЯ ДЕКІЛЬКОХ ЗАВДАНЬ
// =====================================================

print("\n4. PATCH /tasks");
print("Оновлення всіх завдань тестового проєкту...");

const updateManyResult = db.tasks.updateMany(
  {
    projectId: testProject._id,
  },
  {
    $set: {
      priority: "critical",
    },

    $currentDate: {
      updatedAt: true,
    },
  }
);

printjson(updateManyResult);

print("\nЗавдання тестового проєкту після updateMany:");

printjson(
  db.tasks
    .find(
      {
        projectId: testProject._id,
      },
      {
        title: 1,
        status: 1,
        priority: 1,
        updatedAt: 1,
      }
    )
    .toArray()
);

// =====================================================
// 5. findOneAndUpdate
// АТОМАРНИЙ ПОШУК І ОНОВЛЕННЯ
// =====================================================

print("\n5. findOneAndUpdate");
print("Оновлення статусу завдання з поверненням нового документа...");

const updatedTask = db.tasks.findOneAndUpdate(
  {
    _id: testTask._id,
  },
  {
    $set: {
      status: "review",
    },

    $currentDate: {
      updatedAt: true,
    },
  },
  {
    returnDocument: "after",
  }
);

printjson(updatedTask);

// =====================================================
// 6. UPSERT
// СТВОРЕННЯ ДОКУМЕНТА, ЯКЩО ЙОГО НЕ ІСНУЄ
// =====================================================

print("\n6. PATCH /users з опцією upsert");

// Видалення попереднього upsert-користувача для повторного запуску
printjson(
  db.users.deleteMany({
    email: "[lab2.upsert.user@gmail.com](mailto:lab2.upsert.user@gmail.com)",
  })
);

const upsertUserResult = db.users.updateOne(
  {
    email: "[lab2.upsert.user@gmail.com](mailto:lab2.upsert.user@gmail.com)",
  },
  {
    $set: {
      name: "Користувач, створений через upsert",
      email: "[lab2.upsert.user@gmail.com](mailto:lab2.upsert.user@gmail.com)",
      role: "user",
      createdAt: new Date(),
    },
  },
  {
    upsert: true,
  }
);

printjson(upsertUserResult);

print("\nДокумент, створений через upsert:");

printjson(
  db.users.findOne({
    email: "[lab2.upsert.user@gmail.com](mailto:lab2.upsert.user@gmail.com)",
  })
);

// =====================================================
// 7. ПОВТОРНИЙ UPSERT
// ТЕПЕР ДОКУМЕНТ УЖЕ ІСНУЄ І БУДЕ ОНОВЛЕНИЙ
// =====================================================

print("\n7. Повторний upsert існуючого документа...");

const secondUpsertResult = db.users.updateOne(
  {
    email: "[lab2.upsert.user@gmail.com](mailto:lab2.upsert.user@gmail.com)",
  },
  {
    $set: {
      name: "Оновлений користувач через повторний upsert",
      role: "manager",
    },
  },
  {
    upsert: true,
  }
);

printjson(secondUpsertResult);

print("\nКористувач після повторного upsert:");

printjson(
  db.users.findOne({
    email: "[lab2.upsert.user@gmail.com](mailto:lab2.upsert.user@gmail.com)",
  })
);

// =====================================================
// ПЕРЕВІРКА РЕЗУЛЬТАТІВ
// =====================================================

print("\n8. Підсумкова перевірка:");

const finalUser = db.users.findOne({
  _id: testUser._id,
});

const finalProject = db.projects.findOne({
  _id: testProject._id,
});

const finalTask = db.tasks.findOne({
  _id: testTask._id,
});

printjson({
  user: {
    name: finalUser.name,
    role: finalUser.role,
  },

  project: {
    title: finalProject.title,
    status: finalProject.status,
    dueDate: finalProject.dueDate,
  },

  task: {
    title: finalTask.title,
    status: finalTask.status,
    priority: finalTask.priority,
    updatedAt: finalTask.updatedAt,
  },
});

print("\n========================================");
print("PUT /tasks/{id} виконано успішно.");
print("PATCH /users/{id} виконано успішно.");
print("PATCH /projects/{id} виконано успішно.");
print("updateMany виконано успішно.");
print("findOneAndUpdate виконано успішно.");
print("Upsert виконано успішно.");
print("Aggregation не використовувалась.");
print("========================================");
}

// =====================================================
// 4_arrays_nested.js
// =====================================================
{
db = db.getSiblingDB("task_manager_db");

print("Поточна база даних: " + db.getName());

print("\n========================================");
print("РОБОТА З МАСИВАМИ ТА ВКЛАДЕНИМИ ПОЛЯМИ");
print("========================================");

// =====================================================
// ПОШУК ТЕСТОВОГО ПРОЄКТУ І ЗАВДАННЯ
// =====================================================

const testProject = db.projects.findOne({
  title: "LAB2 POST Тестовий проєкт",
});

if (!testProject) {
  throw new Error(
    "Тестовий проєкт не знайдено. Спочатку запустіть 2_post_requests.js"
  );
}

const testTask = db.tasks.findOne({
  projectId: testProject._id,
  tags: "lab2",
});

if (!testTask) {
  throw new Error(
    "Тестове завдання не знайдено. Спочатку запустіть 2_post_requests.js і 3_put_patch_requests.js"
  );
}

print("\nТестове завдання знайдено:");

printjson({
  _id: testTask._id,
  title: testTask.title,
  tags: testTask.tags,
  checklist: testTask.checklist,
});

// =====================================================
// ВІДНОВЛЕННЯ ПОЧАТКОВОГО СТАНУ
// Для можливості повторного запуску файла
// =====================================================

print("\nВідновлення початкового стану масивів...");

printjson(
  db.tasks.updateOne(
    {
      _id: testTask._id,
    },
    {
      $set: {
        tags: ["lab2", "put", "mongodb"],

        checklist: [
          {
            title: "Знайти завдання",
            completed: true,
          },
          {
            title: "Повністю замінити документ",
            completed: true,
          },
          {
            title: "Перевірити нові дані",
            completed: false,
          },
        ],

        updatedAt: null,
      },
    }
  )
);

print("\nПочатковий стан:");

printjson(
  db.tasks.findOne(
    {
      _id: testTask._id,
    },
    {
      title: 1,
      tags: 1,
      checklist: 1,
    }
  )
);

// =====================================================
// 1. $push
// ДОДАВАННЯ ОДНОГО ЕЛЕМЕНТА В МАСИВ
// =====================================================

print("\n1. Оператор $push");
print("Додавання тега arrays...");

printjson(
  db.tasks.updateOne(
    {
      _id: testTask._id,
    },
    {
      $push: {
        tags: "arrays",
      },
    }
  )
);

printjson(
  db.tasks.findOne(
    {
      _id: testTask._id,
    },
    {
      title: 1,
      tags: 1,
    }
  )
);

// =====================================================
// 2. $push + $each
// ДОДАВАННЯ ДЕКІЛЬКОХ ЕЛЕМЕНТІВ
// =====================================================

print("\n2. Оператори $push і $each");
print("Додавання декількох тегів...");

printjson(
  db.tasks.updateOne(
    {
      _id: testTask._id,
    },
    {
      $push: {
        tags: {
          $each: ["nested", "update"],
        },
      },
    }
  )
);

printjson(
  db.tasks.findOne(
    {
      _id: testTask._id,
    },
    {
      title: 1,
      tags: 1,
    }
  )
);

// =====================================================
// 3. $addToSet
// УНИКНЕННЯ ДУБЛІКАТІВ
// =====================================================

print("\n3. Оператор $addToSet");
print("Спроба повторно додати тег mongodb...");

printjson(
  db.tasks.updateOne(
    {
      _id: testTask._id,
    },
    {
      $addToSet: {
        tags: "mongodb",
      },
    }
  )
);

print("Тег mongodb не дублюється, оскільки вже існує у масиві.");

printjson(
  db.tasks.findOne(
    {
      _id: testTask._id,
    },
    {
      title: 1,
      tags: 1,
    }
  )
);

// =====================================================
// 4. $addToSet + $each
// ДОДАВАННЯ ДЕКІЛЬКОХ УНІКАЛЬНИХ ЕЛЕМЕНТІВ
// =====================================================

print("\n4. Оператори $addToSet і $each");

printjson(
  db.tasks.updateOne(
    {
      _id: testTask._id,
    },
    {
      $addToSet: {
        tags: {
          $each: ["operators", "validation", "mongodb"],
        },
      },
    }
  )
);

printjson(
  db.tasks.findOne(
    {
      _id: testTask._id,
    },
    {
      title: 1,
      tags: 1,
    }
  )
);

// =====================================================
// 5. $pop
// ВИДАЛЕННЯ ОСТАННЬОГО ЕЛЕМЕНТА МАСИВУ
// =====================================================

print("\n5. Оператор $pop");
print("Видалення останнього тега...");

printjson(
  db.tasks.updateOne(
    {
      _id: testTask._id,
    },
    {
      $pop: {
        tags: 1,
      },
    }
  )
);

printjson(
  db.tasks.findOne(
    {
      _id: testTask._id,
    },
    {
      title: 1,
      tags: 1,
    }
  )
);

// =====================================================
// 6. $pull
// ВИДАЛЕННЯ КОНКРЕТНОГО ЕЛЕМЕНТА
// =====================================================

print("\n6. Оператор $pull");
print("Видалення тега update...");

printjson(
  db.tasks.updateOne(
    {
      _id: testTask._id,
    },
    {
      $pull: {
        tags: "update",
      },
    }
  )
);

printjson(
  db.tasks.findOne(
    {
      _id: testTask._id,
    },
    {
      title: 1,
      tags: 1,
    }
  )
);

// =====================================================
// 7. $push ДЛЯ МАСИВУ ВКЛАДЕНИХ ОБ'ЄКТІВ
// =====================================================

print("\n7. Додавання нового об'єкта до checklist...");

printjson(
  db.tasks.updateOne(
    {
      _id: testTask._id,
    },
    {
      $push: {
        checklist: {
          title: "Оформити скріншот результату",
          completed: false,
        },
      },
    }
  )
);

printjson(
  db.tasks.findOne(
    {
      _id: testTask._id,
    },
    {
      title: 1,
      checklist: 1,
    }
  )
);

// =====================================================
// 8. DOT NOTATION
// ОНОВЛЕННЯ ЕЛЕМЕНТА ЗА ЙОГО ІНДЕКСОМ
// =====================================================

print("\n8. Dot notation");
print("Оновлення першого елемента checklist...");

printjson(
  db.tasks.updateOne(
    {
      _id: testTask._id,
    },
    {
      $set: {
        "checklist.0.completed": false,
      },
    }
  )
);

printjson(
  db.tasks.findOne(
    {
      _id: testTask._id,
    },
    {
      title: 1,
      checklist: 1,
    }
  )
);

// =====================================================
// 9. ПОЗИЦІЙНИЙ ОПЕРАТОР $
// ОНОВЛЕННЯ ПЕРШОГО ЕЛЕМЕНТА, ЩО ВІДПОВІДАЄ УМОВІ
// =====================================================

print("\n9. Позиційний оператор $");
print("Оновлення пункту Перевірити нові дані...");

printjson(
  db.tasks.updateOne(
    {
      _id: testTask._id,
      "checklist.title": "Перевірити нові дані",
    },
    {
      $set: {
        "checklist.$.completed": true,
      },
    }
  )
);

printjson(
  db.tasks.findOne(
    {
      _id: testTask._id,
    },
    {
      title: 1,
      checklist: 1,
    }
  )
);

// =====================================================
// 10. ОПЕРАТОР $[]
// ОНОВЛЕННЯ ВСІХ ЕЛЕМЕНТІВ МАСИВУ
// =====================================================

print("\n10. Оператор $[]");
print("Встановлення completed = false для всіх пунктів...");

printjson(
  db.tasks.updateOne(
    {
      _id: testTask._id,
    },
    {
      $set: {
        "checklist.$[].completed": false,
      },
    }
  )
);

printjson(
  db.tasks.findOne(
    {
      _id: testTask._id,
    },
    {
      title: 1,
      checklist: 1,
    }
  )
);

// =====================================================
// 11. arrayFilters
// ОНОВЛЕННЯ ДЕКІЛЬКОХ ВИБРАНИХ ЕЛЕМЕНТІВ
// =====================================================

print("\n11. Опція arrayFilters");
print("Позначення вибраних пунктів як виконаних...");

printjson(
  db.tasks.updateOne(
    {
      _id: testTask._id,
    },
    {
      $set: {
        "checklist.$[item].completed": true,
      },
    },
    {
      arrayFilters: [
        {
          "item.title": {
            $in: ["Знайти завдання", "Повністю замінити документ"],
          },
        },
      ],
    }
  )
);

printjson(
  db.tasks.findOne(
    {
      _id: testTask._id,
    },
    {
      title: 1,
      checklist: 1,
    }
  )
);

// =====================================================
// 12. $pull ДЛЯ МАСИВУ ОБ'ЄКТІВ
// =====================================================

print("\n12. Видалення об'єкта з checklist через $pull...");

printjson(
  db.tasks.updateOne(
    {
      _id: testTask._id,
    },
    {
      $pull: {
        checklist: {
          title: "Оформити скріншот результату",
        },
      },
    }
  )
);

printjson(
  db.tasks.findOne(
    {
      _id: testTask._id,
    },
    {
      title: 1,
      checklist: 1,
    }
  )
);

// =====================================================
// 13. ФІНАЛЬНИЙ СТАН ДОКУМЕНТА
// =====================================================

print("\n13. Фінальний стан масивів:");

const finalTask = db.tasks.findOne(
  {
    _id: testTask._id,
  },
  {
    title: 1,
    tags: 1,
    checklist: 1,
    updatedAt: 1,
  }
);

printjson(finalTask);

print("\nКількість тегів: " + finalTask.tags.length);
print("Кількість пунктів checklist: " + finalTask.checklist.length);

print("\n========================================");
print("$push виконано успішно.");
print("$each виконано успішно.");
print("$addToSet виконано успішно.");
print("$pop виконано успішно.");
print("$pull виконано успішно.");
print("Позиційний оператор $ виконано успішно.");
print("Оператор $[] виконано успішно.");
print("arrayFilters виконано успішно.");
print("Aggregation не використовувалась.");
print("========================================");
}

// =====================================================
// 5_delete_bulk.js
// =====================================================
{
db = db.getSiblingDB("task_manager_db");

print("Поточна база даних: " + db.getName());

print("\n========================================");
print("ВИДАЛЕННЯ ДОКУМЕНТІВ ТА BULKWRITE");
print("========================================");

// =====================================================
// 1. СТВОРЕННЯ ТИМЧАСОВОЇ КОЛЕКЦІЇ
// =====================================================

print("\n1. Створення тимчасової колекції lab2_examples...");

if (db.getCollectionNames().includes("lab2_examples")) {
  db.lab2_examples.drop();
  print("Стару колекцію lab2_examples видалено.");
}

printjson(db.createCollection("lab2_examples"));

printjson(
  db.lab2_examples.insertMany([
    {
      name: "LAB2 Example 1",
      type: "temporary",
      progress: 10,
      active: true,
    },
    {
      name: "LAB2 Example 2",
      type: "temporary",
      progress: 20,
      active: true,
    },
    {
      name: "LAB2 Example 3",
      type: "temporary",
      progress: 30,
      active: false,
    },
    {
      name: "LAB2 Example 4",
      type: "delete-many",
      progress: 40,
      active: false,
    },
    {
      name: "LAB2 Example 5",
      type: "delete-many",
      progress: 50,
      active: false,
    },
  ])
);

print("Документів у lab2_examples: " + db.lab2_examples.countDocuments({}));

// =====================================================
// 2. deleteOne()
// =====================================================

print("\n2. Метод deleteOne()");
print("Видалення документа LAB2 Example 1...");

const deleteOneResult = db.lab2_examples.deleteOne({
  name: "LAB2 Example 1",
});

printjson(deleteOneResult);

print("Документів після deleteOne: " + db.lab2_examples.countDocuments({}));

// =====================================================
// 3. deleteMany()
// =====================================================

print("\n3. Метод deleteMany()");
print("Видалення документів з type = delete-many...");

const deleteManyResult = db.lab2_examples.deleteMany({
  type: "delete-many",
});

printjson(deleteManyResult);

print("Документів після deleteMany: " + db.lab2_examples.countDocuments({}));

// =====================================================
// 4. findOneAndDelete()
// =====================================================

print("\n4. Метод findOneAndDelete()");
print("Видалення та повернення документа LAB2 Example 2...");

const deletedExample = db.lab2_examples.findOneAndDelete({
  name: "LAB2 Example 2",
});

print("\nВидалений документ:");

printjson(deletedExample);

print(
  "Документів після findOneAndDelete: " + db.lab2_examples.countDocuments({})
);

// =====================================================
// 5. bulkWrite()
// =====================================================

print("\n5. Метод bulkWrite()");
print("Групове додавання, оновлення та видалення документів...");

const bulkResult = db.lab2_examples.bulkWrite(
  [
    {
      insertOne: {
        document: {
          name: "LAB2 Bulk Insert 1",
          type: "bulk",
          progress: 5,
          active: true,
        },
      },
    },

    {
      insertOne: {
        document: {
          name: "LAB2 Bulk Insert 2",
          type: "bulk",
          progress: 15,
          active: true,
        },
      },
    },

    {
      updateOne: {
        filter: {
          name: "LAB2 Example 3",
        },

        update: {
          $set: {
            active: true,
          },

          $inc: {
            progress: 10,
          },
        },
      },
    },

    {
      updateMany: {
        filter: {
          type: "bulk",
        },

        update: {
          $set: {
            type: "bulk-updated",
          },
        },
      },
    },

    {
      replaceOne: {
        filter: {
          name: "LAB2 Bulk Insert 1",
        },

        replacement: {
          name: "LAB2 Bulk Replaced",
          type: "bulk-replaced",
          progress: 100,
          active: true,
        },
      },
    },

    {
      deleteOne: {
        filter: {
          name: "LAB2 Bulk Insert 2",
        },
      },
    },
  ],
  {
    ordered: false,
  }
);

printjson(bulkResult);

print("\nДокументи після bulkWrite:");

printjson(
  db.lab2_examples
    .find({})
    .sort({
      name: 1,
    })
    .toArray()
);

// =====================================================
// 6. ПЕРЕВІРКА РЕЗУЛЬТАТУ BULKWRITE
// =====================================================

print("\n6. Перевірка результатів bulkWrite:");

print("Додано документів: " + bulkResult.insertedCount);

print("Зіставлено документів для оновлення: " + bulkResult.matchedCount);

print("Оновлено документів: " + bulkResult.modifiedCount);

print("Видалено документів: " + bulkResult.deletedCount);

// =====================================================
// 7. ВИДАЛЕННЯ ПОВ'ЯЗАНИХ ТЕСТОВИХ ДОКУМЕНТІВ
// =====================================================

print("\n7. Видалення пов'язаних документів Task Manager");

const testUser = db.users.findOne({
  email: "[lab2.post.user@gmail.com](mailto:lab2.post.user@gmail.com)",
});

const testProject = db.projects.findOne({
  title: "LAB2 POST Тестовий проєкт",
});

if (testProject) {
  print("\nСпочатку видаляємо завдання тестового проєкту...");

  const deletedTasksResult = db.tasks.deleteMany({
    projectId: testProject._id,
  });

  printjson(deletedTasksResult);

  print("\nПотім видаляємо проєкт через findOneAndDelete...");

  const deletedProject = db.projects.findOneAndDelete({
    _id: testProject._id,
  });

  printjson(deletedProject);
} else {
  print("Тестовий проєкт уже відсутній.");
}

if (testUser) {
  print("\nПісля проєкту видаляємо тестового користувача...");

  const deletedUserResult = db.users.deleteOne({
    _id: testUser._id,
  });

  printjson(deletedUserResult);
} else {
  print("Тестовий користувач уже відсутній.");
}

// =====================================================
// 8. ВИДАЛЕННЯ КОРИСТУВАЧА, СТВОРЕНОГО ЧЕРЕЗ UPSERT
// =====================================================

print("\n8. Видалення користувача, створеного через upsert...");

const deleteUpsertUserResult = db.users.deleteOne({
  email: "[lab2.upsert.user@gmail.com](mailto:lab2.upsert.user@gmail.com)",
});

printjson(deleteUpsertUserResult);

// =====================================================
// 9. ПЕРЕВІРКА ВИДАЛЕННЯ ЗВ'ЯЗКІВ
// =====================================================

print("\n9. Перевірка видалення тестових документів:");

print(
  "Тестових користувачів: " +
    db.users.countDocuments({
      email: {
        $in: [
          "[lab2.post.user@gmail.com](mailto:lab2.post.user@gmail.com)",
          "[lab2.upsert.user@gmail.com](mailto:lab2.upsert.user@gmail.com)",
        ],
      },
    })
);

print(
  "Тестових проєктів: " +
    db.projects.countDocuments({
      title: "LAB2 POST Тестовий проєкт",
    })
);

print(
  "Тестових завдань: " +
    db.tasks.countDocuments({
      tags: "lab2",
    })
);

// =====================================================
// 10. ОЧИЩЕННЯ ТИМЧАСОВОЇ КОЛЕКЦІЇ
// =====================================================

print("\n10. Очищення тимчасової колекції...");

const finalDeleteManyResult = db.lab2_examples.deleteMany({});

printjson(finalDeleteManyResult);

print("Документів після очищення: " + db.lab2_examples.countDocuments({}));

print("\nВидалення колекції lab2_examples:");

printjson(db.lab2_examples.drop());

// =====================================================
// ПІДСУМОК
// =====================================================

print("\n========================================");
print("deleteOne виконано успішно.");
print("deleteMany виконано успішно.");
print("findOneAndDelete виконано успішно.");
print("bulkWrite виконано успішно.");
print("Пов'язані документи видалені у правильному порядку.");
print("Aggregation не використовувалась.");
print("========================================");
}

// =====================================================
// 6_theory_examples.js
// =====================================================
{
db = db.getSiblingDB("task_manager_db");

print("Поточна база даних: " + db.getName());

print("\n========================================");
print("ДОДАТКОВІ ТЕОРЕТИЧНІ ПРИКЛАДИ");
print("========================================");

// =====================================================
// 1. СТВОРЕННЯ ТИМЧАСОВОЇ КОЛЕКЦІЇ
// =====================================================

print("\n1. Створення колекції lab2_theory_examples...");

if (db.getCollectionNames().includes("lab2_theory_examples")) {
  db.lab2_theory_examples.drop();
  print("Стару колекцію lab2_theory_examples видалено.");
}

printjson(db.createCollection("lab2_theory_examples"));

// =====================================================
// 2. ДОДАВАННЯ ТЕСТОВИХ ДОКУМЕНТІВ
// =====================================================

print("\n2. Додавання тестових документів...");

printjson(
  db.lab2_theory_examples.insertMany([
    {
      name: "Theory Example A",
      category: "development",
      score: 60,
      estimatedHours: 10,
      oldField: "temporary value",
      tags: ["mongodb", "javascript", "backend"],
      active: true,
      createdAt: new Date("2026-06-01T09:00:00Z"),
    },
    {
      name: "Theory Example B",
      category: "testing",
      score: 80,
      estimatedHours: 15,
      oldField: "replace this document",
      tags: ["testing", "automation"],
      active: false,
      createdAt: new Date("2026-06-02T10:00:00Z"),
    },
    {
      name: "Theory Example C",
      category: "documentation",
      score: 40,
      estimatedHours: 5,
      oldField: "legacy field",
      tags: ["docs", "api", "manual"],
      active: true,
      createdAt: new Date("2026-06-03T11:00:00Z"),
    },
    {
      name: "Theory Example D",
      category: "design",
      score: 95,
      estimatedHours: 20,
      oldField: "remove later",
      tags: ["ui", "ux", "prototype"],
      active: true,
      createdAt: new Date("2026-06-04T12:00:00Z"),
    },
  ])
);

print("Документів створено: " + db.lab2_theory_examples.countDocuments({}));

// =====================================================
// 3. ОПЕРАТОРИ $gt І $lt
// =====================================================

print("\n3. Оператори $gt і $lt");
print("Документи, де 50 < score < 90:");

printjson(
  db.lab2_theory_examples
    .find(
      {
        score: {
          $gt: 50,
          $lt: 90,
        },
      },
      {
        _id: 0,
        name: 1,
        score: 1,
      }
    )
    .sort({
      score: 1,
    })
    .toArray()
);

// =====================================================
// 4. $inc, $mul, $unset, $rename, $currentDate
// =====================================================

print("\n4. Оператори модифікації полів");

const modificationResult = db.lab2_theory_examples.updateOne(
  {
    name: "Theory Example A",
  },
  {
    $set: {
      active: false,
    },

    $inc: {
      score: 5,
    },

    $mul: {
      estimatedHours: 2,
    },

    $unset: {
      oldField: "",
    },

    $rename: {
      category: "workCategory",
    },

    $currentDate: {
      updatedAt: true,
    },
  }
);

printjson(modificationResult);

print("\nДокумент після оновлення:");

printjson(
  db.lab2_theory_examples.findOne({
    name: "Theory Example A",
  })
);

// =====================================================
// 5. ПЕРЕВІРКА $exists
// =====================================================

print("\n5. Перевірка оператора $exists");
print("Документи, у яких oldField більше не існує:");

printjson(
  db.lab2_theory_examples
    .find(
      {
        oldField: {
          $exists: false,
        },
      },
      {
        _id: 0,
        name: 1,
        oldField: 1,
      }
    )
    .toArray()
);

// =====================================================
// 6. ПЕРЕВІРКА $type
// =====================================================

print("\n6. Перевірка оператора $type");
print("Документи, де score має числовий тип:");

printjson(
  db.lab2_theory_examples
    .find(
      {
        score: {
          $type: "number",
        },
      },
      {
        _id: 0,
        name: 1,
        score: 1,
      }
    )
    .toArray()
);

// =====================================================
// 7. findOneAndReplace()
// =====================================================

print("\n7. Метод findOneAndReplace()");
print("Повна заміна документа Theory Example B...");

const replacedDocument = db.lab2_theory_examples.findOneAndReplace(
  {
    name: "Theory Example B",
  },
  {
    name: "Theory Example B Replaced",
    category: "quality-assurance",
    score: 100,
    estimatedHours: 25,
    tags: ["qa", "testing", "mongodb"],
    active: true,
    createdAt: new Date("2026-06-05T10:00:00Z"),
    updatedAt: new Date(),
  },
  {
    returnDocument: "after",
  }
);

print("\nДокумент після findOneAndReplace:");

printjson(replacedDocument);

// =====================================================
// 8. $pop ЗІ ЗНАЧЕННЯМ -1
// ВИДАЛЕННЯ ПЕРШОГО ЕЛЕМЕНТА МАСИВУ
// =====================================================

print("\n8. Оператор $pop зі значенням -1");
print("Видалення першого тега Theory Example D...");

print("\nМасив до видалення:");

printjson(
  db.lab2_theory_examples.findOne(
    {
      name: "Theory Example D",
    },
    {
      _id: 0,
      name: 1,
      tags: 1,
    }
  )
);

printjson(
  db.lab2_theory_examples.updateOne(
    {
      name: "Theory Example D",
    },
    {
      $pop: {
        tags: -1,
      },
    }
  )
);

print("\nМасив після видалення:");

printjson(
  db.lab2_theory_examples.findOne(
    {
      name: "Theory Example D",
    },
    {
      _id: 0,
      name: 1,
      tags: 1,
    }
  )
);

// =====================================================
// 9. ЗАСТАРІЛИЙ МЕТОД findAndModify()
// =====================================================

print("\n9. Метод findAndModify()");
print("Це застарілий універсальний метод.");

try {
  const modifiedDocument = db.lab2_theory_examples.findAndModify({
    query: {
      name: "Theory Example C",
    },

    update: {
      $inc: {
        score: 10,
      },

      $set: {
        active: false,
      },

      $currentDate: {
        updatedAt: true,
      },
    },

    new: true,
  });

  print("\nДокумент після findAndModify:");

  printjson(modifiedDocument);
} catch (error) {
  print("Метод findAndModify не підтримується цією версією mongosh.");

  print("У сучасному MongoDB замість нього використовується findOneAndUpdate.");
}

// =====================================================
// 10. ВИВЕДЕННЯ ВСІХ ДОКУМЕНТІВ
// =====================================================

print("\n10. Фінальний стан документів:");

printjson(
  db.lab2_theory_examples
    .find({})
    .sort({
      name: 1,
    })
    .toArray()
);

// =====================================================
// 11. ОЧИЩЕННЯ ТИМЧАСОВОЇ КОЛЕКЦІЇ
// =====================================================

print("\n11. Очищення тимчасової колекції...");

printjson(db.lab2_theory_examples.deleteMany({}));

print(
  "Документів після очищення: " + db.lab2_theory_examples.countDocuments({})
);

print("\nВидалення колекції lab2_theory_examples:");

printjson(db.lab2_theory_examples.drop());

// =====================================================
// ПІДСУМОК
// =====================================================

print("\n========================================");
print("$gt і $lt виконано успішно.");
print("$inc виконано успішно.");
print("$mul виконано успішно.");
print("$unset виконано успішно.");
print("$rename виконано успішно.");
print("$currentDate виконано успішно.");
print("findOneAndReplace виконано успішно.");
print("$pop зі значенням -1 виконано успішно.");
print("Aggregation не використовувалась.");
print("========================================");
}

