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
