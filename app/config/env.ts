// import { z } from "zod";
// import { Logger } from "../utils/logger.ts";
//
// const logger = new Logger("Config:Env");
//
// // Schema for environment variables
// const envSchema = z.object({
//   NODE_ENV: z.string(),
//   NEXT_PUBLIC_APP_URL: z.string(),
// });
//
// // Function to validate environment variables
// const validateEnv = () => {
//   try {
//     logger.info("Validating environment variables");
//     const env = {
//       NODE_ENV: process.env.NODE_ENV,
//       NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
//     };
//     const parsed = envSchema.parse(env);
//     logger.info("Environment variables validated successfully");
//     return parsed;
//   } catch (error) {
//     if (error instanceof z.ZodError) {
//       const missingVars = error.errors.map(err =>
//         Array.isArray(err.path) ? err.path.join(".") : "unknown"
//       );
// //       const missingVars = error.errors.map(err => err.path.join("."));
//       logger.error("Invalid environment variables", { error: { missingVars } });
//       throw new Error(
//         `❌ Invalid environment variables: ${missingVars.join(
//           ", "
//         )}. Please check your .env file`
//       );
//     }
//     throw error;
//   }
// };
//
// export const env = validateEnv();
import { z } from "zod";
import { Logger } from "../utils/logger"; // .ts можно не указывать

const logger = new Logger("Config:Env");

// 1. Определяем схему через Zod
const envSchema = z.object({
  NODE_ENV: z.string().nonempty("NODE_ENV is required"),
  NEXT_PUBLIC_APP_URL: z.string().url("NEXT_PUBLIC_APP_URL must be a valid URL"),
});

// 2. Функция валидации
const validateEnv = () => {
  try {
    logger.info("🔍 Validating environment variables...");

    const env = {
      NODE_ENV: process.env.NODE_ENV,
      NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
    };

    const parsed = envSchema.parse(env);

    logger.info("✅ Environment variables validated successfully.");
    return parsed;

  } catch (error) {
    if (error instanceof z.ZodError) {
      // 3. Собираем ошибки в читаемом виде
      const formattedErrors = error.errors.map(err => ({
        path: Array.isArray(err.path) ? err.path.join(".") : "unknown",
        message: err.message,
      }));

      logger.error("❌ Invalid environment variables", {
        issues: formattedErrors,
      });

      // 4. Генерируем читаемое сообщение об ошибке
      const errorSummary = formattedErrors
        .map(e => `${e.path}: ${e.message}`)
        .join(", ");

      throw new Error(`❌ Invalid environment variables: ${errorSummary}`);
    }

    // Пробрасываем непредвиденные ошибки
    throw error;
  }
};

// 5. Экспортируем проверенные переменные
export const env = validateEnv();
