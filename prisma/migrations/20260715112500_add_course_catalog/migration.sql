-- CreateTable
CREATE TABLE "CourseCatalog" (
    "id" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "duration" TEXT NOT NULL DEFAULT '',
    "defaultFee" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CourseCatalog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "CourseCatalog_label_key" ON "CourseCatalog"("label");

-- Seed default courses
INSERT INTO "CourseCatalog" ("id", "label", "duration", "defaultFee", "updatedAt")
VALUES
  ('course_data_analytics_ai', 'Data Analytics with AI', '', 0, CURRENT_TIMESTAMP),
  ('course_data_science_ai', 'Data Science with AI', '', 0, CURRENT_TIMESTAMP),
  ('course_ui_ux', 'UI UX', '', 0, CURRENT_TIMESTAMP),
  ('course_video_editing', 'Video Editing', '', 0, CURRENT_TIMESTAMP),
  ('course_graphic_designing', 'Graphic Designing', '', 0, CURRENT_TIMESTAMP),
  ('course_aws', 'AWS', '', 0, CURRENT_TIMESTAMP),
  ('course_devops', 'Devops', '', 0, CURRENT_TIMESTAMP),
  ('course_aws_devops', 'AWS and Devops', '', 0, CURRENT_TIMESTAMP),
  ('course_software_testing', 'Software Testing', '', 0, CURRENT_TIMESTAMP),
  ('course_full_stack_development', 'Full Stack Development', '', 0, CURRENT_TIMESTAMP)
ON CONFLICT ("label") DO NOTHING;
