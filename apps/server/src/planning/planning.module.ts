import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

// Entities
import { FiscalYear } from './entities/fiscal-year.entity';
import { BudgetHead } from './entities/budget-head.entity';
import { Enrollment } from './entities/enrollment.entity';
import { BudgetEstimate } from './entities/budget-estimate.entity';
import { Policy } from './entities/policy.entity';
import { PolicyGoal } from './entities/policy-goal.entity';
import { PolicyIndicator } from './entities/policy-indicator.entity';
import { Plan } from './entities/plan.entity';
import { PlanTask } from './entities/plan-task.entity';
import { Kpi } from './entities/kpi.entity';
import { Project } from './entities/project.entity';
import { ProjectBudget } from './entities/project-budget.entity';

// Services
import { FiscalYearService } from './services/fiscal-year.service';
import { BudgetHeadService } from './services/budget-head.service';
import { PolicyService } from './services/policy.service';
import { PlanService } from './services/plan.service';
import { ProjectService } from './services/project.service';

// Controllers
import { FiscalYearController } from './controllers/fiscal-year.controller';
import { BudgetHeadController } from './controllers/budget-head.controller';
import { PolicyController } from './controllers/policy.controller';
import { PlanController } from './controllers/plan.controller';
import { ProjectController } from './controllers/project.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      FiscalYear,
      BudgetHead,
      Enrollment,
      BudgetEstimate,
      Policy,
      PolicyGoal,
      PolicyIndicator,
      Plan,
      PlanTask,
      Kpi,
      Project,
      ProjectBudget,
    ]),
  ],
  controllers: [
    FiscalYearController,
    BudgetHeadController,
    PolicyController,
    PlanController,
    ProjectController,
  ],
  providers: [
    FiscalYearService,
    BudgetHeadService,
    PolicyService,
    PlanService,
    ProjectService,
  ],
  exports: [
    FiscalYearService,
    BudgetHeadService,
    PolicyService,
    PlanService,
    ProjectService,
  ],
})
export class PlanningModule {}
