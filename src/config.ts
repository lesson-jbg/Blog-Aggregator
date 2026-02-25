import fs from "fs";
import os from "os";
import path from "path";

export type Config = {
  dbUrl: string;
  currentUserName?: string;
};

function getConfigFilePath(): string {
  return path.join(os.homedir(), ".gatorconfig.json");
}

function writeConfig(cfg: Config): void {
  const filePath = getConfigFilePath();

  const jsonConfig: any = {
    db_url: cfg.dbUrl,
  };

  if (cfg.currentUserName !== undefined) {
    jsonConfig.current_user_name = cfg.currentUserName;
  }

  fs.writeFileSync(filePath, JSON.stringify(jsonConfig, null, 2));
}

function validateConfig(rawConfig: any): Config {
  if (!rawConfig || typeof rawConfig !== "object") {
    throw new Error("Invalid config file format");
  }

  if (!rawConfig.db_url || typeof rawConfig.db_url !== "string") {
    throw new Error("Invalid or missing db_url");
  }

  if (
    rawConfig.current_user_name !== undefined &&
    typeof rawConfig.current_user_name !== "string"
  ) {
    throw new Error("Invalid current_user_name");
  }

  return {
    dbUrl: rawConfig.db_url,
    currentUserName: rawConfig.current_user_name,
  };
}

export function readConfig(): Config {
  const filePath = getConfigFilePath();

  if (!fs.existsSync(filePath)) {
    throw new Error("Config file does not exist");
  }

  const fileContent = fs.readFileSync(filePath, "utf-8");
  const parsed = JSON.parse(fileContent);

  return validateConfig(parsed);
}

export function setUser(userName: string): void {
  const config = readConfig();
  config.currentUserName = userName;
  writeConfig(config);
}