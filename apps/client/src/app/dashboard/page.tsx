'use client';

import { useAuth } from '@/lib/auth-context';
import DashboardLayout from '@/components/layout/DashboardLayout';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { formatCurrency, formatNumber } from '@/lib/utils';
import {
  DollarSign,
  FileText,
  ShoppingCart,
  Package,
  TrendingUp,
  Users,
  Calendar,
  Target,
} from 'lucide-react';
import Link from 'next/link';

export default function DashboardPage() {
  const { user } = useAuth();

  // Mock data - replace with real API calls
  const stats = [
    {
      name: 'งบประมาณทั้งหมด',
      value: formatCurrency(50000000),
      change: '+4.75%',
      changeType: 'positive',
      icon: DollarSign,
      href: '/planning',
    },
    {
      name: 'โครงการที่ดำเนินการ',
      value: formatNumber(24),
      change: '+54.02%',
      changeType: 'positive',
      icon: Target,
      href: '/planning/projects',
    },
    {
      name: 'ใบสั่งซื้อรอดำเนินการ',
      value: formatNumber(12),
      change: '-1.39%',
      changeType: 'negative',
      icon: ShoppingCart,
      href: '/procurement',
    },
    {
      name: 'รายการในคลัง',
      value: formatNumber(1847),
      change: '+10.18%',
      changeType: 'positive',
      icon: Package,
      href: '/inventory',
    },
  ];

  const recentActivities = [
    {
      id: 1,
      type: 'approval',
      message: 'โครงการปรับปรุงห้องปฏิบัติการ ได้รับการอนุมัติแล้ว',
      time: '2 ชั่วโมงที่แล้ว',
      user: 'ผอ.สมชาย ใจดี',
    },
    {
      id: 2,
      type: 'purchase',
      message: 'สั่งซื้อเครื่องคอมพิวเตอร์ 10 เครื่อง',
      time: '4 ชั่วโมงที่แล้ว',
      user: 'นางสาวมาลี จริงใจ',
    },
    {
      id: 3,
      type: 'budget',
      message: 'จัดสรรงบประมาณประจำปี 2567',
      time: '1 วันที่แล้ว',
      user: 'นายสุชาติ ดีมาก',
    },
  ];

  return (
    <ProtectedRoute>
      <DashboardLayout>
        <div className="space-y-6">
        {/* Welcome section */}
        <Card>
          <CardContent className="p-6">
            <h1 className="text-3xl font-bold text-gray-900">
              สวัสดี, {user?.firstName} {user?.lastName}
            </h1>
            <p className="mt-1 text-gray-600">
              ยินดีต้อนรับสู่ระบบบริหารจัดการโรงเรียน MoneyNextGen
            </p>
          </CardContent>
        </Card>

        {/* Stats */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <Link key={stat.name} href={stat.href}>
              <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <stat.icon className="h-8 w-8 text-blue-600" />
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-600">{stat.name}</p>
                      <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                    </div>
                  </div>
                  <div className="mt-4">
                    <span
                      className={`text-sm font-medium ${
                        stat.changeType === 'positive'
                          ? 'text-green-600'
                          : 'text-red-600'
                      }`}
                    >
                      {stat.change}
                    </span>
                    <span className="text-gray-500 text-sm ml-1">
                      จากเดือนที่แล้ว
                    </span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        {/* Recent activities */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
              กิจกรรมล่าสุด
            </h3>
            <div className="flow-root">
              <ul className="-mb-8">
                {recentActivities.map((activity, activityIdx) => (
                  <li key={activity.id}>
                    <div className="relative pb-8">
                      {activityIdx !== recentActivities.length - 1 ? (
                        <span
                          className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-gray-200"
                          aria-hidden="true"
                        />
                      ) : null}
                      <div className="relative flex space-x-3">
                        <div>
                          <span className="h-8 w-8 rounded-full bg-blue-500 flex items-center justify-center ring-8 ring-white">
                            <FileText
                              className="h-4 w-4 text-white"
                              aria-hidden="true"
                            />
                          </span>
                        </div>
                        <div className="min-w-0 flex-1 pt-1.5 flex justify-between space-x-4">
                          <div>
                            <p className="text-sm text-gray-500">
                              {activity.message}{' '}
                              <span className="font-medium text-gray-900">
                                โดย {activity.user}
                              </span>
                            </p>
                          </div>
                          <div className="text-right text-sm whitespace-nowrap text-gray-500">
                            {activity.time}
                          </div>
                        </div>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
            <div className="mt-6">
              <a
                href="#"
                className="w-full flex justify-center items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
              >
                ดูทั้งหมด
              </a>
            </div>
          </div>
        </div>

        {/* Quick actions */}
        <Card>
          <CardHeader>
            <CardTitle>การดำเนินการด่วน</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Link href="/planning/projects/new">
                <Button variant="outline" className="w-full h-20 flex flex-col">
                  <Target className="w-6 h-6 mb-2" />
                  <span>สร้างโครงการใหม่</span>
                </Button>
              </Link>
              
              <Link href="/procurement/purchase-requests/new">
                <Button variant="outline" className="w-full h-20 flex flex-col">
                  <ShoppingCart className="w-6 h-6 mb-2" />
                  <span>ขออนุมัติซื้อ</span>
                </Button>
              </Link>
              
              <Link href="/inventory">
                <Button variant="outline" className="w-full h-20 flex flex-col">
                  <Package className="w-6 h-6 mb-2" />
                  <span>จัดการคลัง</span>
                </Button>
              </Link>
              
              <Link href="/finance/reports">
                <Button variant="outline" className="w-full h-20 flex flex-col">
                  <TrendingUp className="w-6 h-6 mb-2" />
                  <span>ดูรายงานการเงิน</span>
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Module Navigation */}
        <Card>
          <CardHeader>
            <CardTitle>โมดูลหลัก</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Link href="/planning">
                <Card className="hover:shadow-md transition-shadow cursor-pointer">
                  <CardContent className="p-6 text-center">
                    <Calendar className="h-12 w-12 mx-auto text-blue-600 mb-4" />
                    <h3 className="font-semibold text-gray-900">การวางแผน</h3>
                    <p className="text-sm text-gray-600 mt-2">
                      นโยบาย แผนงาน และงบประมาณ
                    </p>
                  </CardContent>
                </Card>
              </Link>

              <Link href="/procurement">
                <Card className="hover:shadow-md transition-shadow cursor-pointer">
                  <CardContent className="p-6 text-center">
                    <ShoppingCart className="h-12 w-12 mx-auto text-green-600 mb-4" />
                    <h3 className="font-semibold text-gray-900">การจัดซื้อจัดจ้าง</h3>
                    <p className="text-sm text-gray-600 mt-2">
                      ผู้ขาย ใบขอซื้อ และสัญญา
                    </p>
                  </CardContent>
                </Card>
              </Link>

              <Link href="/inventory">
                <Card className="hover:shadow-md transition-shadow cursor-pointer">
                  <CardContent className="p-6 text-center">
                    <Package className="h-12 w-12 mx-auto text-purple-600 mb-4" />
                    <h3 className="font-semibold text-gray-900">คลังพัสดุ</h3>
                    <p className="text-sm text-gray-600 mt-2">
                      จัดการสต็อกและการเข้า-ออก
                    </p>
                  </CardContent>
                </Card>
              </Link>

              <Link href="/finance">
                <Card className="hover:shadow-md transition-shadow cursor-pointer">
                  <CardContent className="p-6 text-center">
                    <DollarSign className="h-12 w-12 mx-auto text-orange-600 mb-4" />
                    <h3 className="font-semibold text-gray-900">การเงินและบัญชี</h3>
                    <p className="text-sm text-gray-600 mt-2">
                      ใบแจ้งหนี้ การจ่าย และรายงาน
                    </p>
                  </CardContent>
                </Card>
              </Link>
            </div>
          </CardContent>
        </Card>
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  );
}
