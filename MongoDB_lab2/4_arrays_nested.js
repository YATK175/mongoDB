db = db.getSiblingDB("task_manager_db");

print("Поточна база даних: " + db.getName());

print("\n========================================");
print("РОБОТА З МАСИВАМИ ТА ВКЛАДЕНИМИ ПОЛЯМИ");
print("========================================");

// =====================================================
// ПОШУК ТЕСТОВОГО ПРОЄКТУ І ЗАВДАННЯ
// =====================================================

const testProject = db.projects.findOne({
  title: "LAB2 POST Тестовий проєкт",
});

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
    "Тестове завдання не знайдено. Спочатку запустіть 2_post_requests.js і 3_put_patch_requests.js"
  );
}

print("\nТестове завдання знайдено:");

printjson({
  _id: testTask._id,
  title: testTask.title,
  tags: testTask.tags,
  checklist: testTask.checklist,
});

// =====================================================
// ВІДНОВЛЕННЯ ПОЧАТКОВОГО СТАНУ
// Для можливості повторного запуску файла
// =====================================================

print("\nВідновлення початкового стану масивів...");

printjson(
  db.tasks.updateOne(
    {
      _id: testTask._id,
    },
    {
      $set: {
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

        updatedAt: null,
      },
    }
  )
);

print("\nПочатковий стан:");

printjson(
  db.tasks.findOne(
    {
      _id: testTask._id,
    },
    {
      title: 1,
      tags: 1,
      checklist: 1,
    }
  )
);

// =====================================================
// 1. $push
// ДОДАВАННЯ ОДНОГО ЕЛЕМЕНТА В МАСИВ
// =====================================================

print("\n1. Оператор $push");
print("Додавання тега arrays...");

printjson(
  db.tasks.updateOne(
    {
      _id: testTask._id,
    },
    {
      $push: {
        tags: "arrays",
      },
    }
  )
);

printjson(
  db.tasks.findOne(
    {
      _id: testTask._id,
    },
    {
      title: 1,
      tags: 1,
    }
  )
);

// =====================================================
// 2. $push + $each
// ДОДАВАННЯ ДЕКІЛЬКОХ ЕЛЕМЕНТІВ
// =====================================================

print("\n2. Оператори $push і $each");
print("Додавання декількох тегів...");

printjson(
  db.tasks.updateOne(
    {
      _id: testTask._id,
    },
    {
      $push: {
        tags: {
          $each: ["nested", "update"],
        },
      },
    }
  )
);

printjson(
  db.tasks.findOne(
    {
      _id: testTask._id,
    },
    {
      title: 1,
      tags: 1,
    }
  )
);

// =====================================================
// 3. $addToSet
// УНИКНЕННЯ ДУБЛІКАТІВ
// =====================================================

print("\n3. Оператор $addToSet");
print("Спроба повторно додати тег mongodb...");

printjson(
  db.tasks.updateOne(
    {
      _id: testTask._id,
    },
    {
      $addToSet: {
        tags: "mongodb",
      },
    }
  )
);

print("Тег mongodb не дублюється, оскільки вже існує у масиві.");

printjson(
  db.tasks.findOne(
    {
      _id: testTask._id,
    },
    {
      title: 1,
      tags: 1,
    }
  )
);

// =====================================================
// 4. $addToSet + $each
// ДОДАВАННЯ ДЕКІЛЬКОХ УНІКАЛЬНИХ ЕЛЕМЕНТІВ
// =====================================================

print("\n4. Оператори $addToSet і $each");

printjson(
  db.tasks.updateOne(
    {
      _id: testTask._id,
    },
    {
      $addToSet: {
        tags: {
          $each: ["operators", "validation", "mongodb"],
        },
      },
    }
  )
);

printjson(
  db.tasks.findOne(
    {
      _id: testTask._id,
    },
    {
      title: 1,
      tags: 1,
    }
  )
);

// =====================================================
// 5. $pop
// ВИДАЛЕННЯ ОСТАННЬОГО ЕЛЕМЕНТА МАСИВУ
// =====================================================

print("\n5. Оператор $pop");
print("Видалення останнього тега...");

printjson(
  db.tasks.updateOne(
    {
      _id: testTask._id,
    },
    {
      $pop: {
        tags: 1,
      },
    }
  )
);

printjson(
  db.tasks.findOne(
    {
      _id: testTask._id,
    },
    {
      title: 1,
      tags: 1,
    }
  )
);

// =====================================================
// 6. $pull
// ВИДАЛЕННЯ КОНКРЕТНОГО ЕЛЕМЕНТА
// =====================================================

print("\n6. Оператор $pull");
print("Видалення тега update...");

printjson(
  db.tasks.updateOne(
    {
      _id: testTask._id,
    },
    {
      $pull: {
        tags: "update",
      },
    }
  )
);

