'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, Calendar, Target, TrendingUp, DollarSign } from 'lucide-react';
import Link from 'next/link';

interface FiscalYear {
  id: string;
  year: number;
  name: string;
  startDate: string;
  endDate: string;
  status: string;
  carryOverAmount: string;
}

interface BudgetHead {
  id: string;
  code: string;
  name: string;
  category: string;
  ratePerStudent: string;
  fiscalYear: FiscalYear;
}

export default function PlanningPage() {
  const [fiscalYear, setFiscalYear] = useState<FiscalYear | null>(null);
  const [budgetHeads, setBudgetHeads] = useState<BudgetHead[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem('token');
        
        // Fetch current fiscal year
        const fiscalResponse = await fetch('/api/fiscal-years/current', {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });
        if (fiscalResponse.ok) {
          const fiscalData = await fiscalResponse.json();
          setFiscalYear(fiscalData);
        }

        // Fetch budget heads
        const budgetResponse = await fetch('/api/budget-heads', {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });
        if (budgetResponse.ok) {
          const budgetData = await budgetResponse.json();
          setBudgetHeads(budgetData);
        }
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const totalBudget = budgetHeads.reduce((sum, head) => 
    sum + parseFloat(head.ratePerStudent || '0'), 0
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">การวางแผนและงบประมาณ</h1>
          <p className="text-gray-600 mt-1">จัดการนโยบาย แผนงาน และงบประมาณของสถานศึกษา</p>
        </div>
        <div className="flex space-x-2">
          <Link href="/planning/policies/new">
            <Button className="bg-blue-600 hover:bg-blue-700">
              <Plus className="w-4 h-4 mr-2" />
              สร้างนโยบาย
            </Button>
          </Link>
          <Link href="/planning/projects/new">
            <Button variant="outline">
              <Plus className="w-4 h-4 mr-2" />
              สร้างโครงการ
            </Button>
          </Link>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Calendar className="h-8 w-8 text-blue-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">ปีงบประมาณปัจจุบัน</p>
                <p className="text-2xl font-bold text-gray-900">
                  {fiscalYear ? fiscalYear.year : 'ไม่มีข้อมูล'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Target className="h-8 w-8 text-green-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">หัวข้องบประมาณ</p>
                <p className="text-2xl font-bold text-gray-900">{budgetHeads.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <DollarSign className="h-8 w-8 text-yellow-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">งบประมาณรวม/นักเรียน</p>
                <p className="text-2xl font-bold text-gray-900">
                  ฿{totalBudget.toLocaleString()}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <TrendingUp className="h-8 w-8 text-purple-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">สถานะ</p>
                <p className="text-2xl font-bold text-gray-900">
                  {fiscalYear?.status === 'draft' ? 'ร่าง' : 
                   fiscalYear?.status === 'approved' ? 'อนุมัติ' : 'ไม่ระบุ'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Current Fiscal Year Info */}
      {fiscalYear && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Calendar className="w-5 h-5 mr-2" />
              ข้อมูลปีงบประมาณ {fiscalYear.name}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <p className="text-sm font-medium text-gray-600">วันที่เริ่มต้น</p>
                <p className="text-lg font-semibold">
                  {new Date(fiscalYear.startDate).toLocaleDateString('th-TH')}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">วันที่สิ้นสุด</p>
                <p className="text-lg font-semibold">
                  {new Date(fiscalYear.endDate).toLocaleDateString('th-TH')}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">ยอดยกมา</p>
                <p className="text-lg font-semibold">
                  ฿{parseFloat(fiscalYear.carryOverAmount).toLocaleString()}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Budget Heads */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center">
              <Target className="w-5 h-5 mr-2" />
              หัวข้องบประมาณ
            </span>
            <Link href="/planning/budget-heads">
              <Button variant="outline" size="sm">
                ดูทั้งหมด
              </Button>
            </Link>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {budgetHeads.slice(0, 5).map((head) => (
              <div key={head.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900">{head.code} - {head.name}</p>
                  <p className="text-sm text-gray-600">หมวด: {head.category}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-gray-900">
                    ฿{parseFloat(head.ratePerStudent).toLocaleString()}
                  </p>
                  <p className="text-sm text-gray-600">ต่อนักเรียน</p>
                </div>
              </div>
            ))}
            {budgetHeads.length === 0 && (
              <p className="text-center text-gray-500 py-8">ไม่มีข้อมูลหัวข้องบประมาณ</p>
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
            <Link href="/planning/policies">
              <Button variant="outline" className="w-full h-20 flex flex-col">
                <Target className="w-6 h-6 mb-2" />
                <span>จัดการนโยบาย</span>
              </Button>
            </Link>
            <Link href="/planning/plans">
              <Button variant="outline" className="w-full h-20 flex flex-col">
                <Calendar className="w-6 h-6 mb-2" />
                <span>จัดการแผนงาน</span>
              </Button>
            </Link>
            <Link href="/planning/projects">
              <Button variant="outline" className="w-full h-20 flex flex-col">
                <TrendingUp className="w-6 h-6 mb-2" />
                <span>จัดการโครงการ</span>
              </Button>
            </Link>
            <Link href="/planning/budget-heads">
              <Button variant="outline" className="w-full h-20 flex flex-col">
                <DollarSign className="w-6 h-6 mb-2" />
                <span>จัดการงบประมาณ</span>
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
