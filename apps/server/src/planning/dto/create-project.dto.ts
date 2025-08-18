import {
  IsString,
  IsDate,
  IsOptional,
  IsArray,
  IsNumber,
  IsUUID,
  MinLength,
  MaxLength,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateProjectDto {
  @ApiProperty({
    description: 'Project code (unique)',
    example: 'PRJ-2567-001',
  })
  @IsString()
  @MinLength(1)
  @MaxLength(50)
  code: string;

  @ApiProperty({
    description: 'Project name',
    example: 'ระบบจัดการสำนักงานดิจิทัล',
  })
  @IsString()
  @MinLength(1)
  @MaxLength(255)
  name: string;

  @ApiProperty({
    description: 'Project description',
    example: 'โครงการพัฒนาระบบจัดการสำนักงานดิจิทัลสำหรับโรงเรียน',
  })
  @IsString()
  description: string;

  @ApiPropertyOptional({
    description: 'Project objective',
  })
  @IsOptional()
  @IsString()
  objective?: string;

  @ApiPropertyOptional({
    description: 'Expected outcomes',
    type: [String],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  expectedOutcomes?: string[];

  @ApiProperty({
    description: 'Project start date',
    example: '2024-01-01',
  })
  @Type(() => Date)
  @IsDate()
  startDate: Date;

  @ApiProperty({
    description: 'Project end date',
    example: '2024-12-31',
  })
  @Type(() => Date)
  @IsDate()
  endDate: Date;

  @ApiProperty({
    description: 'Total budget amount',
    example: 1000000,
  })
  @IsNumber()
  @Min(0)
  totalBudget: number;

  @ApiPropertyOptional({
    description: 'Project manager user ID',
  })
  @IsOptional()
  @IsUUID()
  projectManager?: string;

  @ApiPropertyOptional({
    description: 'Department',
    example: 'ฝ่ายเทคโนโลยี',
  })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  department?: string;

  @ApiProperty({
    description: 'Fiscal year ID',
  })
  @IsUUID()
  fiscalYearId: string;

  @ApiProperty({
    description: 'Plan ID',
  })
  @IsUUID()
  planId: string;

  @ApiPropertyOptional({
    description: 'Budget allocations',
    type: [Object],
  })
  @IsOptional()
  @IsArray()
  budgetAllocations?: Array<{
    budgetHeadId: string;
    plannedAmount: number;
    remarks?: string;
  }>;
}
