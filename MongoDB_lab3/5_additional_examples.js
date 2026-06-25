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
