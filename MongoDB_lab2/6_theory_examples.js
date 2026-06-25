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
