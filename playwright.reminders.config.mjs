import { defineConfig } from '@playwright/test';
export default defineConfig({testDir:'./tests/e2e',testMatch:'reminders-local.spec.mjs',workers:1,timeout:45000,use:{baseURL:'http://127.0.0.1:5175',channel:process.env.PLAYWRIGHT_BROWSER_CHANNEL||undefined,trace:'retain-on-failure'}});
