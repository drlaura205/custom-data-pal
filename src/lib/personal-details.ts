import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";

export const personalDetailsSchema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name").max(80),
  email: z.string().trim().email("Enter a valid email address").max(255),
  country: z.string().trim().min(2, "Select your country").max(80),
  dateOfBirth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Enter your date of birth").refine(value => {
    const date = new Date(`${value}T00:00:00Z`);
    return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value && date < new Date() && date.getUTCFullYear() >= 1900;
  }, "Enter a valid date of birth"),
});
export type PersonalDetails = z.infer<typeof personalDetailsSchema>;

export async function loadPersonalDetails() {
  const { data, error } = await supabase.auth.getUser();
  if (error) throw new Error(error.message);
  if (!data.user) throw new Error("Please sign in again");
  const metadata = data.user.user_metadata;
  return { details: {
    fullName: metadata.full_name ?? "", email: metadata.contact_email ?? "",
    country: metadata.country ?? "", dateOfBirth: metadata.date_of_birth ?? "",
  } as PersonalDetails, submitted: Boolean(metadata.personal_details_submitted_at) };
}

export async function savePersonalDetails(input: PersonalDetails) {
  const details = personalDetailsSchema.parse(input);
  const { error } = await supabase.auth.updateUser({ data: {
    full_name: details.fullName, contact_email: details.email,
    country: details.country, date_of_birth: details.dateOfBirth,
    personal_details_submitted_at: new Date().toISOString(),
  } });
  if (error) throw new Error(error.message);
  const saved = await loadPersonalDetails();
  if (Object.keys(details).some(key => details[key as keyof PersonalDetails] !== saved.details[key as keyof PersonalDetails])) {
    throw new Error("Your details could not be confirmed. Please try again.");
  }
  return saved;
}

export async function changeLoginPassword(currentPassword: string, password: string) {
  if (password.length < 6) throw new Error("New password must be at least 6 characters");
  const { data, error } = await supabase.auth.getUser();
  if (error) throw new Error(error.message);
  if (!data.user?.email) throw new Error("Please sign in again");
  const result = await supabase.auth.signInWithPassword({ email: data.user.email, password: currentPassword });
  if (result.error) throw new Error("Current password is incorrect or could not be confirmed");
  const updated = await supabase.auth.updateUser({ password });
  if (updated.error) throw new Error(updated.error.message);
}