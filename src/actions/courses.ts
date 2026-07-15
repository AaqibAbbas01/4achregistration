"use server";

import { prisma } from "@/lib/db";
import { COURSES } from "@/lib/constants";

export type CourseOption = {
  value: string;
  label: string;
  duration?: string;
  defaultFee?: number;
};

function normalizeCourseName(name: string) {
  return name.trim().replace(/\s+/g, " ");
}

export async function getCourseOptions(): Promise<CourseOption[]> {
  try {
    const courses = await prisma.courseCatalog.findMany({
      orderBy: { createdAt: "asc" },
      select: {
        label: true,
        duration: true,
        defaultFee: true,
      },
    });

    if (courses.length > 0) {
      return courses.map((course) => ({
        value: course.label,
        label: course.label,
        duration: course.duration,
        defaultFee: course.defaultFee,
      }));
    }
  } catch (error) {
    console.error("Failed to load course catalog:", error);
  }

  return COURSES.map((course) => ({
    value: course.label,
    label: course.label,
    duration: course.duration,
    defaultFee: course.defaultFee,
  }));
}

export async function ensureCourseOption(courseName: string) {
  const label = normalizeCourseName(courseName);
  if (!label) return null;

  try {
    const course = await prisma.courseCatalog.upsert({
      where: { label },
      update: {},
      create: { label },
      select: {
        label: true,
        duration: true,
        defaultFee: true,
      },
    });

    return {
      value: course.label,
      label: course.label,
      duration: course.duration,
      defaultFee: course.defaultFee,
    };
  } catch (error) {
    console.error("Failed to save course:", error);
    throw new Error("Could not save course. Please try again.");
  }
}
