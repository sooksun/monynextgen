import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { ProcurementMethodService, CreateProcurementMethodDto } from './procurement-method.service';
import { ProcurementMethod } from '../entities/procurement-method.entity';

describe('ProcurementMethodService', () => {
  let service: ProcurementMethodService;
  let repository: Repository<ProcurementMethod>;

  const mockRepository = {
    findOne: jest.fn(),
    find: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    remove: jest.fn(),
    createQueryBuilder: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProcurementMethodService,
        {
          provide: getRepositoryToken(ProcurementMethod),
          useValue: mockRepository,
        },
      ],
    }).compile();

    service = module.get<ProcurementMethodService>(ProcurementMethodService);
    repository = module.get<Repository<ProcurementMethod>>(getRepositoryToken(ProcurementMethod));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    const createDto: CreateProcurementMethodDto = {
      code: 'SP',
      name: 'วิธีพิเศษ',
      description: 'การจัดซื้อจัดจ้างโดยวิธีพิเศษ',
      type: 'specific' as any,
      maxAmount: 100000,
      isActive: true,
    };

    it('should create a procurement method successfully', async () => {
      const expectedMethod = { id: '1', ...createDto };
      mockRepository.findOne.mockResolvedValue(null);
      mockRepository.create.mockReturnValue(expectedMethod);
      mockRepository.save.mockResolvedValue(expectedMethod);

      const result = await service.create(createDto, 'user1');

      expect(mockRepository.findOne).toHaveBeenCalledWith({ where: { code: createDto.code } });
      expect(mockRepository.create).toHaveBeenCalledWith({ ...createDto, createdBy: 'user1' });
      expect(mockRepository.save).toHaveBeenCalledWith(expectedMethod);
      expect(result).toEqual(expectedMethod);
    });

    it('should throw ConflictException if method with same code exists', async () => {
      mockRepository.findOne.mockResolvedValue({ id: '1', code: 'SP' });

      await expect(service.create(createDto, 'user1')).rejects.toThrow(ConflictException);
      expect(mockRepository.findOne).toHaveBeenCalledWith({ where: { code: createDto.code } });
    });
  });

  describe('findAll', () => {
    it('should return all procurement methods', async () => {
      const expectedMethods = [
        { id: '1', code: 'SP', name: 'วิธีพิเศษ' },
        { id: '2', code: 'EM', name: 'ตลาดอิเล็กทรอนิกส์' },
      ];
      mockRepository.find.mockResolvedValue(expectedMethods);

      const result = await service.findAll();

      expect(mockRepository.find).toHaveBeenCalledWith({ order: { code: 'ASC' } });
      expect(result).toEqual(expectedMethods);
    });
  });

  describe('findActive', () => {
    it('should return only active procurement methods', async () => {
      const expectedMethods = [
        { id: '1', code: 'SP', name: 'วิธีพิเศษ', isActive: true },
      ];
      mockRepository.find.mockResolvedValue(expectedMethods);

      const result = await service.findActive();

      expect(mockRepository.find).toHaveBeenCalledWith({
        where: { isActive: true },
        order: { code: 'ASC' },
      });
      expect(result).toEqual(expectedMethods);
    });
  });

  describe('findOne', () => {
    it('should return a procurement method by id', async () => {
      const expectedMethod = { id: '1', code: 'SP', name: 'วิธีพิเศษ' };
      mockRepository.findOne.mockResolvedValue(expectedMethod);

      const result = await service.findOne('1');

      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { id: '1' },
        relations: ['purchaseRequests'],
      });
      expect(result).toEqual(expectedMethod);
    });

    it('should throw NotFoundException if method not found', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne('1')).rejects.toThrow(NotFoundException);
    });
  });

  describe('findByAmountRange', () => {
    it('should return methods applicable for given amount', async () => {
      const mockQueryBuilder = {
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue([{ id: '1', code: 'SP' }]),
      };
      mockRepository.createQueryBuilder.mockReturnValue(mockQueryBuilder);

      const result = await service.findByAmountRange(50000);

      expect(mockRepository.createQueryBuilder).toHaveBeenCalledWith('method');
      expect(mockQueryBuilder.where).toHaveBeenCalledWith('method.isActive = :isActive', { isActive: true });
      expect(result).toEqual([{ id: '1', code: 'SP' }]);
    });
  });

  describe('update', () => {
    it('should update a procurement method successfully', async () => {
      const existingMethod = { id: '1', code: 'SP', name: 'วิธีพิเศษ' };
      const updateDto = { name: 'วิธีพิเศษปรับปรุง' };
      const updatedMethod = { ...existingMethod, ...updateDto };

      mockRepository.findOne.mockResolvedValue(existingMethod);
      mockRepository.save.mockResolvedValue(updatedMethod);

      const result = await service.update('1', updateDto, 'user1');

      expect(result.name).toBe('วิธีพิเศษปรับปรุง');
    });
  });

  describe('remove', () => {
    it('should remove a procurement method if no associations exist', async () => {
      const method = { id: '1', code: 'SP' };
      const mockQueryBuilder = {
        leftJoin: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        getOne: jest.fn().mockResolvedValue(null),
      };

      mockRepository.findOne.mockResolvedValue(method);
      mockRepository.createQueryBuilder.mockReturnValue(mockQueryBuilder);
      mockRepository.remove.mockResolvedValue(method);

      await service.remove('1');

      expect(mockRepository.remove).toHaveBeenCalledWith(method);
    });

    it('should throw ConflictException if method has associations', async () => {
      const method = { id: '1', code: 'SP' };
      const mockQueryBuilder = {
        leftJoin: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        getOne: jest.fn().mockResolvedValue({ id: '1' }),
      };

      mockRepository.findOne.mockResolvedValue(method);
      mockRepository.createQueryBuilder.mockReturnValue(mockQueryBuilder);

      await expect(service.remove('1')).rejects.toThrow(ConflictException);
    });
  });

  describe('seedDefaultMethods', () => {
    it('should seed default methods if they do not exist', async () => {
      mockRepository.findOne.mockResolvedValue(null);
      mockRepository.create.mockReturnValue({});
      mockRepository.save.mockResolvedValue({});

      await service.seedDefaultMethods();

      expect(mockRepository.findOne).toHaveBeenCalledTimes(6); // 3 methods x 2 calls each (findByCode + create)
    });
  });
});
