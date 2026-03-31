import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: Date | string): string {
  return new Date(date).toLocaleDateString("en-KE", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-KE", {
    style: "currency",
    currency: "KES",
  }).format(amount);
}

export function truncate(str: string, length: number): string {
  if (str.length <= length) return str;
  return str.slice(0, length) + "...";
}

export function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export const WARDS = [
  "Ndanai / Abosi",
  "Chemagel",
  "Kipsonoi",
  "Kapletundo",
  "Rongena / Manaret",
] as const;

export const EDUCATION_LEVELS = [
  "Primary",
  "Secondary",
  "Certificate",
  "Diploma",
  "Degree",
  "Masters",
  "PhD",
] as const;

export const JOB_TYPES = [
  "FULL_TIME",
  "PART_TIME",
  "CASUAL",
  "INTERNSHIP",
] as const;

export const SKILL_CATEGORIES = [
  "Agriculture",
  "Construction",
  "Education",
  "Engineering",
  "Healthcare",
  "Hospitality",
  "ICT",
  "Business",
  "Creative Arts",
  "Mechanics",
  "Electrical",
  "Plumbing",
  "Driving",
  "Other",
] as const;
