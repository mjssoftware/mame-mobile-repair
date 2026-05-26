const fs = require('fs');
const path = require('path');

// 1. folder and file list
const structure = [
  // BACKEND
  'backend/src/config/database.js',
  'backend/src/config/env.js',
  'backend/src/config/logger.js',
  'backend/src/models/Repair.js',
  'backend/src/models/Customer.js',
  'backend/src/models/index.js',
  'backend/src/controllers/repairController.js',
  'backend/src/controllers/customerController.js',
  'backend/src/controllers/dashboardController.js',
  'backend/src/services/repairService.js',
  'backend/src/services/notificationService.js',
  'backend/src/services/reportService.js',
  'backend/src/routes/v1/repairRoutes.js',
  'backend/src/routes/v1/customerRoutes.js',
  'backend/src/routes/v1/dashboardRoutes.js',
  'backend/src/routes/index.js',
  'backend/src/routes/api.js',
  'backend/src/middleware/auth.js',
  'backend/src/middleware/validation.js',
  'backend/src/middleware/errorHandler.js',
  'backend/src/middleware/rateLimiter.js',
  'backend/src/middleware/cors.js',
  'backend/src/utils/AppError.js',
  'backend/src/utils/catchAsync.js',
  'backend/src/utils/dateHelpers.js',
  'backend/src/utils/validators.js',
  'backend/src/schemas/repairSchema.js',
  'backend/src/schemas/customerSchema.js',
  'backend/src/constants/statusCodes.js',
  'backend/src/constants/repairStatus.js',
  'backend/src/constants/errorMessages.js',
  'backend/src/jobs/reminderJobs.js',
  'backend/src/jobs/cleanupJobs.js',
  'backend/src/tests/unit/controllers/.gitkeep', 
  'backend/src/tests/unit/services/.gitkeep',
  'backend/src/tests/integration/api.test.js',
  'backend/src/tests/fixtures/testData.js',
  'backend/src/server.js',
  'backend/scripts/seedDatabase.js',
  'backend/scripts/migrate.js',
  'backend/scripts/backupDatabase.js',
  'backend/logs/error.log',
  'backend/logs/combined.log',
  'backend/.env.example',
  'backend/.env',
  'backend/.gitignore',
  'backend/.eslintrc.js',
  'backend/.prettierrc',
  'backend/jest.config.js',
  'backend/package.json',
  'backend/package-lock.json',
  'backend/README.md',

  // FRONTEND
  'frontend/public/index.html',
  'frontend/public/favicon.ico',
  'frontend/public/assets/images/.gitkeep',
  'frontend/public/assets/icons/.gitkeep',
  'frontend/public/assets/fonts/.gitkeep',
  'frontend/src/css/main.css',
  'frontend/src/css/components/navbar.css',
  'frontend/src/css/components/form.css',
  'frontend/src/css/components/table.css',
  'frontend/src/css/components/modal.css',
  'frontend/src/css/pages/dashboard.css',
  'frontend/src/css/pages/repairs.css',
  'frontend/src/css/pages/customers.css',
  'frontend/src/css/themes/dark.css',
  'frontend/src/css/themes/light.css',
  'frontend/src/css/utils/variables.css',
  'frontend/src/css/utils/mixins.css',
  'frontend/src/css/responsive.css',
  'frontend/src/js/app.js',
  'frontend/src/js/config/apiConfig.js',
  'frontend/src/js/services/api.js',
  'frontend/src/js/services/repairService.js',
  'frontend/src/js/services/customerService.js',
  'frontend/src/js/services/authService.js',
  'frontend/src/js/controllers/dashboardController.js',
  'frontend/src/js/controllers/repairController.js',
  'frontend/src/js/controllers/customerController.js',
  'frontend/src/js/views/repairView.js',
  'frontend/src/js/views/customerView.js',
  'frontend/src/js/views/dashboardView.js',
  'frontend/src/js/models/Repair.js',
  'frontend/src/js/models/Customer.js',
  'frontend/src/js/utils/formValidator.js',
  'frontend/src/js/utils/formatters.js',
  'frontend/src/js/utils/storage.js',
  'frontend/src/js/utils/notifications.js',
  'frontend/src/js/utils/tableRenderer.js',
  'frontend/src/js/middleware/authGuard.js',
  'frontend/src/js/middleware/errorInterceptor.js',
  'frontend/src/js/constants/statusCodes.js',
  'frontend/src/js/constants/repairStatus.js',
  'frontend/src/js/webfonts/.gitkeep',
  'frontend/.gitignore',
  'frontend/package.json',
  'frontend/README.md',

  // DATABASE
  'database/migrations/001_create_repairs_table.sql',
  'database/migrations/002_create_customers_table.sql',
  'database/migrations/003_add_indexes.sql',
  'database/seeds/01_default_statuses.sql',
  'database/seeds/02_sample_data.sql',
  'database/backups/.gitkeep',
  'database/repairs.db',

  // DOCKER
  'docker/Dockerfile.backend',
  'docker/Dockerfile.frontend',
  'docker/docker-compose.yml',

  // DOCS
  'docs/API.md',
  'docs/DEPLOYMENT.md',
  'docs/DATABASE_SCHEMA.md',

  // SCRIPTS
  'scripts/setup.sh',
  'scripts/deploy.sh',
  'scripts/backup.sh',

  // GITHUB WORKFLOWS
  '.github/workflows/node.js.yml',
  '.github/workflows/deploy.yml',

  // ROOT FILES
  '.env.example',
  '.gitignore',
  '.editorconfig',
  'LICENSE',
  'README.md'
];


function createProjectStructure() {
  const rootDir = 'mame-mobile-repair-dashboard';

  
  if (!fs.existsSync(rootDir)) {
    fs.mkdirSync(rootDir);
  }

  structure.forEach(filePath => {
    //setup all files path
    const fullPath = path.join(rootDir, filePath);
    const dirname = path.dirname(fullPath);

   
    if (!fs.existsSync(dirname)) {
      fs.mkdirSync(dirname, { recursive: true });
    }

    if (!fs.existsSync(fullPath)) {
      fs.writeFileSync(fullPath, '', 'utf8');
      console.log(`Created: ${filePath}`);
    }
  });

  console.log('\nAll folder and file created in root of  "mame-mobile-repair-dashboard" ');
}

// starting script
createProjectStructure();