import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConflictException, NotFoundException, BadRequestException } from '@nestjs/common';
import { APInvoiceService, CreateAPInvoiceDto } from './ap-invoice.service';
import { APInvoice } from '../entities/ap-invoice.entity';
import { Contract } from '../../procurement/entities/contract.entity';
import { Vendor } from '../../procurement/entities/vendor.entity';
import { GoodsReceipt } from '../../procurement/entities/goods-receipt.entity';
import { ProjectBudget } from '../../planning/entities/project-budget.entity';

describe('APInvoiceService', () => {
  let service: APInvoiceService;
  let apInvoiceRepository: Repository<APInvoice>;
  let contractRepository: Repository<Contract>;
  let vendorRepository: Repository<Vendor>;
  let goodsReceiptRepository: Repository<GoodsReceipt>;
  let projectBudgetRepository: Repository<ProjectBudget>;

  const mockApInvoiceRepository = {
    findOne: jest.fn(),
    find: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    remove: jest.fn(),
    createQueryBuilder: jest.fn(),
    update: jest.fn(),
  };

  const mockContractRepository = {
    findOne: jest.fn(),
  };

  const mockVendorRepository = {
    findOne: jest.fn(),
  };

  const mockGoodsReceiptRepository = {
    findOne: jest.fn(),
  };

  const mockProjectBudgetRepository = {
    find: jest.fn(),
    update: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        APInvoiceService,
        {
          provide: getRepositoryToken(APInvoice),
          useValue: mockApInvoiceRepository,
        },
        {
          provide: getRepositoryToken(Contract),
          useValue: mockContractRepository,
        },
        {
          provide: getRepositoryToken(Vendor),
          useValue: mockVendorRepository,
        },
        {
          provide: getRepositoryToken(GoodsReceipt),
          useValue: mockGoodsReceiptRepository,
        },
        {
          provide: getRepositoryToken(ProjectBudget),
          useValue: mockProjectBudgetRepository,
        },
      ],
    }).compile();

    service = module.get<APInvoiceService>(APInvoiceService);
    apInvoiceRepository = module.get<Repository<APInvoice>>(getRepositoryToken(APInvoice));
    contractRepository = module.get<Repository<Contract>>(getRepositoryToken(Contract));
    vendorRepository = module.get<Repository<Vendor>>(getRepositoryToken(Vendor));
    goodsReceiptRepository = module.get<Repository<GoodsReceipt>>(getRepositoryToken(GoodsReceipt));
    projectBudgetRepository = module.get<Repository<ProjectBudget>>(getRepositoryToken(ProjectBudget));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    const createDto: CreateAPInvoiceDto = {
      invoiceNo: 'INV-001',
      vendorId: 'vendor-1',
      invoiceType: 'goods' as any,
      invoiceDate: new Date(),
      grossAmount: 1000,
      vatRate: 7,
      withholdingTaxRate: 3,
      netAmount: 1040,
    };

    it('should create an invoice successfully', async () => {
      const vendor = { id: 'vendor-1', name: 'Test Vendor' };
      const expectedInvoice = { id: '1', ...createDto };

      mockApInvoiceRepository.findOne.mockResolvedValue(null);
      mockVendorRepository.findOne.mockResolvedValue(vendor);
      mockApInvoiceRepository.create.mockReturnValue(expectedInvoice);
      mockApInvoiceRepository.save.mockResolvedValue(expectedInvoice);

      const result = await service.create(createDto, 'user1');

      expect(mockApInvoiceRepository.findOne).toHaveBeenCalledWith({
        where: { invoiceNo: createDto.invoiceNo },
      });
      expect(mockVendorRepository.findOne).toHaveBeenCalledWith({
        where: { id: createDto.vendorId },
      });
      expect(result).toEqual(expectedInvoice);
    });

    it('should throw ConflictException if invoice number already exists', async () => {
      mockApInvoiceRepository.findOne.mockResolvedValue({ id: '1', invoiceNo: 'INV-001' });

      await expect(service.create(createDto, 'user1')).rejects.toThrow(ConflictException);
    });

    it('should throw NotFoundException if vendor not found', async () => {
      mockApInvoiceRepository.findOne.mockResolvedValue(null);
      mockVendorRepository.findOne.mockResolvedValue(null);

      await expect(service.create(createDto, 'user1')).rejects.toThrow(NotFoundException);
    });

    it('should validate contract vendor if contract is provided', async () => {
      const createDtoWithContract = { ...createDto, contractId: 'contract-1' };
      const vendor = { id: 'vendor-1', name: 'Test Vendor' };
      const contract = { id: 'contract-1', vendorId: 'vendor-2', project: {} };

      mockApInvoiceRepository.findOne.mockResolvedValue(null);
      mockVendorRepository.findOne.mockResolvedValue(vendor);
      mockContractRepository.findOne.mockResolvedValue(contract);

      await expect(service.create(createDtoWithContract, 'user1')).rejects.toThrow(BadRequestException);
    });

    it('should calculate amounts correctly', async () => {
      const vendor = { id: 'vendor-1', name: 'Test Vendor' };
      const createDtoMinimal = {
        invoiceNo: 'INV-002',
        vendorId: 'vendor-1',
        invoiceType: 'goods' as any,
        invoiceDate: new Date(),
        grossAmount: 1000,
        netAmount: 1000,
      };

      mockApInvoiceRepository.findOne.mockResolvedValue(null);
      mockVendorRepository.findOne.mockResolvedValue(vendor);
      mockApInvoiceRepository.create.mockImplementation((data) => data);
      mockApInvoiceRepository.save.mockImplementation((data) => data);

      const result = await service.create(createDtoMinimal, 'user1');

      expect(mockApInvoiceRepository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          grossAmount: 1000,
          vatRate: 0,
          vatAmount: 0,
          withholdingTaxRate: 0,
          withholdingTaxAmount: 0,
          netAmount: 1000,
        })
      );
    });
  });

  describe('findOne', () => {
    it('should return an invoice by id with relations', async () => {
      const expectedInvoice = {
        id: '1',
        invoiceNo: 'INV-001',
        vendor: { id: 'vendor-1', name: 'Test Vendor' },
        contract: null,
        goodsReceipt: null,
        payments: [],
      };
      mockApInvoiceRepository.findOne.mockResolvedValue(expectedInvoice);

      const result = await service.findOne('1');

      expect(mockApInvoiceRepository.findOne).toHaveBeenCalledWith({
        where: { id: '1' },
        relations: ['vendor', 'contract', 'goodsReceipt', 'payments'],
      });
      expect(result).toEqual(expectedInvoice);
    });

    it('should throw NotFoundException if invoice not found', async () => {
      mockApInvoiceRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne('1')).rejects.toThrow(NotFoundException);
    });
  });

  describe('updateStatus', () => {
    it('should update status from draft to submitted', async () => {
      const invoice = {
        id: '1',
        status: 'draft',
        vendor: {},
        contract: null,
        goodsReceipt: null,
        payments: [],
      };
      
      mockApInvoiceRepository.findOne
        .mockResolvedValueOnce(invoice)
        .mockResolvedValueOnce({ ...invoice, status: 'submitted' });
      mockApInvoiceRepository.save.mockResolvedValue({ ...invoice, status: 'submitted' });

      const result = await service.updateStatus('1', 'submitted' as any, 'user1');

      expect(mockApInvoiceRepository.save).toHaveBeenCalledWith(
        expect.objectContaining({
          status: 'submitted',
          updatedBy: 'user1',
        })
      );
    });

    it('should throw BadRequestException for invalid status transition', async () => {
      const invoice = {
        id: '1',
        status: 'paid',
        vendor: {},
        contract: null,
        goodsReceipt: null,
        payments: [],
      };
      
      mockApInvoiceRepository.findOne.mockResolvedValue(invoice);

      await expect(service.updateStatus('1', 'draft' as any, 'user1')).rejects.toThrow(BadRequestException);
    });
  });

  describe('findAll', () => {
    it('should return paginated invoices with filters', async () => {
      const mockQueryBuilder = {
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        getManyAndCount: jest.fn().mockResolvedValue([
          [{ id: '1', invoiceNo: 'INV-001' }],
          1
        ]),
      };

      mockApInvoiceRepository.createQueryBuilder.mockReturnValue(mockQueryBuilder);

      const result = await service.findAll(1, 10, 'INV', 'draft' as any);

      expect(result).toEqual({
        data: [{ id: '1', invoiceNo: 'INV-001' }],
        total: 1,
        page: 1,
        limit: 10,
        totalPages: 1,
      });
    });
  });

  describe('getStatusSummary', () => {
    it('should return status counts', async () => {
      const mockQueryBuilder = {
        select: jest.fn().mockReturnThis(),
        addSelect: jest.fn().mockReturnThis(),
        groupBy: jest.fn().mockReturnThis(),
        getRawMany: jest.fn().mockResolvedValue([
          { status: 'draft', count: '5' },
          { status: 'submitted', count: '3' },
        ]),
      };

      mockApInvoiceRepository.createQueryBuilder.mockReturnValue(mockQueryBuilder);

      const result = await service.getStatusSummary();

      expect(result.draft).toBe(5);
      expect(result.submitted).toBe(3);
      expect(result.verified).toBe(0);
    });
  });
});
