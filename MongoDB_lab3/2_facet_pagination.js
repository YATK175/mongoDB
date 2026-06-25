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
