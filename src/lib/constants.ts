import type { Course } from "@/types";

export const COURSES: Course[] = [
  {
    id: "Data Analytics with AI",
    label: "Data Analytics with AI",
    shortLabel: "Data Analytics",
    duration: "",
    defaultFee: 0,
  },
  {
    id: "Data Science with AI",
    label: "Data Science with AI",
    shortLabel: "Data Science",
    duration: "",
    defaultFee: 0,
  },
  {
    id: "UI UX",
    label: "UI UX",
    shortLabel: "UI UX",
    duration: "",
    defaultFee: 0,
  },
  {
    id: "Video Editing",
    label: "Video Editing",
    shortLabel: "Video Editing",
    duration: "",
    defaultFee: 0,
  },
  {
    id: "Graphic Designing",
    label: "Graphic Designing",
    shortLabel: "Graphic Designing",
    duration: "",
    defaultFee: 0,
  },
  {
    id: "AWS",
    label: "AWS",
    shortLabel: "AWS",
    duration: "",
    defaultFee: 0,
  },
  {
    id: "Devops",
    label: "Devops",
    shortLabel: "Devops",
    duration: "",
    defaultFee: 0,
  },
  {
    id: "AWS and Devops",
    label: "AWS and Devops",
    shortLabel: "AWS and Devops",
    duration: "",
    defaultFee: 0,
  },
  {
    id: "Software Testing",
    label: "Software Testing",
    shortLabel: "Software Testing",
    duration: "",
    defaultFee: 0,
  },
  {
    id: "Full Stack Development",
    label: "Full Stack Development",
    shortLabel: "Full Stack",
    duration: "",
    defaultFee: 0,
  },
];

export const INSTITUTE = {
  name: "4Achievers",
  tagline: "Building AI-Ready Professionals",
  address:
    "First Floor, Sheesham Courtyard, Plot No. 28, Mehrauli - Badarpur Rd, Saidulajab, Saiyad Ul Ajaib Village, Saket, New Delhi, Delhi 110030",
  email: "info@4achievers.com",
  receiptsEmail: "receipt@4achieversonline.com",
  website: "4achievers.com",
  phone: "+91-XXXXXXXXXX",
};

export const PAYMENT_MODES = [
  { value: "cash", label: "Cash" },
  { value: "upi", label: "UPI" },
  { value: "neft", label: "NEFT / IMPS / RTGS" },
  { value: "cheque", label: "Cheque" },
  { value: "card", label: "Debit / Credit Card" },
];

export const BATCH_MODES = [
  { value: "offline", label: "Offline (Classroom)" },
  { value: "online", label: "Online (Live)" },
];
