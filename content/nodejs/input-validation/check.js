export function checkUser(body) {
  const { name, age } = body ?? {};
  const errors = [];

  if (typeof name !== "string" || !name.trim()) {
    errors.push("name is missing");
  } else if (name.length > 40) {
    errors.push("name is too long");
  }

  if (!Number.isInteger(age)) {
    errors.push("age needs a whole number");
  } else if (age < 18 || age > 120) {
    errors.push("age must be 18 to 120");
  }

  return { errors, user: { name, age } };
}
