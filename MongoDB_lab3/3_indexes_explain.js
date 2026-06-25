db = db.getSiblingDB("task_manager_db");

print("Поточна база даних: " + db.getName());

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
print("ІНДЕКСИ ТА EXPLAIN");
print("========================================");

// =====================================================
// ДОПОМІЖНІ ФУНКЦІЇ
// =====================================================

// Пошук усіх назв stage у плані виконання
function collectStages(value, stages) {
  if (value === null || value === undefined) {
    return;
  }

  if (Array.isArray(value)) {
    value.forEach((item) => {
      collectStages(item, stages);
    });

    return;
  }

  if (typeof value === "object") {
    if (typeof value.stage === "string") {
      stages.push(value.stage);
    }

    Object.keys(value).forEach((key) => {
      collectStages(value[key], stages);
    });
  }
}

// Скорочене виведення explain
function printExplainSummary(title, explainResult) {
  const stages = [];

  collectStages(explainResult.queryPlanner.winningPlan, stages);

  print("\n" + title);

  printjson({
    stages: [...new Set(stages)],

    nReturned: explainResult.executionStats.nReturned,

    totalDocsExamined: explainResult.executionStats.totalDocsExamined,

    totalKeysExamined: explainResult.executionStats.totalKeysExamined,

    executionTimeMillis: explainResult.executionStats.executionTimeMillis,
  });
}

// Видалення індексу за назвою, якщо він уже існує
function dropIndexIfExists(collection, indexName) {
  const indexExists = collection
    .getIndexes()
    .some((index) => index.name === indexName);

  if (indexExists) {
    collection.dropIndex(indexName);

    print("Старий індекс " + indexName + " видалено.");
  }
}

// =====================================================
// 1. ПОТОЧНІ ІНДЕКСИ
// =====================================================

print("\n1. Індекси до створення нових індексів");

print("\nІндекси users:");
printjson(db.users.getIndexes());

print("\nІндекси projects:");
printjson(db.projects.getIndexes());

print("\nІндекси tasks:");
printjson(db.tasks.getIndexes());

// =====================================================
// 2. ПІДГОТОВКА ДО ПОВТОРНОГО ЗАПУСКУ
// =====================================================

print("\n2. Видалення старих індексів лабораторної №3");

dropIndexIfExists(db.tasks, "lab3_tasks_due_date_index");

dropIndexIfExists(db.tasks, "lab3_tasks_status_priority_due_index");

dropIndexIfExists(db.projects, "lab3_projects_status_due_index");

dropIndexIfExists(db.tasks, "lab3_tasks_active_assignee_partial");

dropIndexIfExists(db.tasks, "lab3_temporary_created_at_index");

// =====================================================
// 3. EXPLAIN БЕЗ ІНДЕКСУ
// Примусове повне сканування через $natural
// =====================================================

print("\n3. Explain до створення індексу");

const explainBeforeIndex = db.tasks
  .find({
    dueDate: {
      $gte: new Date("2026-06-01T00:00:00Z"),
    },
  })
  .sort({
    dueDate: 1,
  })
  .hint({
    $natural: 1,
  })
  .explain("executionStats");

printExplainSummary("План без використання індексу:", explainBeforeIndex);

// =====================================================
// 4. ОДИНОЧНИЙ ІНДЕКС
// =====================================================

print("\n4. Створення одиночного індексу для dueDate");

const dueDateIndexName = db.tasks.createIndex(
  {
    dueDate: 1,
  },
  {
    name: "lab3_tasks_due_date_index",
  }
);

print("Створено індекс: " + dueDateIndexName);

// =====================================================
// 5. EXPLAIN ПІСЛЯ СТВОРЕННЯ ІНДЕКСУ
// =====================================================

print("\n5. Explain після створення індексу");

const explainAfterIndex = db.tasks
  .find({
    dueDate: {
      $gte: new Date("2026-06-01T00:00:00Z"),
    },
  })
  .sort({
    dueDate: 1,
  })
  .hint("lab3_tasks_due_date_index")
  .explain("executionStats");

printExplainSummary("План з використанням індексу:", explainAfterIndex);

// =====================================================
// 6. СКЛАДЕНИЙ ІНДЕКС TASKS
// Правило ESR:
// status і priority — Equality
// dueDate — Sort / Range
// =====================================================

print("\n6. Створення складеного індексу tasks");

const compoundTaskIndexName = db.tasks.createIndex(
  {
    status: 1,
    priority: 1,
    dueDate: 1,
  },
  {
    name: "lab3_tasks_status_priority_due_index",
  }
);

print("Створено складений індекс: " + compoundTaskIndexName);

const compoundTaskExplain = db.tasks
  .find({
    status: "in_progress",
    priority: "high",
    dueDate: {
      $gte: new Date("2026-06-01T00:00:00Z"),
    },
  })
  .sort({
    dueDate: 1,
  })
  .hint("lab3_tasks_status_priority_due_index")
  .explain("executionStats");

printExplainSummary("Explain складеного індексу tasks:", compoundTaskExplain);

// =====================================================
// 7. СКЛАДЕНИЙ ІНДЕКС PROJECTS
// =====================================================

