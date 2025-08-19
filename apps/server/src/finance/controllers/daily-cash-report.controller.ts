import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  Param,
  UseGuards,
  Req,
  HttpStatus,
} from '@nestjs/common';
import { DailyCashReportService } from '../services/daily-cash-report.service';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { Roles } from '../../auth/decorators/roles.decorator';
import { UserRole } from '../../users/entities/user.entity';

interface AuthenticatedRequest extends Request {
  user: {
    id: string;
    username: string;
    roles: string[];
  };
}

@Controller('finance/daily-cash-reports')
@UseGuards(JwtAuthGuard, RolesGuard)
export class DailyCashReportController {
  constructor(private readonly dailyCashReportService: DailyCashReportService) {}

  @Post('generate')
  @Roles(UserRole.FINANCE_OFFICER, UserRole.DIRECTOR)
  async generate(@Body() body: { date?: string; notes?: string }, @Req() req: AuthenticatedRequest) {
    const date = body.date ? new Date(body.date) : new Date();
    const report = await this.dailyCashReportService.generateForDate(date, req.user.id, body.notes);
    return {
      statusCode: HttpStatus.CREATED,
      message: 'Daily cash report generated successfully',
      data: report,
    };
  }

  @Post(':id/finalize')
  @Roles(UserRole.DIRECTOR)
  async finalize(@Param('id') id: string, @Body() body: { notes?: string }, @Req() req: AuthenticatedRequest) {
    const report = await this.dailyCashReportService.finalizeReport(id, req.user.id, body.notes);
    return {
      statusCode: HttpStatus.OK,
      message: 'Daily cash report finalized successfully',
      data: report,
    };
  }

  @Get()
  @Roles(UserRole.FINANCE_OFFICER, UserRole.DIRECTOR)
  async list(
    @Query('page') page = 1,
    @Query('limit') limit = 10,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    const start = startDate ? new Date(startDate) : undefined;
    const end = endDate ? new Date(endDate) : undefined;
    const result = await this.dailyCashReportService.findAll(
      parseInt(String(page), 10),
      parseInt(String(limit), 10),
      start,
      end,
    );
    return {
      statusCode: HttpStatus.OK,
      message: 'Daily cash reports retrieved successfully',
      ...result,
    };
  }

  @Get('by-date')
  @Roles(UserRole.FINANCE_OFFICER, UserRole.DIRECTOR)
  async getByDate(@Query('date') dateStr: string) {
    const date = dateStr ? new Date(dateStr) : new Date();
    const report = await this.dailyCashReportService.getByDate(date);
    return {
      statusCode: HttpStatus.OK,
      message: 'Daily cash report retrieved successfully',
      data: report,
    };
  }
}

