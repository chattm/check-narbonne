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
