// =====================================================
// 1_aggregation_lookup.js
// =====================================================
(function () {
db = db.getSiblingDB("task_manager_db");

print("Поточна база даних: " + db.getName());

// Перевірка колекцій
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

const mainProject = db.projects.findOne({
  title: "Система керування завданнями",
});

if (!mainProject) {
  throw new Error("Проєкт «Система керування завданнями» не знайдено.");
}

print("\n========================================");
print("AGGREGATION PIPELINE ТА LOOKUP");
print("========================================");

// =====================================================
// 1. GET /tasks/details
// Завдання разом із проєктом, автором і виконавцем
// =====================================================

print("\n1. GET /tasks/details");
print("Завдання разом із проєктами та користувачами:");

const tasksWithDetails = db.tasks
  .aggregate([
    {
      $match: {
        status: {
          $in: ["todo", "in_progress", "review", "done"],
        },
      },
    },

    {
      $lookup: {
        from: "projects",
        localField: "projectId",
        foreignField: "_id",
        as: "project",
      },
    },

    {
      $unwind: {
        path: "$project",
        preserveNullAndEmptyArrays: true,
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
      $unwind: {
        path: "$assignee",
        preserveNullAndEmptyArrays: true,
      },
    },

    {
      $lookup: {
        from: "users",
        localField: "createdById",
        foreignField: "_id",
        as: "creator",
      },
    },

    {
      $unwind: {
        path: "$creator",
        preserveNullAndEmptyArrays: true,
      },
    },

    {
      $addFields: {
        checklistTotal: {
          $size: "$checklist",
        },

        checklistCompleted: {
          $size: {
            $filter: {
              input: "$checklist",
              as: "item",
              cond: {
                $eq: ["$$item.completed", true],
              },
            },
          },
        },

        isOverdue: {
          $and: [
            {
              $ne: ["$dueDate", null],
            },
            {
              $lt: ["$dueDate", "$$NOW"],
            },
            {
              $ne: ["$status", "done"],
            },
          ],
        },
      },
    },

    {
      $project: {
        _id: 0,
        taskTitle: "$title",
        taskStatus: "$status",
        priority: 1,
        tags: 1,
        dueDate: 1,
        projectTitle: "$project.title",
        projectStatus: "$project.status",
        assigneeName: {
          $ifNull: ["$assignee.name", "Виконавця не призначено"],
        },
        creatorName: "$creator.name",
        checklistTotal: 1,
        checklistCompleted: 1,
        isOverdue: 1,
      },
    },

    {
      $sort: {
        dueDate: 1,
        priority: 1,
      },
    },
  ])
  .toArray();

printjson(tasksWithDetails);

// =====================================================
// 2. GET /projects/{id}/details
// Проєкт, власник, учасники та статистика завдань
// =====================================================

print("\n2. GET /projects/{id}/details");
print("Повна інформація про проєкт:");

const projectDetails = db.projects
  .aggregate([
    {
      $match: {
        _id: mainProject._id,
      },
    },

    {
      $lookup: {
        from: "users",
        localField: "ownerId",
        foreignField: "_id",
        as: "owner",
      },
    },

    {
      $unwind: {
        path: "$owner",
        preserveNullAndEmptyArrays: true,
      },
    },

    {
      $lookup: {
        from: "users",
        localField: "memberIds",
        foreignField: "_id",
        as: "members",
      },
    },

    {
      $lookup: {
        from: "tasks",
        localField: "_id",
        foreignField: "projectId",
        as: "tasks",
      },
    },

    {
      $addFields: {
        membersCount: {
          $size: "$members",
        },

        tasksCount: {
          $size: "$tasks",
        },

        completedTasksCount: {
          $size: {
            $filter: {
              input: "$tasks",
              as: "task",
              cond: {
                $eq: ["$$task.status", "done"],
              },
            },
          },
        },
      },
    },

    {
      $addFields: {
        progressPercent: {
          $cond: [
            {
              $eq: ["$tasksCount", 0],
            },
            0,
            {
              $round: [
                {
                  $multiply: [
                    {
                      $divide: ["$completedTasksCount", "$tasksCount"],
                    },
                    100,
                  ],
                },
                2,
              ],
            },
          ],
        },
      },
    },

    {
      $project: {
        _id: 0,
        title: 1,
        description: 1,
        status: 1,
        createdAt: 1,
        dueDate: 1,

        owner: {
          name: "$owner.name",
          email: "$owner.email",
          role: "$owner.role",
        },

        members: {
          $map: {
            input: "$members",
            as: "member",
            in: {
              name: "$$member.name",
              email: "$$member.email",
              role: "$$member.role",
            },
          },
        },

        membersCount: 1,
        tasksCount: 1,
        completedTasksCount: 1,
        progressPercent: 1,
      },
    },
  ])
  .toArray();

printjson(projectDetails);

// =====================================================
// 3. GET /tasks/statistics
// Групування завдань за статусами
// =====================================================

print("\n3. GET /tasks/statistics");
print("Статистика завдань за статусами:");

const taskStatistics = db.tasks
  .aggregate([
    {
      $sort: {
        createdAt: 1,
      },
    },

    {
      $group: {
        _id: "$status",

        tasksCount: {
          $sum: 1,
        },

        priorities: {
          $addToSet: "$priority",
        },

        taskTitles: {
          $push: "$title",
        },

        earliestCreatedAt: {
          $min: "$createdAt",
        },

        latestCreatedAt: {
          $max: "$createdAt",
        },

        firstTask: {
          $first: "$title",
        },

        lastTask: {
          $last: "$title",
        },
      },
    },

    {
      $project: {
        _id: 0,
        status: "$_id",
        tasksCount: 1,
        priorities: 1,
        taskTitles: 1,
        earliestCreatedAt: 1,
        latestCreatedAt: 1,
        firstTask: 1,
        lastTask: 1,
      },
    },

    {
      $sort: {
        tasksCount: -1,
        status: 1,
      },
    },
  ])
  .toArray();

printjson(taskStatistics);

// =====================================================
// 4. GET /tags/statistics
// Розгортання масиву тегів через $unwind
// =====================================================

print("\n4. GET /tags/statistics");
print("Найчастіше використані теги:");

const tagStatistics = db.tasks
  .aggregate([
    {
      $unwind: {
        path: "$tags",
        preserveNullAndEmptyArrays: false,
      },
    },

    {
      $group: {
        _id: "$tags",

        usageCount: {
          $sum: 1,
        },

        tasks: {
          $addToSet: "$title",
        },
      },
    },

    {
      $project: {
        _id: 0,
        tag: "$_id",
        usageCount: 1,
        tasks: 1,
      },
    },

    {
      $sort: {
        usageCount: -1,
        tag: 1,
      },
    },

    {
      $limit: 10,
    },
  ])
  .toArray();

printjson(tagStatistics);

// =====================================================
// 5. GET /users/workload
// Користувачі та кількість призначених завдань
// =====================================================

print("\n5. GET /users/workload");
print("Завантаженість користувачів:");

const usersWorkload = db.users
  .aggregate([
    {
      $lookup: {
        from: "tasks",
        localField: "_id",
        foreignField: "assigneeId",
        as: "assignedTasks",
      },
    },

    {
      $addFields: {
        totalAssignedTasks: {
          $size: "$assignedTasks",
        },

        completedTasks: {
          $size: {
            $filter: {
              input: "$assignedTasks",
              as: "task",
              cond: {
                $eq: ["$$task.status", "done"],
              },
            },
          },
        },

        activeTasks: {
          $size: {
            $filter: {
              input: "$assignedTasks",
              as: "task",
              cond: {
                $in: ["$$task.status", ["todo", "in_progress", "review"]],
              },
            },
          },
        },
      },
    },

    {
      $project: {
        _id: 0,
        name: 1,
        email: 1,
        role: 1,
        totalAssignedTasks: 1,
        completedTasks: 1,
        activeTasks: 1,
      },
    },

    {
      $sort: {
        totalAssignedTasks: -1,
        name: 1,
      },
    },
  ])
  .toArray();

printjson(usersWorkload);

// =====================================================
// 6. Підрахунок кількості активних завдань через $count
// =====================================================

print("\n6. Підрахунок активних завдань через $count:");

const activeTasksCount = db.tasks
  .aggregate([
    {
      $match: {
        status: {
          $in: ["todo", "in_progress", "review"],
        },
      },
    },

    {
      $count: "activeTasksCount",
    },
  ])
  .toArray();

printjson(activeTasksCount);

print("\n========================================");
print("$match виконано успішно.");
print("$lookup виконано успішно.");
print("$unwind виконано успішно.");
print("$addFields виконано успішно.");
print("$group виконано успішно.");
print("$project виконано успішно.");
print("$sort і $limit виконано успішно.");
print("$count виконано успішно.");
print("Aggregation Pipeline виконано успішно.");
print("========================================");

})();

// =====================================================
// 2_facet_pagination.js
// =====================================================
(function () {
db = db.getSiblingDB("task_manager_db");

print("Поточна база даних: " + db.getName());

// Перевірка колекції
if (!db.getCollectionNames().includes("tasks")) {
  throw new Error(
    "Колекція tasks не знайдена. Спочатку виконайте лабораторну роботу №1."
  );
}

print("\n========================================");
print("ПАГІНАЦІЯ ЧЕРЕЗ $facet");
print("========================================");

// =====================================================
// ФУНКЦІЯ ОТРИМАННЯ СТОРІНКИ ЗАВДАНЬ
// =====================================================

function getTasksPage(page, pageSize, filter) {
  const skipDocuments = (page - 1) * pageSize;

  return db.tasks
    .aggregate([
      // $match розміщується перед $facet
      {
        $match: filter,
      },

      {
        $facet: {
          // Гілка з документами поточної сторінки
          data: [
            {
              $sort: {
                dueDate: 1,
                createdAt: -1,
              },
            },

            {
              $skip: skipDocuments,
            },

            {
              $limit: pageSize,
            },

            {
              $lookup: {
                from: "projects",
                localField: "projectId",
                foreignField: "_id",
                as: "project",
              },
            },

            {
              $unwind: {
                path: "$project",
                preserveNullAndEmptyArrays: true,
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
              $unwind: {
                path: "$assignee",
                preserveNullAndEmptyArrays: true,
              },
            },

            {
              $addFields: {
                checklistTotal: {
                  $size: "$checklist",
                },

                checklistCompleted: {
                  $size: {
                    $filter: {
                      input: "$checklist",
                      as: "item",
                      cond: {
                        $eq: ["$$item.completed", true],
                      },
                    },
                  },
                },
              },
            },

            {
              $project: {
                _id: 1,
                title: 1,
                status: 1,
                priority: 1,
                tags: 1,
                dueDate: 1,
                createdAt: 1,

                projectTitle: {
                  $ifNull: ["$project.title", "Проєкт не знайдено"],
                },

                assigneeName: {
                  $ifNull: ["$assignee.name", "Виконавця не призначено"],
                },

                checklistTotal: 1,
                checklistCompleted: 1,
              },
            },
          ],

          // Гілка з загальною кількістю документів
          total: [
            {
              $count: "count",
            },
          ],

          // Додаткова статистика за статусами
          statusStatistics: [
            {
              $group: {
                _id: "$status",
                count: {
                  $sum: 1,
                },
              },
            },

            {
              $project: {
                _id: 0,
                status: "$_id",
                count: 1,
              },
            },

            {
              $sort: {
                count: -1,
                status: 1,
              },
            },
          ],
        },
      },

      // Перетворення масиву total у звичайне число
      {
        $addFields: {
          totalCount: {
            $ifNull: [
              {
                $arrayElemAt: ["$total.count", 0],
              },
              0,
            ],
          },

          page: page,

          pageSize: pageSize,
        },
      },

      // Обчислення загальної кількості сторінок
      {
        $addFields: {
          totalPages: {
            $ceil: {
              $divide: ["$totalCount", "$pageSize"],
            },
          },
        },
      },

      {
        $project: {
          _id: 0,
          data: 1,
          totalCount: 1,
          page: 1,
          pageSize: 1,
          totalPages: 1,
          statusStatistics: 1,
        },
      },
    ])
    .toArray();
}

// =====================================================
// 1. GET /tasks?page=1&limit=3
// =====================================================

print("\n1. GET /tasks?page=1&limit=3");

const firstPage = getTasksPage(1, 3, {
  status: {
    $in: ["todo", "in_progress", "review", "done"],
  },
});

printjson(firstPage);

// =====================================================
// 2. GET /tasks?page=2&limit=3
// =====================================================

print("\n2. GET /tasks?page=2&limit=3");

const secondPage = getTasksPage(2, 3, {
  status: {
    $in: ["todo", "in_progress", "review", "done"],
  },
});

printjson(secondPage);

// =====================================================
// 3. GET /tasks З ДОДАТКОВИМИ ФІЛЬТРАМИ
// =====================================================

print("\n3. GET /tasks?page=1&limit=3&priority=high,critical");

const filteredPage = getTasksPage(1, 3, {
  priority: {
    $in: ["high", "critical"],
  },

  dueDate: {
    $type: "date",
  },

  tags: {
    $exists: true,
  },
});

printjson(filteredPage);

// =====================================================
// 4. ПЕРЕВІРКА МЕТАДАНИХ ПАГІНАЦІЇ
// =====================================================

print("\n4. Перевірка метаданих пагінації:");

if (firstPage.length > 0) {
  print("Поточна сторінка: " + firstPage[0].page);

  print("Розмір сторінки: " + firstPage[0].pageSize);

  print("Загальна кількість документів: " + firstPage[0].totalCount);

  print("Загальна кількість сторінок: " + firstPage[0].totalPages);

  print("Документів на поточній сторінці: " + firstPage[0].data.length);
}

// =====================================================
// 5. ПАГІНАЦІЯ ПРОЄКТІВ ЧЕРЕЗ $facet
// =====================================================

print("\n5. GET /projects?page=1&limit=2");

const projectPage = 1;
const projectPageSize = 2;
const projectSkip = (projectPage - 1) * projectPageSize;

const projectsPagination = db.projects
  .aggregate([
    {
      $match: {
        status: {
          $in: ["planning", "active", "completed", "archived"],
        },
      },
    },

    {
      $facet: {
        data: [
          {
            $sort: {
              createdAt: -1,
            },
          },

          {
            $skip: projectSkip,
          },

          {
            $limit: projectPageSize,
          },

          {
            $lookup: {
              from: "users",
              localField: "ownerId",
              foreignField: "_id",
              as: "owner",
            },
          },

          {
            $unwind: {
              path: "$owner",
              preserveNullAndEmptyArrays: true,
            },
          },

          {
            $lookup: {
              from: "tasks",
              localField: "_id",
              foreignField: "projectId",
              as: "tasks",
            },
          },

          {
            $addFields: {
              tasksCount: {
                $size: "$tasks",
              },

              membersCount: {
                $size: "$memberIds",
              },
            },
          },

          {
            $project: {
              _id: 1,
              title: 1,
              status: 1,
              createdAt: 1,
              dueDate: 1,
              tasksCount: 1,
              membersCount: 1,

              ownerName: {
                $ifNull: ["$owner.name", "Власника не знайдено"],
              },
            },
          },
        ],

        total: [
          {
            $count: "count",
          },
        ],
      },
    },

    {
      $addFields: {
        totalCount: {
          $ifNull: [
            {
              $arrayElemAt: ["$total.count", 0],
            },
            0,
          ],
        },

        page: projectPage,

        pageSize: projectPageSize,
      },
    },

    {
      $addFields: {
        totalPages: {
          $ceil: {
            $divide: ["$totalCount", "$pageSize"],
          },
        },
      },
    },

    {
      $project: {
        _id: 0,
        data: 1,
        totalCount: 1,
        page: 1,
        pageSize: 1,
        totalPages: 1,
      },
    },
  ])
  .toArray();

printjson(projectsPagination);

// =====================================================
// ПІДСУМОК
// =====================================================

print("\n========================================");
print("$match перед $facet використано.");
print("$facet виконано успішно.");
print("$sort виконано успішно.");
print("$skip виконано успішно.");
print("$limit виконано успішно.");
print("$count виконано в окремій гілці $facet.");
print("$lookup усередині гілки data виконано.");
print("Дані та загальна кількість отримані одним запитом.");
print("Пагінацію виконано успішно.");
print("========================================");

})();

// =====================================================
// 3_indexes_explain.js
// =====================================================
(function () {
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

})();

// =====================================================
// 4_text_search.js
// =====================================================
(function () {
db = db.getSiblingDB("task_manager_db");

print("Поточна база даних: " + db.getName());

const requiredCollections = ["projects", "tasks"];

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
print("ПОВНОТЕКСТОВИЙ ПОШУК ЧЕРЕЗ $text");
print("========================================");

// =====================================================
// ДОПОМІЖНА ФУНКЦІЯ ПОШУКУ ТЕКСТОВОГО ІНДЕКСУ
// =====================================================

function findTextIndex(collection) {
  return collection.getIndexes().find((index) => {
    return (
      index.key._fts === "text" || Object.values(index.key).includes("text")
    );
  });
}

// =====================================================
// 1. ВИДАЛЕННЯ СТАРИХ ТЕКСТОВИХ ІНДЕКСІВ
// =====================================================

print("\n1. Перевірка старих текстових індексів...");

const oldTasksTextIndex = findTextIndex(db.tasks);

if (oldTasksTextIndex) {
  print("Знайдено текстовий індекс tasks: " + oldTasksTextIndex.name);

  printjson(db.tasks.dropIndex(oldTasksTextIndex.name));
}

const oldProjectsTextIndex = findTextIndex(db.projects);

if (oldProjectsTextIndex) {
  print("Знайдено текстовий індекс projects: " + oldProjectsTextIndex.name);

  printjson(db.projects.dropIndex(oldProjectsTextIndex.name));
}

// =====================================================
// 2. ТЕКСТОВИЙ ІНДЕКС ДЛЯ TASKS
// =====================================================

print("\n2. Створення текстового індексу tasks...");

const tasksTextIndexName = db.tasks.createIndex(
  {
    title: "text",
    description: "text",
    tags: "text",
  },
  {
    name: "lab3_tasks_text_index",

    weights: {
      title: 10,
      tags: 5,
      description: 1,
    },

    default_language: "none",
  }
);

print("Створено індекс: " + tasksTextIndexName);

// =====================================================
// 3. ТЕКСТОВИЙ ІНДЕКС ДЛЯ PROJECTS
// =====================================================

print("\n3. Створення текстового індексу projects...");

const projectsTextIndexName = db.projects.createIndex(
  {
    title: "text",
    description: "text",
  },
  {
    name: "lab3_projects_text_index",

    weights: {
      title: 10,
      description: 2,
    },

    default_language: "none",
  }
);

print("Створено індекс: " + projectsTextIndexName);

// =====================================================
// 4. ПЕРЕГЛЯД ТЕКСТОВИХ ІНДЕКСІВ
// =====================================================

print("\n4. Індекси колекції tasks:");

printjson(db.tasks.getIndexes());

print("\nІндекси колекції projects:");

printjson(db.projects.getIndexes());

// =====================================================
// 5. GET /search?q=mongodb
// ЗВИЧАЙНИЙ ПОШУК ЧЕРЕЗ find()
// =====================================================

print("\n5. GET /search?q=mongodb");
print("Пошук завдань за словом mongodb:");

const mongodbSearch = db.tasks
  .find(
    {
      $text: {
        $search: "mongodb",
      },
    },
    {
      title: 1,
      description: 1,
      tags: 1,

      score: {
        $meta: "textScore",
      },
    }
  )
  .sort({
    score: {
      $meta: "textScore",
    },
  })
  .toArray();

printjson(mongodbSearch);

// =====================================================
// 6. ПОШУК ЗА ТОЧНОЮ ФРАЗОЮ
// =====================================================

print('\n6. Пошук за точною фразою "структуру бази даних":');

const exactPhraseSearch = db.tasks
  .find(
    {
      $text: {
        $search: '"структуру бази даних"',
      },
    },
    {
      title: 1,
      description: 1,

      score: {
        $meta: "textScore",
      },
    }
  )
  .sort({
    score: {
      $meta: "textScore",
    },
  })
  .toArray();

printjson(exactPhraseSearch);

// =====================================================
// 7. ПОШУК ІЗ ВИКЛЮЧЕННЯМ СЛОВА
// =====================================================

print("\n7. Пошук слова система з виключенням слова помилок:");

const excludedWordSearch = db.projects
  .find(
    {
      $text: {
        $search: "система -помилок",
      },
    },
    {
      title: 1,
      description: 1,

      score: {
        $meta: "textScore",
      },
    }
  )
  .sort({
    score: {
      $meta: "textScore",
    },
  })
  .toArray();

printjson(excludedWordSearch);

// =====================================================
// 8. ПОШУК ЗА ТЕГАМИ
// Текстовий індекс підтримує масиви рядків
// =====================================================

print("\n8. Пошук завдань за тегом frontend:");

const tagsSearch = db.tasks
  .find(
    {
      $text: {
        $search: "frontend",
      },
    },
    {
      title: 1,
      tags: 1,

      score: {
        $meta: "textScore",
      },
    }
  )
  .sort({
    score: {
      $meta: "textScore",
    },
  })
  .toArray();

printjson(tagsSearch);

// =====================================================
// 9. ENDPOINT /search З AGGREGATION І ПАГІНАЦІЄЮ
// $match із $text повинен бути першим етапом
// =====================================================

function searchTasks(searchText, page, pageSize) {
  const skipDocuments = (page - 1) * pageSize;

  return db.tasks
    .aggregate([
      // $match із $text обов'язково перший
      {
        $match: {
          $text: {
            $search: searchText,
          },
        },
      },

      {
        $addFields: {
          searchScore: {
            $meta: "textScore",
          },
        },
      },

      {
        $facet: {
          data: [
            {
              $sort: {
                searchScore: -1,
                createdAt: -1,
              },
            },

            {
              $skip: skipDocuments,
            },

            {
              $limit: pageSize,
            },

            {
              $lookup: {
                from: "projects",
                localField: "projectId",
                foreignField: "_id",
                as: "project",
              },
            },

            {
              $unwind: {
                path: "$project",
                preserveNullAndEmptyArrays: true,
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
              $unwind: {
                path: "$assignee",
                preserveNullAndEmptyArrays: true,
              },
            },

            {
              $project: {
                _id: 0,
                title: 1,
                description: 1,
                tags: 1,
                status: 1,
                priority: 1,
                searchScore: 1,

                projectTitle: {
                  $ifNull: ["$project.title", "Проєкт не знайдено"],
                },

                assigneeName: {
                  $ifNull: ["$assignee.name", "Виконавця не призначено"],
                },
              },
            },
          ],

          total: [
            {
              $count: "count",
            },
          ],
        },
      },

      {
        $addFields: {
          totalCount: {
            $ifNull: [
              {
                $arrayElemAt: ["$total.count", 0],
              },
              0,
            ],
          },

          page: page,

          pageSize: pageSize,
        },
      },

      {
        $addFields: {
          totalPages: {
            $ceil: {
              $divide: ["$totalCount", "$pageSize"],
            },
          },
        },
      },

      {
        $project: {
          _id: 0,
          data: 1,
          totalCount: 1,
          page: 1,
          pageSize: 1,
          totalPages: 1,
        },
      },
    ])
    .toArray();
}

// =====================================================
// 10. GET /search?q=завдання&page=1&limit=5
// =====================================================

print("\n9. GET /search?q=завдання&page=1&limit=5");

const searchEndpointResult = searchTasks("завдання", 1, 5);

printjson(searchEndpointResult);

// =====================================================
// 11. GET /search?q=тестове&page=1&limit=3
// =====================================================

print("\n10. GET /search?q=тестове&page=1&limit=3");

const secondSearchEndpointResult = searchTasks("тестове", 1, 3);

printjson(secondSearchEndpointResult);

// =====================================================
// 12. EXPLAIN ДЛЯ ПОВНОТЕКСТОВОГО ПОШУКУ
// =====================================================

print("\n11. Explain повнотекстового пошуку:");

const textSearchExplain = db.tasks
  .find({
    $text: {
      $search: "mongodb",
    },
  })
  .explain("executionStats");

printjson({
  nReturned: textSearchExplain.executionStats.nReturned,

  totalDocsExamined: textSearchExplain.executionStats.totalDocsExamined,

  totalKeysExamined: textSearchExplain.executionStats.totalKeysExamined,

  executionTimeMillis: textSearchExplain.executionStats.executionTimeMillis,

  indexName: "lab3_tasks_text_index",
});

// =====================================================
// 13. ПЕРЕВІРКА КІЛЬКОСТІ ТЕКСТОВИХ ІНДЕКСІВ
// =====================================================

print("\n12. Кількість текстових індексів у tasks:");

const tasksTextIndexesCount = db.tasks.getIndexes().filter((index) => {
  return index.key._fts === "text" || Object.values(index.key).includes("text");
}).length;

print(tasksTextIndexesCount);

print(
  "У колекції tasks використовується один текстовий індекс, який охоплює кілька полів."
);

// =====================================================
// ПІДСУМОК
// =====================================================

print("\n========================================");
print("Текстовий індекс tasks створено.");
print("Текстовий індекс projects створено.");
print("$text через find виконано.");
print("Пошук точної фрази виконано.");
print("Виключення слова з пошуку виконано.");
print("Пошук у масиві tags виконано.");
print("$text у Aggregation Pipeline виконано.");
print("$match із $text розміщено першим.");
print("Сортування за textScore виконано.");
print("Endpoint /search реалізовано.");
print("========================================");

})();

// =====================================================
// 5_additional_examples.js
// =====================================================
(function () {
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
print("ДОДАТКОВІ ПРИКЛАДИ AGGREGATION ТА ІНДЕКСІВ");
print("========================================");

// =====================================================
// 1. $avg, $min, $max, $sum
// =====================================================

print("\n1. Статистика завдань за пріоритетом:");

const priorityStatistics = db.tasks
  .aggregate([
    {
      $addFields: {
        checklistItemsCount: {
          $size: "$checklist",
        },
      },
    },

    {
      $group: {
        _id: "$priority",

        tasksCount: {
          $sum: 1,
        },

        averageChecklistSize: {
          $avg: "$checklistItemsCount",
        },

        minimumChecklistSize: {
          $min: "$checklistItemsCount",
        },

        maximumChecklistSize: {
          $max: "$checklistItemsCount",
        },

        earliestDueDate: {
          $min: "$dueDate",
        },

        latestDueDate: {
          $max: "$dueDate",
        },
      },
    },

    {
      $project: {
        _id: 0,
        priority: "$_id",
        tasksCount: 1,

        averageChecklistSize: {
          $round: ["$averageChecklistSize", 2],
        },

        minimumChecklistSize: 1,
        maximumChecklistSize: 1,
        earliestDueDate: 1,
        latestDueDate: 1,
      },
    },

    {
      $sort: {
        tasksCount: -1,
        priority: 1,
      },
    },
  ])
  .toArray();

printjson(priorityStatistics);

// =====================================================
// 2. ГРУПУВАННЯ ЗА ДЕКІЛЬКОМА ПОЛЯМИ
// =====================================================

print("\n2. Групування за status і priority:");

const multipleFieldsGrouping = db.tasks
  .aggregate([
    {
      $group: {
        _id: {
          status: "$status",
          priority: "$priority",
        },

        tasksCount: {
          $sum: 1,
        },

        taskTitles: {
          $push: "$title",
        },
      },
    },

    {
      $project: {
        _id: 0,
        status: "$_id.status",
        priority: "$_id.priority",
        tasksCount: 1,
        taskTitles: 1,
      },
    },

    {
      $sort: {
        status: 1,
        priority: 1,
      },
    },
  ])
  .toArray();

printjson(multipleFieldsGrouping);

// =====================================================
// 3. _id: null
// ЗАГАЛЬНА СТАТИСТИКА ВСІХ ЗАВДАНЬ
// =====================================================

print("\n3. Групування всіх документів через _id: null:");

const totalTaskStatistics = db.tasks
  .aggregate([
    {
      $addFields: {
        checklistItemsCount: {
          $size: "$checklist",
        },
      },
    },

    {
      $group: {
        _id: null,

        totalTasks: {
          $sum: 1,
        },

        averageChecklistItems: {
          $avg: "$checklistItemsCount",
        },

        minimumChecklistItems: {
          $min: "$checklistItemsCount",
        },

        maximumChecklistItems: {
          $max: "$checklistItemsCount",
        },

        uniqueStatuses: {
          $addToSet: "$status",
        },

        uniquePriorities: {
          $addToSet: "$priority",
        },
      },
    },

    {
      $project: {
        _id: 0,
        totalTasks: 1,

        averageChecklistItems: {
          $round: ["$averageChecklistItems", 2],
        },

        minimumChecklistItems: 1,
        maximumChecklistItems: 1,
        uniqueStatuses: 1,
        uniquePriorities: 1,
      },
    },
  ])
  .toArray();

printjson(totalTaskStatistics);

// =====================================================
// 4. ОБЧИСЛЮВАНЕ ПОЛЕ В $project
// =====================================================

print("\n4. Обчислювані поля у $project:");

const calculatedFields = db.tasks
  .aggregate([
    {
      $project: {
        _id: 0,
        title: 1,
        status: 1,

        checklistTotal: {
          $size: "$checklist",
        },

        checklistCompleted: {
          $size: {
            $filter: {
              input: "$checklist",
              as: "item",
              cond: {
                $eq: ["$$item.completed", true],
              },
            },
          },
        },

        titleWithStatus: {
          $concat: ["$title", " — ", "$status"],
        },

        priorityWeight: {
          $switch: {
            branches: [
              {
                case: {
                  $eq: ["$priority", "low"],
                },
                then: 1,
              },
              {
                case: {
                  $eq: ["$priority", "medium"],
                },
                then: 2,
              },
              {
                case: {
                  $eq: ["$priority", "high"],
                },
                then: 3,
              },
              {
                case: {
                  $eq: ["$priority", "critical"],
                },
                then: 4,
              },
            ],
            default: 0,
          },
        },
      },
    },

    {
      $sort: {
        priorityWeight: -1,
        title: 1,
      },
    },

    {
      $limit: 5,
    },
  ])
  .toArray();

printjson(calculatedFields);

// =====================================================
// 5. $unwind З preserveNullAndEmptyArrays
// =====================================================

print("\n5. $unwind із preserveNullAndEmptyArrays:");

const unwindExample = db.tasks
  .aggregate([
    {
      $unwind: {
        path: "$tags",
        preserveNullAndEmptyArrays: true,
      },
    },

    {
      $project: {
        _id: 0,
        title: 1,
        tag: {
          $ifNull: ["$tags", "Теги відсутні"],
        },
      },
    },

    {
      $sort: {
        title: 1,
        tag: 1,
      },
    },

    {
      $limit: 12,
    },
  ])
  .toArray();

printjson(unwindExample);

// =====================================================
// 6. СТВОРЕННЯ ТИМЧАСОВОЇ ГЕОКОЛЕКЦІЇ
// =====================================================

print("\n6. Створення колекції lab3_geo_places...");

if (db.getCollectionNames().includes("lab3_geo_places")) {
  db.lab3_geo_places.drop();

  print("Стару колекцію lab3_geo_places видалено.");
}

printjson(db.createCollection("lab3_geo_places"));

// Координати використовуються як демонстраційні точки
// у форматі [довгота, широта]

printjson(
  db.lab3_geo_places.insertMany([
    {
      name: "Центр міста",
      category: "center",

      location: {
        type: "Point",
        coordinates: [22.2879, 48.6208],
      },

      createdAt: new Date(),
    },

    {
      name: "Університет",
      category: "education",

      location: {
        type: "Point",
        coordinates: [22.3015, 48.634],
      },

      createdAt: new Date(),
    },

    {
      name: "Міський парк",
      category: "park",

      location: {
        type: "Point",
        coordinates: [22.27, 48.6155],
      },

      createdAt: new Date(),
    },

    {
      name: "Залізничний вокзал",
      category: "transport",

      location: {
        type: "Point",
        coordinates: [22.299, 48.6075],
      },

      createdAt: new Date(),
    },
  ])
);

print("Додано географічних об'єктів: " + db.lab3_geo_places.countDocuments({}));

// =====================================================
// 7. СТВОРЕННЯ ІНДЕКСУ 2dsphere
// =====================================================

print("\n7. Створення індексу 2dsphere...");

const geoIndexName = db.lab3_geo_places.createIndex(
  {
    location: "2dsphere",
  },
  {
    name: "lab3_location_2dsphere_index",
  }
);

print("Створено геопросторовий індекс: " + geoIndexName);

print("\nІндекси геоколекції:");

printjson(db.lab3_geo_places.getIndexes());

// =====================================================
// 8. ПОШУК ЧЕРЕЗ $near
// =====================================================

print("\n8. Пошук найближчих місць через $near:");

const nearbyPlaces = db.lab3_geo_places
  .find(
    {
      location: {
        $near: {
          $geometry: {
            type: "Point",
            coordinates: [22.2879, 48.6208],
          },

          $maxDistance: 3000,
        },
      },
    },
    {
      _id: 0,
      name: 1,
      category: 1,
      location: 1,
    }
  )
  .toArray();

printjson(nearbyPlaces);

// =====================================================
// 9. AGGREGATION ЧЕРЕЗ $geoNear
// $geoNear ПОВИНЕН БУТИ ПЕРШИМ STAGE
// =====================================================

print("\n9. Aggregation через $geoNear:");

const geoNearResult = db.lab3_geo_places
  .aggregate([
    {
      $geoNear: {
        near: {
          type: "Point",
          coordinates: [22.2879, 48.6208],
        },

        distanceField: "distanceInMeters",

        maxDistance: 5000,

        spherical: true,

        key: "location",
      },
    },

    {
      $project: {
        _id: 0,
        name: 1,
        category: 1,

        distanceInMeters: {
          $round: ["$distanceInMeters", 2],
        },
      },
    },

    {
      $sort: {
        distanceInMeters: 1,
      },
    },
  ])
  .toArray();

printjson(geoNearResult);

// =====================================================
// 10. ДОДАТКОВІ ІНДЕКСИ
// =====================================================

print("\n10. Створення додаткових індексів:");

printjson(
  db.lab3_geo_places.createIndex(
    {
      category: 1,
    },
    {
      name: "lab3_geo_category_index",
    }
  )
);

printjson(
  db.lab3_geo_places.createIndex(
    {
      createdAt: -1,
    },
    {
      name: "lab3_geo_created_at_index",
    }
  )
);

print("\nІндекси перед dropIndexes:");

printjson(db.lab3_geo_places.getIndexes());

// =====================================================
// 11. dropIndexes()
// Видаляє всі індекси, крім _id
// =====================================================

print("\n11. Демонстрація dropIndexes():");

printjson(db.lab3_geo_places.dropIndexes());

print("\nІндекси після dropIndexes:");

printjson(db.lab3_geo_places.getIndexes());

// =====================================================
// 12. ВИДАЛЕННЯ ТИМЧАСОВОЇ КОЛЕКЦІЇ
// =====================================================

print("\n12. Видалення тимчасової геоколекції:");

printjson(db.lab3_geo_places.drop());

// =====================================================
// 13. АНАЛІЗ РЕКОМЕНДАЦІЙ PIPELINE
// =====================================================

print("\n13. Аналіз рекомендацій побудови pipeline:");

print("- $match у попередніх pipeline розміщено перед $lookup і $facet.");

print("- $lookup виконується після початкової фільтрації документів.");

print(
  "- $project використовується наприкінці pipeline для формування відповіді."
);

print(
  "- $unwind розміщується перед $group, коли потрібно працювати з окремими елементами масиву."
);

print("- $facet використовується після $match.");

print("- У складених індексах враховано порядок Equality, Sort, Range.");

print("- $geoNear розміщено першим етапом геопросторового pipeline.");

// =====================================================
// ПІДСУМОК
// =====================================================

print("\n========================================");
print("$avg виконано успішно.");
print("$min виконано успішно.");
print("$max виконано успішно.");
print("Групування за декількома полями виконано.");
print("Групування з _id: null виконано.");
print("Обчислювані поля в $project створено.");
print("$unwind з preserveNullAndEmptyArrays виконано.");
print("Індекс 2dsphere створено.");
print("$near виконано успішно.");
print("$geoNear виконано успішно.");
print("getIndexes виконано.");
print("dropIndexes виконано.");
print("Рекомендації pipeline проаналізовано.");
print("========================================");

})();

