"use client";

import { useEffect, useMemo, useState, type ChangeEvent } from "react";
import { useFormContext } from "react-hook-form";
import { Select } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { COURSES, BATCH_MODES } from "@/lib/constants";
import { getCourseOptions, type CourseOption } from "@/actions/courses";
import type { FieldValues } from "react-hook-form";
type OnboardingData = FieldValues;

const modeOptions = BATCH_MODES;
const customCourseValue = "__custom_course__";

// Generate next 12 months as batch options
function getBatchMonthOptions() {
  const options = [];
  const now = new Date();
  for (let i = 0; i < 12; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() + i, 1);
    const label = d.toLocaleString("en-IN", {
      month: "long",
      year: "numeric",
    });
    const value = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    options.push({ value, label });
  }
  return options;
}

export function CourseSelectionStep() {
  const {
    register,
    watch,
    setValue,
    formState: { errors },
  } = useFormContext<OnboardingData>();
  const [courseOptions, setCourseOptions] = useState<CourseOption[]>(
    COURSES.map((c) => ({
      value: c.label,
      label: c.label,
      duration: c.duration,
      defaultFee: c.defaultFee,
    }))
  );
  const [isCustomCourse, setIsCustomCourse] = useState(false);
  const [customCourseName, setCustomCourseName] = useState("");

  const selectedCourse = watch("course");
  const selectedCourseData = useMemo(
    () => courseOptions.find((c) => c.value === selectedCourse),
    [courseOptions, selectedCourse]
  );
  const courseField = register("course");

  useEffect(() => {
    let isMounted = true;
    getCourseOptions().then((options) => {
      if (isMounted) setCourseOptions(options);
    });
    return () => {
      isMounted = false;
    };
  }, []);

  function handleCourseChange(event: ChangeEvent<HTMLSelectElement>) {
    if (event.target.value === customCourseValue) {
      setIsCustomCourse(true);
      setCustomCourseName("");
      setValue("course", "", { shouldValidate: true, shouldDirty: true });
      return;
    }

    setIsCustomCourse(false);
    setCustomCourseName("");
    courseField.onChange(event);
  }

  function handleCustomCourseChange(event: ChangeEvent<HTMLInputElement>) {
    const value = event.target.value;
    setCustomCourseName(value);
    setValue("course", value, { shouldValidate: true, shouldDirty: true });
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold text-gray-900">
          Course Selection
        </h2>
        <p className="text-sm text-gray-500 mt-1">
          Select the course, batch, and learning mode.
        </p>
      </div>

      <Select
        label="Course"
        placeholder="Select a course"
        required
        options={[
          ...courseOptions,
          { value: customCourseValue, label: "Add new course manually" },
        ]}
        error={errors.course?.message as string}
        name={courseField.name}
        ref={courseField.ref}
        onBlur={courseField.onBlur}
        onChange={handleCourseChange}
        value={isCustomCourse ? customCourseValue : selectedCourse || ""}
      />

      {isCustomCourse && (
        <Input
          label="New Course Name"
          placeholder="Enter course name"
          required
          value={customCourseName}
          onChange={handleCustomCourseChange}
          error={errors.course?.message as string}
          helperText="This course will be saved to the list after you click Next."
        />
      )}

      {selectedCourseData && (selectedCourseData.duration || selectedCourseData.defaultFee) && (
        <div className="flex items-center gap-3 p-3 bg-green-50 rounded-lg border border-green-200">
          <div className="w-2 h-2 rounded-full bg-green-500 shrink-0" />
          <div className="text-sm">
            {selectedCourseData.duration && (
              <span className="font-medium text-green-800">
                Duration: {selectedCourseData.duration}
              </span>
            )}
            {selectedCourseData.defaultFee ? (
              <span className="text-green-600 ml-2">
                Suggested Fee: ₹{selectedCourseData.defaultFee.toLocaleString("en-IN")}
              </span>
            ) : null}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Select
          label="Batch Start Month"
          placeholder="Select batch month"
          required
          options={getBatchMonthOptions()}
          error={errors.batchDate?.message as string}
          {...register("batchDate")}
        />

        <Select
          label="Learning Mode"
          placeholder="Select mode"
          required
          options={modeOptions}
          error={errors.mode?.message as string}
          {...register("mode")}
        />
      </div>
    </div>
  );
}
