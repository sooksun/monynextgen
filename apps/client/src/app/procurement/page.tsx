'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, Users, FileText, Package, TrendingUp, AlertCircle, CheckCircle, Clock } from 'lucide-react';
import Link from 'next/link';

interface Vendor {
  id: string;
  name: string;
  taxId: string;
  status: string;
  type: string;
  email?: string;
  phone?: string;
}

interface PurchaseRequest {
  id: string;
  prNo: string;
  projectId: string;
  purpose: string;
  totalRequest: string;
  status: string;
  createdAt: string;
}

interface ProcurementStats {
  totalVendors: number;
  activePurchaseRequests: number;
  pendingApprovals: number;
  completedProcurements: number;
}

export default function ProcurementPage() {
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [purchaseRequests, setPurchaseRequests] = useState<PurchaseRequest[]>([]);
  const [stats, setStats] = useState<ProcurementStats>({
    totalVendors: 0,
    activePurchaseRequests: 0,
    pendingApprovals: 0,
    completedProcurements: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem('token');
        
        // Fetch vendors
        const vendorsResponse = await fetch('/api/procurement/vendors', {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });
        if (vendorsResponse.ok) {
          const vendorsData = await vendorsResponse.json();
          setVendors(vendorsData.data || []);
          setStats(prev => ({ ...prev, totalVendors: vendorsData.total || 0 }));
        }

        // Fetch purchase requests
        const prResponse = await fetch('/api/procurement/purchase-requests', {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });
        if (prResponse.ok) {
          const prData = await prResponse.json();
          setPurchaseRequests(prData.data || []);
          
          // Calculate stats from purchase requests
          const requests = prData.data || [];
          setStats(prev => ({
            ...prev,
            activePurchaseRequests: requests.filter((pr: PurchaseRequest) => 
              ['draft', 'submitted', 'budget_check', 'planning_approved'].includes(pr.status)
            ).length,
            pendingApprovals: requests.filter((pr: PurchaseRequest) => 
              pr.status === 'submitted' || pr.status === 'budget_check'
            ).length,
            completedProcurements: requests.filter((pr: PurchaseRequest) => 
              pr.status === 'awarded' || pr.status === 'closed'
            ).length,
          }));
        }
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'draft':
        return <Clock className="w-4 h-4 text-yellow-500" />;
      case 'submitted':
      case 'budget_check':
      case 'planning_approved':
        return <AlertCircle className="w-4 h-4 text-blue-500" />;
      case 'awarded':
      case 'closed':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      default:
        return <Clock className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusText = (status: string) => {
    const statusMap: Record<string, string> = {
      'draft': 'ร่าง',
      'submitted': 'ส่งแล้ว',
      'budget_check': 'ตรวจสอบงบประมาณ',
      'planning_approved': 'อนุมัติแผน',
      'procurement_processing': 'กำลังจัดซื้อ',
      'awarded': 'ได้รับรางวัล',
      'closed': 'ปิด',
    };
    return statusMap[status] || status;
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
          <h1 className="text-3xl font-bold text-gray-900">การจัดซื้อจัดจ้าง</h1>
          <p className="text-gray-600 mt-1">จัดการการจัดซื้อจัดจ้าง ผู้ขาย และใบขอซื้อ</p>
        </div>
        <div className="flex space-x-2">
          <Link href="/procurement/vendors/new">
            <Button className="bg-blue-600 hover:bg-blue-700">
              <Plus className="w-4 h-4 mr-2" />
              เพิ่มผู้ขาย
            </Button>
          </Link>
          <Link href="/procurement/purchase-requests/new">
            <Button variant="outline">
              <Plus className="w-4 h-4 mr-2" />
              สร้างใบขอซื้อ
            </Button>
          </Link>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Users className="h-8 w-8 text-blue-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">ผู้ขายทั้งหมด</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalVendors}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <FileText className="h-8 w-8 text-yellow-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">ใบขอซื้อที่ดำเนินการ</p>
                <p className="text-2xl font-bold text-gray-900">{stats.activePurchaseRequests}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Clock className="h-8 w-8 text-orange-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">รออนุมัติ</p>
                <p className="text-2xl font-bold text-gray-900">{stats.pendingApprovals}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <CheckCircle className="h-8 w-8 text-green-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">เสร็จสิ้น</p>
                <p className="text-2xl font-bold text-gray-900">{stats.completedProcurements}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Purchase Requests */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center">
              <FileText className="w-5 h-5 mr-2" />
              ใบขอซื้อล่าสุด
            </span>
            <Link href="/procurement/purchase-requests">
              <Button variant="outline" size="sm">
                ดูทั้งหมด
              </Button>
            </Link>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {purchaseRequests.slice(0, 5).map((pr) => (
              <div key={pr.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  {getStatusIcon(pr.status)}
                  <div>
                    <p className="font-medium text-gray-900">{pr.prNo}</p>
                    <p className="text-sm text-gray-600">{pr.purpose}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-gray-900">
                    ฿{parseFloat(pr.totalRequest).toLocaleString()}
                  </p>
                  <p className="text-sm text-gray-600">{getStatusText(pr.status)}</p>
                </div>
              </div>
            ))}
            {purchaseRequests.length === 0 && (
              <p className="text-center text-gray-500 py-8">ไม่มีข้อมูลใบขอซื้อ</p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Top Vendors */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center">
              <Users className="w-5 h-5 mr-2" />
              ผู้ขายในระบบ
            </span>
            <Link href="/procurement/vendors">
              <Button variant="outline" size="sm">
                ดูทั้งหมด
              </Button>
            </Link>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {vendors.slice(0, 5).map((vendor) => (
              <div key={vendor.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900">{vendor.name}</p>
                  <p className="text-sm text-gray-600">เลขประจำตัวผู้เสียภาษี: {vendor.taxId}</p>
                  {vendor.email && (
                    <p className="text-sm text-gray-500">{vendor.email}</p>
                  )}
                </div>
                <div className="text-right">
                  <span className={`inline-flex px-2 py-1 text-xs rounded-full ${
                    vendor.status === 'active' 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {vendor.status === 'active' ? 'ใช้งาน' : 'ไม่ใช้งาน'}
                  </span>
                  <p className="text-sm text-gray-600 mt-1">
                    {vendor.type === 'company' ? 'บริษัท' : 
                     vendor.type === 'individual' ? 'บุคคล' : vendor.type}
                  </p>
                </div>
              </div>
            ))}
            {vendors.length === 0 && (
              <p className="text-center text-gray-500 py-8">ไม่มีข้อมูลผู้ขาย</p>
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
            <Link href="/procurement/vendors">
              <Button variant="outline" className="w-full h-20 flex flex-col">
                <Users className="w-6 h-6 mb-2" />
                <span>จัดการผู้ขาย</span>
              </Button>
            </Link>
            <Link href="/procurement/purchase-requests">
              <Button variant="outline" className="w-full h-20 flex flex-col">
                <FileText className="w-6 h-6 mb-2" />
                <span>ใบขอซื้อ</span>
              </Button>
            </Link>
            <Link href="/procurement/contracts">
              <Button variant="outline" className="w-full h-20 flex flex-col">
                <Package className="w-6 h-6 mb-2" />
                <span>สัญญาจัดซื้อ</span>
              </Button>
            </Link>
            <Link href="/procurement/reports">
              <Button variant="outline" className="w-full h-20 flex flex-col">
                <TrendingUp className="w-6 h-6 mb-2" />
                <span>รายงาน</span>
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