printjson(
  db.tasks.findOne(
    {
      _id: testTask._id,
    },
    {
      title: 1,
      tags: 1,
    }
  )
);

// =====================================================
// 7. $push ДЛЯ МАСИВУ ВКЛАДЕНИХ ОБ'ЄКТІВ
// =====================================================

print("\n7. Додавання нового об'єкта до checklist...");

printjson(
  db.tasks.updateOne(
    {
      _id: testTask._id,
    },
    {
      $push: {
        checklist: {
          title: "Оформити скріншот результату",
          completed: false,
        },
      },
    }
  )
);

printjson(
  db.tasks.findOne(
    {
      _id: testTask._id,
    },
    {
      title: 1,
      checklist: 1,
    }
  )
);

// =====================================================
// 8. DOT NOTATION
// ОНОВЛЕННЯ ЕЛЕМЕНТА ЗА ЙОГО ІНДЕКСОМ
// =====================================================

print("\n8. Dot notation");
print("Оновлення першого елемента checklist...");

printjson(
  db.tasks.updateOne(
    {
      _id: testTask._id,
    },
    {
      $set: {
        "checklist.0.completed": false,
      },
    }
  )
);

printjson(
  db.tasks.findOne(
    {
      _id: testTask._id,
    },
    {
      title: 1,
      checklist: 1,
    }
  )
);

// =====================================================
// 9. ПОЗИЦІЙНИЙ ОПЕРАТОР $
// ОНОВЛЕННЯ ПЕРШОГО ЕЛЕМЕНТА, ЩО ВІДПОВІДАЄ УМОВІ
// =====================================================

print("\n9. Позиційний оператор $");
print("Оновлення пункту Перевірити нові дані...");

printjson(
  db.tasks.updateOne(
    {
      _id: testTask._id,
      "checklist.title": "Перевірити нові дані",
    },
    {
      $set: {
        "checklist.$.completed": true,
      },
    }
  )
);

printjson(
  db.tasks.findOne(
    {
      _id: testTask._id,
    },
    {
      title: 1,
      checklist: 1,
    }
  )
);

// =====================================================
// 10. ОПЕРАТОР $[]
// ОНОВЛЕННЯ ВСІХ ЕЛЕМЕНТІВ МАСИВУ
// =====================================================

print("\n10. Оператор $[]");
print("Встановлення completed = false для всіх пунктів...");

printjson(
  db.tasks.updateOne(
    {
      _id: testTask._id,
    },
    {
      $set: {
        "checklist.$[].completed": false,
      },
    }
  )
);

printjson(
  db.tasks.findOne(
    {
      _id: testTask._id,
    },
    {
      title: 1,
      checklist: 1,
    }
  )
);

// =====================================================
// 11. arrayFilters
// ОНОВЛЕННЯ ДЕКІЛЬКОХ ВИБРАНИХ ЕЛЕМЕНТІВ
// =====================================================

print("\n11. Опція arrayFilters");
print("Позначення вибраних пунктів як виконаних...");

printjson(
  db.tasks.updateOne(
    {
      _id: testTask._id,
    },
    {
      $set: {
        "checklist.$[item].completed": true,
      },
    },
    {
      arrayFilters: [
        {
          "item.title": {
            $in: ["Знайти завдання", "Повністю замінити документ"],
          },
        },
      ],
    }
  )
);

printjson(
  db.tasks.findOne(
    {
      _id: testTask._id,
    },
    {
      title: 1,
      checklist: 1,
    }
  )
);

// =====================================================
// 12. $pull ДЛЯ МАСИВУ ОБ'ЄКТІВ
// =====================================================

print("\n12. Видалення об'єкта з checklist через $pull...");

printjson(
  db.tasks.updateOne(
    {
      _id: testTask._id,
    },
    {
      $pull: {
        checklist: {
          title: "Оформити скріншот результату",
        },
      },
    }
  )
);

printjson(
  db.tasks.findOne(
    {
      _id: testTask._id,
    },
    {
      title: 1,
      checklist: 1,
    }
  )
);

// =====================================================
// 13. ФІНАЛЬНИЙ СТАН ДОКУМЕНТА
// =====================================================

print("\n13. Фінальний стан масивів:");

const finalTask = db.tasks.findOne(
  {
    _id: testTask._id,
  },
  {
    title: 1,
    tags: 1,
    checklist: 1,
    updatedAt: 1,
  }
);

printjson(finalTask);

print("\nКількість тегів: " + finalTask.tags.length);
print("Кількість пунктів checklist: " + finalTask.checklist.length);

print("\n========================================");
print("$push виконано успішно.");
print("$each виконано успішно.");
print("$addToSet виконано успішно.");
print("$pop виконано успішно.");
print("$pull виконано успішно.");
print("Позиційний оператор $ виконано успішно.");
print("Оператор $[] виконано успішно.");
print("arrayFilters виконано успішно.");
print("Aggregation не використовувалась.");
print("========================================");
