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