print("\n7. Створення складеного індексу projects");

const compoundProjectIndexName = db.projects.createIndex(
  {
    status: 1,
    dueDate: 1,
  },
  {
    name: "lab3_projects_status_due_index",
  }
);

print("Створено складений індекс: " + compoundProjectIndexName);

const compoundProjectExplain = db.projects
  .find({
    status: "active",
    dueDate: {
      $gte: new Date("2026-06-01T00:00:00Z"),
    },
  })
  .sort({
    dueDate: 1,
  })
  .hint("lab3_projects_status_due_index")
  .explain("executionStats");

printExplainSummary(
  "Explain складеного індексу projects:",
  compoundProjectExplain
);

// =====================================================
// 8. ЧАСТКОВИЙ ІНДЕКС
// Індексуються лише завдання зі статусом in_progress
// =====================================================

print("\n8. Створення часткового індексу");

const partialIndexName = db.tasks.createIndex(
  {
    assigneeId: 1,
    dueDate: 1,
  },
  {
    name: "lab3_tasks_active_assignee_partial",

    partialFilterExpression: {
      status: "in_progress",
    },
  }
);

print("Створено частковий індекс: " + partialIndexName);

const activeTask = db.tasks.findOne({
  status: "in_progress",
  assigneeId: {
    $ne: null,
  },
});

if (activeTask) {
  const partialExplain = db.tasks
    .find({
      status: "in_progress",
      assigneeId: activeTask.assigneeId,
    })
    .sort({
      dueDate: 1,
    })
    .hint("lab3_tasks_active_assignee_partial")
    .explain("executionStats");

  printExplainSummary("Explain часткового індексу:", partialExplain);
} else {
  print("Завдань зі статусом in_progress не знайдено.");
}

// =====================================================
// 9. УНІКАЛЬНИЙ ІНДЕКС
// =====================================================

print("\n9. Перевірка унікального індексу email");

const uniqueEmailIndex = db.users
  .getIndexes()
  .find((index) => index.key.email === 1 && index.unique === true);

if (uniqueEmailIndex) {
  print("Унікальний індекс знайдено: " + uniqueEmailIndex.name);
} else {
  const uniqueIndexName = db.users.createIndex(
    {
      email: 1,
    },
    {
      unique: true,
      name: "unique_user_email",
    }
  );

  print("Унікальний індекс створено: " + uniqueIndexName);
}

// Спроба додати користувача з email, який уже існує
const existingUser = db.users.findOne({});

if (existingUser) {
  try {
    db.users.insertOne({
      name: "Дублікат користувача",
      email: existingUser.email,
      role: "user",
      createdAt: new Date(),
    });

    print("ПОМИЛКА: документ із дубльованим email було додано.");
  } catch (error) {
    print("Унікальний індекс працює правильно.");

    print("Документ із дубльованим email відхилено.");
  }
}

// =====================================================
// 10. ТИМЧАСОВИЙ ІНДЕКС І dropIndex
// =====================================================

print("\n10. Демонстрація dropIndex()");

const temporaryIndexName = db.tasks.createIndex(
  {
    createdAt: -1,
  },
  {
    name: "lab3_temporary_created_at_index",
  }
);

print("Тимчасовий індекс створено: " + temporaryIndexName);

print("\nІндекси перед видаленням тимчасового індексу:");

printjson(db.tasks.getIndexes());

printjson(db.tasks.dropIndex("lab3_temporary_created_at_index"));

print("Тимчасовий індекс успішно видалено.");

// =====================================================
// 11. ФІНАЛЬНИЙ СПИСОК ІНДЕКСІВ
// =====================================================

print("\n11. Фінальні індекси users:");

printjson(db.users.getIndexes());

print("\nФінальні індекси projects:");

printjson(db.projects.getIndexes());

print("\nФінальні індекси tasks:");

printjson(db.tasks.getIndexes());

// =====================================================
// 12. ПОРІВНЯННЯ СТАТИСТИКИ
// =====================================================

print("\n12. Порівняння COLLSCAN та IXSCAN");

printjson({
  beforeIndex: {
    totalDocsExamined: explainBeforeIndex.executionStats.totalDocsExamined,

    totalKeysExamined: explainBeforeIndex.executionStats.totalKeysExamined,

    nReturned: explainBeforeIndex.executionStats.nReturned,
  },

  afterIndex: {
    totalDocsExamined: explainAfterIndex.executionStats.totalDocsExamined,

    totalKeysExamined: explainAfterIndex.executionStats.totalKeysExamined,

    nReturned: explainAfterIndex.executionStats.nReturned,
  },
});

// =====================================================
// ПІДСУМОК
// =====================================================

print("\n========================================");
print("Одиночний індекс створено.");
print("Складені індекси створено.");
print("Частковий індекс створено.");
print("Унікальний індекс перевірено.");
print("getIndexes виконано.");
print("dropIndex виконано.");
print("COLLSCAN продемонстровано.");
print("IXSCAN продемонстровано.");
print('explain("executionStats") виконано.');
print("Правило ESR враховано.");
print("========================================");
