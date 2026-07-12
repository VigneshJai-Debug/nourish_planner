-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_User" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "diet" TEXT NOT NULL DEFAULT 'NON_VEG',
    "dietaryPreference" TEXT NOT NULL DEFAULT 'NONE',
    "dietaryRestrictions" TEXT NOT NULL DEFAULT '[]',
    "age" INTEGER NOT NULL,
    "gender" TEXT NOT NULL,
    "height" REAL NOT NULL,
    "weight" REAL NOT NULL,
    "activityLevel" TEXT NOT NULL,
    "goal" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
INSERT INTO "new_User" ("activityLevel", "age", "createdAt", "dietaryPreference", "dietaryRestrictions", "email", "gender", "goal", "height", "id", "name", "password", "weight") SELECT "activityLevel", "age", "createdAt", "dietaryPreference", "dietaryRestrictions", "email", "gender", "goal", "height", "id", "name", "password", "weight" FROM "User";
DROP TABLE "User";
ALTER TABLE "new_User" RENAME TO "User";
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
