db = db.getSiblingDB("task_manager_db");

print("Поточна база даних:");
print(db.getName());

print("Перевірка з'єднання:");
printjson(db.runCommand({ ping: 1 }));

if (db.getCollectionNames().includes("test")) {
  db.test.drop();
}

print("Створення тестової колекції:");
printjson(db.createCollection("test"));

print("Додавання одного документа:");
printjson(
  db.test.insertOne({
    message: "MongoDB працює правильно",
    number: 1,
    active: true,
    createdAt: new Date(),
  })
);

print("Додавання декількох документів:");
printjson(
  db.test.insertMany([
    {
      message: "Другий тестовий документ",
      number: 2,
      active: true,
      createdAt: new Date(),
    },
    {
      message: "Третій тестовий документ",
      number: 3,
      active: false,
      createdAt: new Date(),
    },
  ])
);

print("Документи колекції:");
printjson(db.test.find().toArray());

print("Видалення документа з номером 2:");
printjson(db.test.deleteOne({ number: 2 }));

print("Документи після видалення:");
printjson(db.test.find().toArray());

print("Очищення колекції:");
printjson(db.test.deleteMany({}));

print("Видалення тестової колекції:");
printjson(db.test.drop());

print("Базові команди MongoDB виконані успішно.");
