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
