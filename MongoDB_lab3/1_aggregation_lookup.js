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
