import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  Param,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { ProjectService } from '../services/project.service';
import { CreateProjectDto } from '../dto/create-project.dto';
import { PaginationDto } from '@common/dto/pagination.dto';
import { CurrentUser } from '@auth/decorators/current-user.decorator';
import { RequirePermissions } from '@auth/decorators/permissions.decorator';

@ApiTags('Projects')
@Controller('projects')
@ApiBearerAuth('access-token')
export class ProjectController {
  constructor(private readonly projectService: ProjectService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @RequirePermissions('planning:create')
  @ApiOperation({ summary: 'Create a new project' })
  @ApiResponse({
    status: 201,
    description: 'Project created successfully',
  })
  async create(
    @Body() createProjectDto: CreateProjectDto,
    @CurrentUser('id') createdBy: string,
  ) {
    return this.projectService.create(createProjectDto, createdBy);
  }

  @Get()
  @RequirePermissions('planning:read')
  @ApiOperation({ summary: 'Get all projects with pagination' })
  @ApiResponse({
    status: 200,
    description: 'Projects retrieved successfully',
  })
  async findAll(
    @Query() paginationDto: PaginationDto,
    @Query('fiscalYearId') fiscalYearId?: string,
    @Query('planId') planId?: string,
  ) {
    const filters = { fiscalYearId, planId };
    return this.projectService.findAll(paginationDto, filters);
  }

  @Get(':id')
  @RequirePermissions('planning:read')
  @ApiOperation({ summary: 'Get project by ID' })
  @ApiResponse({
    status: 200,
    description: 'Project retrieved successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Project not found',
  })
  async findOne(@Param('id') id: string) {
    return this.projectService.findOne(id);
  }

  @Put(':id/submit')
  @RequirePermissions('planning:update')
  @ApiOperation({ summary: 'Submit project for approval' })
  @ApiResponse({
    status: 200,
    description: 'Project submitted for approval successfully',
  })
  async submitForApproval(
    @Param('id') id: string,
    @CurrentUser('id') submittedBy: string,
  ) {
    return this.projectService.submitForApproval(id, submittedBy);
  }

  @Put(':id/progress')
  @RequirePermissions('planning:update')
  @ApiOperation({ summary: 'Update project progress' })
  @ApiResponse({
    status: 200,
    description: 'Project progress updated successfully',
  })
  async updateProgress(
    @Param('id') id: string,
    @Body() data: { progressPercentage: number; progressNote?: string },
    @CurrentUser('id') updatedBy: string,
  ) {
    return this.projectService.updateProgress(id, data, updatedBy);
  }
}
