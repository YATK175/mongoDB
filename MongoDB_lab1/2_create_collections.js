db = db.getSiblingDB("task_manager_db");

print("Поточна база даних: " + db.getName());

// Видалення старих колекцій для чистого повторного запуску
const collectionsToDrop = ["tasks", "projects", "users"];

collectionsToDrop.forEach((collectionName) => {
  if (db.getCollectionNames().includes(collectionName)) {
    db.getCollection(collectionName).drop();
    print("Стару колекцію " + collectionName + " видалено");
  }
});

// =====================================================
// КОЛЕКЦІЯ USERS
// =====================================================

print("\nСтворення колекції users...");

printjson(
  db.createCollection("users", {
    validator: {
      $jsonSchema: {
        bsonType: "object",

        required: ["name", "email", "role", "createdAt"],

        additionalProperties: false,

        properties: {
          _id: {
            bsonType: "objectId",
          },

          name: {
            bsonType: "string",
            minLength: 2,
            maxLength: 60,
          },

          email: {
            bsonType: "string",
            minLength: 5,
            maxLength: 100,
          },

          role: {
            bsonType: "string",
            enum: ["user", "manager", "admin"],
          },

          createdAt: {
            bsonType: "date",
          },
        },
      },
    },

    validationLevel: "strict",
    validationAction: "error",
  })
);

print("Колекцію users створено");

printjson(
  db.users.createIndex(
    { email: 1 },
    {
      unique: true,
      name: "unique_user_email",
    }
  )
);

// =====================================================
// КОЛЕКЦІЯ PROJECTS
// =====================================================

print("\nСтворення колекції projects...");

printjson(
  db.createCollection("projects", {
    validator: {
      $jsonSchema: {
        bsonType: "object",

        required: [
          "title",
          "description",
          "ownerId",
          "memberIds",
          "status",
          "createdAt",
          "dueDate",
        ],

        additionalProperties: false,

        properties: {
          _id: {
            bsonType: "objectId",
          },

          title: {
            bsonType: "string",
            minLength: 3,
            maxLength: 100,
          },

          description: {
            bsonType: "string",
            minLength: 5,
            maxLength: 500,
          },

          ownerId: {
            bsonType: "objectId",
          },

          memberIds: {
            bsonType: "array",
            minItems: 1,
            maxItems: 20,
            uniqueItems: true,

            items: {
              bsonType: "objectId",
            },
          },

          status: {
            bsonType: "string",
            enum: ["planning", "active", "completed", "archived"],
          },

          createdAt: {
            bsonType: "date",
          },

          dueDate: {
            bsonType: ["date", "null"],
          },
        },
      },
    },

    validationLevel: "strict",
    validationAction: "error",
  })
);

print("Колекцію projects створено");

printjson(
  db.projects.createIndex(
    { ownerId: 1 },
    {
      name: "project_owner_index",
    }
  )
);

printjson(
  db.projects.createIndex(
    { status: 1 },
    {
      name: "project_status_index",
    }
  )
);

// =====================================================
// КОЛЕКЦІЯ TASKS
// =====================================================

print("\nСтворення колекції tasks...");

printjson(
  db.createCollection("tasks", {
    validator: {
      $jsonSchema: {
        bsonType: "object",

        required: [
          "title",
          "description",
          "projectId",
          "createdById",
          "assigneeId",
          "status",
          "priority",
          "tags",
          "checklist",
          "dueDate",
          "createdAt",
          "updatedAt",
        ],

        additionalProperties: false,

        properties: {
          _id: {
            bsonType: "objectId",
          },

          title: {
            bsonType: "string",
            minLength: 3,
            maxLength: 120,
          },

          description: {
            bsonType: "string",
            minLength: 5,
            maxLength: 1000,
          },

          projectId: {
            bsonType: "objectId",
          },

          createdById: {
            bsonType: "objectId",
          },

          assigneeId: {
            bsonType: ["objectId", "null"],
          },

          status: {
            bsonType: "string",
            enum: ["todo", "in_progress", "review", "done"],
          },

          priority: {
            bsonType: "string",
            enum: ["low", "medium", "high", "critical"],
          },

          tags: {
            bsonType: "array",
            maxItems: 10,
            uniqueItems: true,

            items: {
              bsonType: "string",
              minLength: 2,
              maxLength: 30,
            },
          },

          checklist: {
            bsonType: "array",
            maxItems: 20,

            items: {
              bsonType: "object",

              required: ["title", "completed"],

              additionalProperties: false,

              properties: {
                title: {
                  bsonType: "string",
                  minLength: 2,
                  maxLength: 100,
                },

                completed: {
                  bsonType: "bool",
                },
              },
            },
          },

          dueDate: {
            bsonType: ["date", "null"],
          },

          createdAt: {
            bsonType: "date",
          },

          updatedAt: {
            bsonType: ["date", "null"],
          },
        },
      },
    },

    validationLevel: "strict",
    validationAction: "error",
  })
);

print("Колекцію tasks створено");

printjson(
  db.tasks.createIndex(
    { projectId: 1 },
    {
      name: "task_project_index",
    }
  )
);

printjson(
  db.tasks.createIndex(
    { assigneeId: 1 },
    {
      name: "task_assignee_index",
    }
  )
);

printjson(
  db.tasks.createIndex(
    { status: 1, priority: 1 },
    {
      name: "task_status_priority_index",
    }
  )
);

// =====================================================
// ПЕРЕВІРКА
// =====================================================

print("\nСписок створених колекцій:");

db.getCollectionNames()
  .sort()
  .forEach((collectionName) => {
    print("- " + collectionName);
  });

print("\nІндекси users:");
printjson(db.users.getIndexes());

print("\nІндекси projects:");
printjson(db.projects.getIndexes());

print("\nІндекси tasks:");
printjson(db.tasks.getIndexes());

print("\nУсі колекції та правила валідації створені успішно.");
