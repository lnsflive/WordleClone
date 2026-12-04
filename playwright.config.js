import { defineConfig } from '@playwright/test'
export default defineConfig({
 testDir:'./tests',fullyParallel:true,retries:0,
 use:{baseURL:'http://127.0.0.1:3194/games/wordle/',viewport:{width:1280,height:900}},
 webServer:{command:process.env.CI?'npm run preview -- --host 127.0.0.1 --port 3194 --strictPort':'npm run dev -- --base=/games/wordle/ --host 127.0.0.1 --port 3194 --strictPort',url:'http://127.0.0.1:3194/games/wordle/',reuseExistingServer:false}
})
