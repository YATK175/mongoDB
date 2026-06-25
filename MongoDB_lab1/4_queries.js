db = db.getSiblingDB("task_manager_db");

print("Поточна база даних: " + db.getName());

// =====================================================
// 1. ПЕРЕВІРКА КІЛЬКОСТІ ДОКУМЕНТІВ
// =====================================================

print("\n1. Кількість документів:");

print("Користувачів: " + db.users.countDocuments({}));
print("Проєктів: " + db.projects.countDocuments({}));
print("Завдань: " + db.tasks.countDocuments({}));

// =====================================================
// 2. ВИВЕДЕННЯ ВСІХ КОРИСТУВАЧІВ
// =====================================================

print("\n2. Список користувачів:");

printjson(
  db.users
    .find(
      {},
      {
        name: 1,
        email: 1,
        role: 1,
      }
    )
    .sort({ name: 1 })
    .toArray()
);

// =====================================================
// 3. ПОШУК АКТИВНИХ ПРОЄКТІВ
// =====================================================

print("\n3. Активні проєкти:");

printjson(
  db.projects
    .find(
      { status: "active" },
      {
        title: 1,
        status: 1,
        dueDate: 1,
      }
    )
    .toArray()
);

// =====================================================
// 4. ПОШУК ЗАВДАНЬ ВИСОКОГО ПРІОРИТЕТУ
// =====================================================

print("\n4. Завдання з високим або критичним пріоритетом:");

printjson(
  db.tasks
    .find(
      {
        priority: {
          $in: ["high", "critical"],
        },
      },
      {
        title: 1,
        status: 1,
        priority: 1,
        dueDate: 1,
      }
    )
    .sort({ dueDate: 1 })
    .toArray()
);

// =====================================================
// 5. ПОШУК ЗАВДАНЬ ЗА СТАТУСОМ
// =====================================================

print("\n5. Завдання, які виконуються:");

printjson(
  db.tasks
    .find(
      { status: "in_progress" },
      {
        title: 1,
        priority: 1,
        assigneeId: 1,
      }
    )
    .toArray()
);

// =====================================================
// 6. ПОШУК ЗА ТЕГОМ У МАСИВІ
// =====================================================

print("\n6. Завдання з тегом frontend:");

printjson(
  db.tasks
    .find(
      { tags: "frontend" },
      {
        title: 1,
        tags: 1,
        status: 1,
      }
    )
    .toArray()
);

// =====================================================
// 7. ПОШУК У ВКЛАДЕНИХ ОБ'ЄКТАХ
// =====================================================

print("\n7. Завдання з невиконаними пунктами checklist:");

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
        title: 1,
        checklist: 1,
      }
    )
    .toArray()
);

// =====================================================
// 8. ОНОВЛЕННЯ ОДНОГО ЗАВДАННЯ
// =====================================================

print("\n8. Оновлення статусу завдання:");

const updateResult = db.tasks.updateOne(
  {
    title: "Додати фільтрацію помилок",
  },
  {
    $set: {
      status: "in_progress",
      updatedAt: new Date(),
    },
  }
);

printjson(updateResult);

print("\nОновлений документ:");

printjson(
  db.tasks.findOne(
    {
      title: "Додати фільтрацію помилок",
    },
    {
      title: 1,
      status: 1,
      updatedAt: 1,
    }
  )
);

// =====================================================
// 9. АГРЕГАЦІЯ: КІЛЬКІСТЬ ЗАВДАНЬ ЗА СТАТУСОМ
// =====================================================

print("\n9. Кількість завдань за статусом:");

printjson(
  db.tasks
    .aggregate([
      {
        $group: {
          _id: "$status",
          tasksCount: {
            $sum: 1,
          },
        },
      },
      {
        $sort: {
          tasksCount: -1,
        },
      },
    ])
    .toArray()
);

// =====================================================
// 10. LOOKUP: ЗАВДАННЯ РАЗОМ ІЗ НАЗВОЮ ПРОЄКТУ
// =====================================================

print("\n10. Завдання та їхні проєкти:");

printjson(
  db.tasks
    .aggregate([
      {
        $lookup: {
          from: "projects",
          localField: "projectId",
          foreignField: "_id",
          as: "project",
        },
      },
      {
        $unwind: "$project",
      },
      {
        $project: {
          _id: 0,
          taskTitle: "$title",
          taskStatus: "$status",
          priority: 1,
          projectTitle: "$project.title",
          projectStatus: "$project.status",
        },
      },
      {
        $sort: {
          projectTitle: 1,
          taskTitle: 1,
        },
      },
    ])
    .toArray()
);

// =====================================================
// 11. LOOKUP: ЗАВДАННЯ ТА ВИКОНАВЦІ
// =====================================================

print("\n11. Завдання та їхні виконавці:");

printjson(
  db.tasks
    .aggregate([
      {
        $match: {
          assigneeId: {
            $ne: null,
          },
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
        $unwind: "$assignee",
      },
      {
        $project: {
          _id: 0,
          taskTitle: "$title",
          status: 1,
          assigneeName: "$assignee.name",
          assigneeRole: "$assignee.role",
        },
      },
    ])
    .toArray()
);

// =====================================================
// 12. ПЕРЕВІРКА РОБОТИ ВАЛІДАЦІЇ
// =====================================================

print("\n12. Перевірка валідатора users:");

try {
  db.users.insertOne({
    name: "A",
    email: "wrong-email",
    role: "unknown",
    createdAt: "2026-06-24",
    extraField: "Зайве поле",
  });

  print("ПОМИЛКА: неправильний документ було додано");
} catch (error) {
  print("Валідатор працює правильно.");
  print("Неправильний документ було відхилено.");
}

print("\nУсі запити виконані успішно.");
