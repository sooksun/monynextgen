import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NotFoundException } from '@nestjs/common';
import { FiscalYearService } from './fiscal-year.service';
import { FiscalYear } from '../entities/fiscal-year.entity';
import { AuditService } from '../../common/services/audit.service';

describe('FiscalYearService', () => {
  let service: FiscalYearService;
  let repository: Repository<FiscalYear>;
  let auditService: AuditService;

  const mockRepository = {
    find: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    remove: jest.fn(),
  };

  const mockAuditService = {
    log: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FiscalYearService,
        {
          provide: getRepositoryToken(FiscalYear),
          useValue: mockRepository,
        },
        {
          provide: AuditService,
          useValue: mockAuditService,
        },
      ],
    }).compile();

    service = module.get<FiscalYearService>(FiscalYearService);
    repository = module.get<Repository<FiscalYear>>(getRepositoryToken(FiscalYear));
    auditService = module.get<AuditService>(AuditService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('findAll', () => {
    it('should return all fiscal years ordered by year DESC', async () => {
      const expectedFiscalYears = [
        { id: '1', year: 2024, startDate: new Date('2023-10-01'), endDate: new Date('2024-09-30') },
        { id: '2', year: 2023, startDate: new Date('2022-10-01'), endDate: new Date('2023-09-30') },
      ];
      mockRepository.find.mockResolvedValue(expectedFiscalYears);

      const result = await service.findAll();

      expect(mockRepository.find).toHaveBeenCalledWith({
        order: { year: 'DESC' },
      });
      expect(result).toEqual(expectedFiscalYears);
    });
  });

  describe('findOne', () => {
    it('should return a fiscal year by id with relations', async () => {
      const expectedFiscalYear = {
        id: '1',
        year: 2024,
        startDate: new Date('2023-10-01'),
        endDate: new Date('2024-09-30'),
        budgetHeads: [],
        policies: [],
        projects: [],
      };
      mockRepository.findOne.mockResolvedValue(expectedFiscalYear);

      const result = await service.findOne('1');

      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { id: '1' },
        relations: ['budgetHeads', 'policies', 'projects'],
      });
      expect(result).toEqual(expectedFiscalYear);
    });

    it('should throw NotFoundException if fiscal year not found', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne('1')).rejects.toThrow(NotFoundException);
      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { id: '1' },
        relations: ['budgetHeads', 'policies', 'projects'],
      });
    });
  });

  describe('getCurrentFiscalYear', () => {
    it('should return current fiscal year based on today\'s date', async () => {
      const currentDate = new Date();
      const expectedStartDate = new Date(currentDate.getFullYear() - 1, 9, 1); // October 1st
      const expectedEndDate = new Date(currentDate.getFullYear(), 8, 30); // September 30th
      
      const expectedFiscalYear = {
        id: '1',
        year: currentDate.getFullYear(),
        startDate: expectedStartDate,
        endDate: expectedEndDate,
      };
      
      mockRepository.findOne.mockResolvedValue(expectedFiscalYear);

      const result = await service.getCurrentFiscalYear();

      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: {
          startDate: expectedStartDate,
          endDate: expectedEndDate,
        },
      });
      expect(result).toEqual(expectedFiscalYear);
    });

    it('should return null if no current fiscal year found', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      const result = await service.getCurrentFiscalYear();

      expect(result).toBeNull();
    });
  });
});
