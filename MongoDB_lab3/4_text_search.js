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
