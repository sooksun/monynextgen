'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, Package, BarChart3, AlertTriangle, TrendingDown, TrendingUp, DollarSign } from 'lucide-react';
import Link from 'next/link';

interface InventoryItem {
  id: string;
  code: string;
  name: string;
  category: string;
  unit: string;
  currentStock: string;
  reorderPoint: string;
  averageCost: string;
  status: string;
}

interface InventoryStats {
  totalItems: number;
  lowStockItems: number;
  totalStockValue: number;
  categories: number;
}

interface CategorySummary {
  category: string;
  count: number;
  value: number;
}

export default function InventoryPage() {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [stats, setStats] = useState<InventoryStats>({
    totalItems: 0,
    lowStockItems: 0,
    totalStockValue: 0,
    categories: 0,
  });
  const [categorySummary, setCategorySummary] = useState<CategorySummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem('token');
        
        // Fetch inventory items
        const itemsResponse = await fetch('/api/inventory/items', {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });
        if (itemsResponse.ok) {
          const itemsData = await itemsResponse.json();
          const itemsList = itemsData.data || [];
          setItems(itemsList);
          
          // Calculate stats
          const lowStock = itemsList.filter((item: InventoryItem) => 
            parseFloat(item.currentStock) <= parseFloat(item.reorderPoint)
          ).length;
          
          const totalValue = itemsList.reduce((sum: number, item: InventoryItem) => 
            sum + (parseFloat(item.currentStock) * parseFloat(item.averageCost || '0')), 0
          );
          
          const categories = [...new Set(itemsList.map((item: InventoryItem) => item.category))];
          
          setStats({
            totalItems: itemsList.length,
            lowStockItems: lowStock,
            totalStockValue: totalValue,
            categories: categories.length,
          });

          // Calculate category summary
          const categoryStats = categories.map(category => {
            const categoryItems = itemsList.filter((item: InventoryItem) => item.category === category);
            const categoryValue = categoryItems.reduce((sum: number, item: InventoryItem) => 
              sum + (parseFloat(item.currentStock) * parseFloat(item.averageCost || '0')), 0
            );
            return {
              category: getCategoryDisplayName(category),
              count: categoryItems.length,
              value: categoryValue,
            };
          });
          setCategorySummary(categoryStats);
        }

        // You could also fetch low stock items separately
        // const lowStockResponse = await fetch('/api/inventory/items/low-stock', ...)

      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const getCategoryDisplayName = (category: string) => {
    const categoryMap: Record<string, string> = {
      'office_supplies': 'วัสดุสำนักงาน',
      'teaching_materials': 'วัสดุการเรียนการสอน',
      'computer_equipment': 'ครุภัณฑ์คอมพิวเตอร์',
      'furniture': 'เฟอร์นิเจอร์',
      'cleaning_supplies': 'วัสดุทำความสะอาด',
      'maintenance_supplies': 'วัสดุซ่อมบำรุง',
      'laboratory_equipment': 'อุปกรณ์ห้องปฏิบัติการ',
      'books_publications': 'หนังสือและสิ่งพิมพ์',
      'other': 'อื่นๆ',
    };
    return categoryMap[category] || category;
  };

  const getStockStatus = (currentStock: string, reorderPoint: string) => {
    const current = parseFloat(currentStock);
    const reorder = parseFloat(reorderPoint);
    
    if (current === 0) {
      return { text: 'หมด', color: 'bg-red-100 text-red-800' };
    } else if (current <= reorder) {
      return { text: 'ใกล้หมด', color: 'bg-yellow-100 text-yellow-800' };
    } else {
      return { text: 'ปกติ', color: 'bg-green-100 text-green-800' };
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">คลังพัสดุ</h1>
          <p className="text-gray-600 mt-1">จัดการสินค้าคงคลัง การเข้า-ออก และการติดตามสต็อก</p>
        </div>
        <div className="flex space-x-2">
          <Link href="/inventory/items/new">
            <Button className="bg-blue-600 hover:bg-blue-700">
              <Plus className="w-4 h-4 mr-2" />
              เพิ่มรายการ
            </Button>
          </Link>
          <Link href="/inventory/receive">
            <Button variant="outline">
              <Package className="w-4 h-4 mr-2" />
              รับเข้าสต็อก
            </Button>
          </Link>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Package className="h-8 w-8 text-blue-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">รายการทั้งหมด</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalItems}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <AlertTriangle className="h-8 w-8 text-yellow-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">สต็อกใกล้หมด</p>
                <p className="text-2xl font-bold text-gray-900">{stats.lowStockItems}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <DollarSign className="h-8 w-8 text-green-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">มูลค่าสต็อกรวม</p>
                <p className="text-2xl font-bold text-gray-900">
                  ฿{stats.totalStockValue.toLocaleString()}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <BarChart3 className="h-8 w-8 text-purple-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">หมวดหมู่</p>
                <p className="text-2xl font-bold text-gray-900">{stats.categories}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Category Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <BarChart3 className="w-5 h-5 mr-2" />
            สรุปตามหมวดหมู่
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {categorySummary.map((cat, index) => (
              <div key={index} className="p-4 bg-gray-50 rounded-lg">
                <h4 className="font-medium text-gray-900">{cat.category}</h4>
                <div className="mt-2 flex justify-between">
                  <span className="text-sm text-gray-600">{cat.count} รายการ</span>
                  <span className="text-sm font-medium">฿{cat.value.toLocaleString()}</span>
                </div>
              </div>
            ))}
            {categorySummary.length === 0 && (
              <p className="text-center text-gray-500 py-8 col-span-full">ไม่มีข้อมูลหมวดหมู่</p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Recent Items */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center">
              <Package className="w-5 h-5 mr-2" />
              รายการล่าสุด
            </span>
            <Link href="/inventory/items">
              <Button variant="outline" size="sm">
                ดูทั้งหมด
              </Button>
            </Link>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {items.slice(0, 8).map((item) => {
              const stockStatus = getStockStatus(item.currentStock, item.reorderPoint);
              return (
                <div key={item.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div>
                      <p className="font-medium text-gray-900">{item.code}</p>
                      <p className="text-sm text-gray-600">{item.name}</p>
                      <p className="text-xs text-gray-500">{getCategoryDisplayName(item.category)}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-gray-900">
                      {parseFloat(item.currentStock).toLocaleString()} {item.unit}
                    </p>
                    <span className={`inline-flex px-2 py-1 text-xs rounded-full ${stockStatus.color}`}>
                      {stockStatus.text}
                    </span>
                    <p className="text-xs text-gray-500 mt-1">
                      ราคาเฉลี่ย: ฿{parseFloat(item.averageCost || '0').toLocaleString()}
                    </p>
                  </div>
                </div>
              );
            })}
            {items.length === 0 && (
              <p className="text-center text-gray-500 py-8">ไม่มีข้อมูลรายการ</p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>การดำเนินการ</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Link href="/inventory/items">
              <Button variant="outline" className="w-full h-20 flex flex-col">
                <Package className="w-6 h-6 mb-2" />
                <span>จัดการรายการ</span>
              </Button>
            </Link>
            <Link href="/inventory/receive">
              <Button variant="outline" className="w-full h-20 flex flex-col">
                <TrendingUp className="w-6 h-6 mb-2" />
                <span>รับเข้าสต็อก</span>
              </Button>
            </Link>
            <Link href="/inventory/issue">
              <Button variant="outline" className="w-full h-20 flex flex-col">
                <TrendingDown className="w-6 h-6 mb-2" />
                <span>เบิกจ่าย</span>
              </Button>
            </Link>
            <Link href="/inventory/reports">
              <Button variant="outline" className="w-full h-20 flex flex-col">
                <BarChart3 className="w-6 h-6 mb-2" />
                <span>รายงาน</span>
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
