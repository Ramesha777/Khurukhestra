export type FieldErrors = Record<string, string>;

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function textValue(input: Record<string, unknown>, key: string) {
  return String(input[key] ?? "").trim();
}

function requireText(errors: FieldErrors, value: string, key: string, label: string) {
  if (!value) errors[key] = `${label} is required.`;
}

function requireEmail(errors: FieldErrors, value: string) {
  if (!value) errors.email = "Email is required.";
  else if (!emailPattern.test(value)) errors.email = "Enter a valid email address.";
}

function requirePhone(errors: FieldErrors, value: string) {
  const digits = value.replace(/\D/g, "");
  if (!value) errors.phone = "Phone number is required.";
  else if (digits.length < 7) errors.phone = "Enter a valid phone number.";
}

export function validateContact(input: Record<string, unknown>) {
  const errors: FieldErrors = {};
  requireText(errors, textValue(input, "name"), "name", "Full name");
  requireEmail(errors, textValue(input, "email"));
  requirePhone(errors, textValue(input, "phone"));
  requireText(errors, textValue(input, "subject"), "subject", "Subject");
  const message = textValue(input, "message");
  if (!message) errors.message = "Message is required.";
  else if (message.length < 12) errors.message = "Add a little more detail so the desk can help.";
  return errors;
}

export function validateTeam(input: Record<string, unknown>) {
  const errors: FieldErrors = {};
  const name = textValue(input, "teamName");
  const tag = textValue(input, "tag");
  if (name.length < 2) errors.teamName = "Team name must be at least 2 characters.";
  if (!/^[A-Za-z0-9]{2,5}$/.test(tag)) errors.tag = "Use 2 to 5 letters or numbers.";
  requireText(errors, textValue(input, "game"), "game", "Game");
  requireText(errors, textValue(input, "region"), "region", "Region");
  requireText(errors, textValue(input, "captain"), "captain", "Captain name");
  requireEmail(errors, textValue(input, "email"));
  requirePhone(errors, textValue(input, "phone"));
  return errors;
}

export function validateRegistration(input: Record<string, unknown>) {
  const errors: FieldErrors = {};
  requireText(errors, textValue(input, "teamName"), "teamName", "Team name");
  requireText(errors, textValue(input, "captain"), "captain", "Captain name");
  requireEmail(errors, textValue(input, "email"));
  requirePhone(errors, textValue(input, "phone"));
  const transactionId = textValue(input, "transactionId");
  if (transactionId.length < 4 || transactionId.length > 40) {
    errors.transactionId = "Enter the transaction ID from the payment (4 to 40 characters).";
  }
  if (input.agree !== true) errors.agree = "Agree to the tournament rules before registering.";
  return errors;
}
