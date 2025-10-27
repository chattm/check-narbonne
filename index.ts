import { sendNotification } from "./ntfy";
import fs from "fs";
import path from "path";

const configData = fs.readFileSync(
  path.join(__dirname, "config.json"),
  "utf-8"
);
export const config = JSON.parse(configData);
export const EMAIL = config.email;
export const PASSWORD = config.password;
export const MONTH = config.month;
export const PEOPLE = config.people;
export const NTFY_TOPIC = config.topic;

async function getToken() {
  const response = await fetch(
    "https://api-public.lesgrandsbuffets.com/v1/auth-tokens",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email: EMAIL, password: PASSWORD }),
    }
  );
  const data = await response.json();
  return data.token;
}
function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

function getMonthDays(targetMonth: number): string[] {
  const currentDate = new Date();
  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth() + 1;

  const targetYear = targetMonth < currentMonth ? currentYear + 1 : currentYear;
  const daysInMonth = getDaysInMonth(targetYear, targetMonth);

  const monthStr = targetMonth.toString().padStart(2, "0");
  const days = new Array(daysInMonth).fill(0);

  return days.map((_, index) => {
    const day = (index + 1).toString().padStart(2, "0");
    return `${targetYear}-${monthStr}-${day}`;
  });
}

async function checkAvailability(token: string, date: string) {
  const response = await fetch(
    `https://api-public.lesgrandsbuffets.com/v1/context/check-first-intention?date=${date}T11:00:00.000Z&moment=evening&pax=${PEOPLE}`,
    {
      headers: {
        "X-AUTH-TOKEN": `${token}`,
      },
    }
  );
  const data = await response.json();
  return data;
}

async function checkMonthAvailability(token: string, month: number) {
  const dates = getMonthDays(month);
  const availabilityResults = [];

  for (const date of dates) {
    const availability = await checkAvailability(token, date);
    availabilityResults.push({ date, isAvailable: availability.isAvailable });
  }

  return availabilityResults;
}
async function main() {
  const token = await getToken();
  const availability = await checkMonthAvailability(token, MONTH);
  const hasAvailability = availability.filter((day) => day.isAvailable);
  if (hasAvailability.length !== 0) {
    const message = `Ces jours ont des disponibilités: ${hasAvailability
      .map((day) => day.date)
      .join(", ")}`;
    await sendNotification("Reserve Narbonne batard", message);
  }
}

main();
