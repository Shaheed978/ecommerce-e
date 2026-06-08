"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const dotenv_1 = __importDefault(require("dotenv"));
// Load environment configurations before importing modules
dotenv_1.default.config();
const app_1 = __importDefault(require("./app"));
const db_1 = __importDefault(require("./config/db"));
const PORT = parseInt(process.env.PORT || '5000');
const startServer = async () => {
    try {
        // Attempt database connection check
        console.log('[Database] Validating PostgreSQL connection via Prisma...');
        await db_1.default.$connect();
        console.log('[Database] PostgreSQL connection established successfully.');
        // Auto-seed database if empty (creates Admin account and initial items)
        const userCount = await db_1.default.user.count();
        if (userCount === 0) {
            const { autoSeed } = require('./config/autoseed');
            await autoSeed();
        }
        const server = app_1.default.listen(PORT, () => {
            console.log(`================================================================`);
            console.log(`  PrintStyle Store backend started in ${process.env.NODE_ENV} mode`);
            console.log(`  Server Listening on port: ${PORT}`);
            console.log(`  Health status check: http://localhost:${PORT}/health`);
            console.log(`================================================================`);
        });
        // Handle graceful shutdowns
        const gracefulShutdown = async () => {
            console.log('\n[Server] Shutting down gracefully...');
            server.close(async () => {
                console.log('[Server] HTTP server closed.');
                await db_1.default.$disconnect();
                console.log('[Database] Prisma client disconnected.');
                process.exit(0);
            });
        };
        process.on('SIGTERM', gracefulShutdown);
        process.on('SIGINT', gracefulShutdown);
    }
    catch (error) {
        console.error('[Startup Error] Failed to initialize backend server:', error);
        // Continue running process in development so that linter / debug tools stay active
        if (process.env.NODE_ENV === 'production') {
            process.exit(1);
        }
    }
};
startServer();
