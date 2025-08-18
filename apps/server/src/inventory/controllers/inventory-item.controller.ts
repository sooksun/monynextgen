import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  Req,
  HttpStatus,
  HttpCode,
} from '@nestjs/common';
import { 
  InventoryItemService, 
  CreateInventoryItemDto, 
  UpdateInventoryItemDto 
} from '../services/inventory-item.service';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { Roles } from '../../auth/decorators/roles.decorator';
import { UserRole } from '../../users/entities/user.entity';

// Import enums
enum ItemCategory {
  OFFICE_SUPPLIES = 'office_supplies',
  TEACHING_MATERIALS = 'teaching_materials',
  COMPUTER_EQUIPMENT = 'computer_equipment',
  FURNITURE = 'furniture',
  CLEANING_SUPPLIES = 'cleaning_supplies',
  MAINTENANCE_SUPPLIES = 'maintenance_supplies',
  LABORATORY_EQUIPMENT = 'laboratory_equipment',
  BOOKS_PUBLICATIONS = 'books_publications',
  OTHER = 'other',
}

enum ItemStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  DISCONTINUED = 'discontinued',
}

interface AuthenticatedRequest extends Request {
  user: {
    id: string;
    username: string;
    roles: string[];
  };
}

@Controller('inventory/items')
@UseGuards(JwtAuthGuard, RolesGuard)
export class InventoryItemController {
  constructor(private readonly inventoryItemService: InventoryItemService) {}

  @Post()
  @Roles(UserRole.INVENTORY_OFFICER, UserRole.DIRECTOR)
  async create(@Body() createDto: CreateInventoryItemDto, @Req() req: AuthenticatedRequest) {
    const item = await this.inventoryItemService.create(createDto, req.user.id);
    return {
      statusCode: HttpStatus.CREATED,
      message: 'Inventory item created successfully',
      data: item,
    };
  }

  @Get()
  @Roles(UserRole.INVENTORY_OFFICER, UserRole.DIRECTOR, UserRole.PROJECT_OWNER)
  async findAll(
    @Query('page') page = 1,
    @Query('limit') limit = 10,
    @Query('search') search?: string,
    @Query('category') category?: ItemCategory,
    @Query('status') status?: ItemStatus,
    @Query('lowStock') lowStock?: boolean,
  ) {
    const result = await this.inventoryItemService.findAll(
      parseInt(String(page), 10),
      parseInt(String(limit), 10),
      search,
      category,
      status,
      lowStock
    );
    
    return {
      statusCode: HttpStatus.OK,
      message: 'Inventory items retrieved successfully',
      ...result,
    };
  }

  @Get('active')
  @Roles(UserRole.INVENTORY_OFFICER, UserRole.DIRECTOR, UserRole.PROJECT_OWNER)
  async getActiveItems() {
    const items = await this.inventoryItemService.getActiveItems();
    return {
      statusCode: HttpStatus.OK,
      message: 'Active inventory items retrieved successfully',
      data: items,
    };
  }

  @Get('low-stock')
  @Roles(UserRole.INVENTORY_OFFICER, UserRole.DIRECTOR)
  async getLowStockItems() {
    const items = await this.inventoryItemService.getLowStockItems();
    return {
      statusCode: HttpStatus.OK,
      message: 'Low stock items retrieved successfully',
      data: items,
    };
  }

  @Get('stock-value')
  @Roles(UserRole.INVENTORY_OFFICER, UserRole.DIRECTOR, UserRole.FINANCE_OFFICER)
  async getStockValue() {
    const value = await this.inventoryItemService.getStockValue();
    return {
      statusCode: HttpStatus.OK,
      message: 'Stock value retrieved successfully',
      data: value,
    };
  }

  @Get('category/:category')
  @Roles(UserRole.INVENTORY_OFFICER, UserRole.DIRECTOR, UserRole.PROJECT_OWNER)
  async getItemsByCategory(@Param('category') category: ItemCategory) {
    const items = await this.inventoryItemService.getItemsByCategory(category);
    return {
      statusCode: HttpStatus.OK,
      message: 'Items by category retrieved successfully',
      data: items,
    };
  }

  @Get(':id')
  @Roles(UserRole.INVENTORY_OFFICER, UserRole.DIRECTOR, UserRole.PROJECT_OWNER)
  async findOne(@Param('id') id: string) {
    const item = await this.inventoryItemService.findOne(id);
    return {
      statusCode: HttpStatus.OK,
      message: 'Inventory item retrieved successfully',
      data: item,
    };
  }

  @Patch(':id')
  @Roles(UserRole.INVENTORY_OFFICER, UserRole.DIRECTOR)
  async update(
    @Param('id') id: string,
    @Body() updateDto: UpdateInventoryItemDto,
    @Req() req: AuthenticatedRequest,
  ) {
    const item = await this.inventoryItemService.update(id, updateDto, req.user.id);
    return {
      statusCode: HttpStatus.OK,
      message: 'Inventory item updated successfully',
      data: item,
    };
  }

  @Patch(':id/status')
  @Roles(UserRole.INVENTORY_OFFICER, UserRole.DIRECTOR)
  async updateStatus(
    @Param('id') id: string,
    @Body() body: { status: ItemStatus },
    @Req() req: AuthenticatedRequest,
  ) {
    const item = await this.inventoryItemService.updateStatus(id, body.status, req.user.id);
    return {
      statusCode: HttpStatus.OK,
      message: 'Item status updated successfully',
      data: item,
    };
  }

  @Delete(':id')
  @Roles(UserRole.DIRECTOR)
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id') id: string) {
    await this.inventoryItemService.remove(id);
    return {
      statusCode: HttpStatus.NO_CONTENT,
      message: 'Inventory item deleted successfully',
    };
  }

  @Post('seed')
  @Roles(UserRole.DIRECTOR)
  async seedDefaultItems() {
    await this.inventoryItemService.seedDefaultCategories();
    return {
      statusCode: HttpStatus.OK,
      message: 'Default inventory items seeded successfully',
    };
  }
}
