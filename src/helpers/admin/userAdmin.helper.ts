export const maskEmail = (email: string): string => {
  if (!email || !email.includes("@")) return email;
  const [localPart, domain] = email.split("@");

  if (localPart.length <= 3) {
    return `${localPart[0] || ""}***@${domain}`;
  }

  const visiblePrefix = localPart.slice(0, 3);
  return `${visiblePrefix}***@${domain}`;
};

export const maskId = (id: string): string => {
  if (!id) return "";
  if (id.length <= 6) return `${id.slice(0, 2)}***`;
  return `${id.slice(0, 4)}***${id.slice(-4)}`;
};

export const generateRandomPassword = () => {
  const chars =
    "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*";
  let gen = "aA1@";
  for (let i = 4; i < 14; i++) {
    gen += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  const shuffled = gen
    .split("")
    .sort(() => 0.5 - Math.random())
    .join("");

  return { password: shuffled, confirmPassword: shuffled };
};
