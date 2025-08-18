'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, Receipt, CreditCard, TrendingUp, DollarSign, Clock, CheckCircle, AlertCircle } from 'lucide-react';
import Link from 'next/link';

interface APInvoice {
  id: string;
  invoiceNo: string;
  supplierInvoiceNo?: string;
  vendor: {
    name: string;
  };
  grossAmount: string;
  netAmount: string;
  status: string;
  invoiceDate: string;
  dueDate?: string;
}

interface FinanceStats {
  totalInvoices: number;
  pendingInvoices: number;
  paidInvoices: number;
  totalOutstanding: number;
  totalPaid: number;
}

interface InvoiceStatusSummary {
  [key: string]: number;
}

export default function FinancePage() {
  const [invoices, setInvoices] = useState<APInvoice[]>([]);
  const [stats, setStats] = useState<FinanceStats>({
    totalInvoices: 0,
    pendingInvoices: 0,
    paidInvoices: 0,
    totalOutstanding: 0,
    totalPaid: 0,
  });
  const [statusSummary, setStatusSummary] = useState<InvoiceStatusSummary>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem('token');
        
        // Fetch AP invoices
        const invoicesResponse = await fetch('/api/finance/ap-invoices', {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });
        if (invoicesResponse.ok) {
          const invoicesData = await invoicesResponse.json();
          const invoicesList = invoicesData.data || [];
          setInvoices(invoicesList);
          
          // Calculate stats
          const pending = invoicesList.filter((inv: APInvoice) => 
            ['draft', 'submitted', 'verified', 'approved'].includes(inv.status)
          );
          const paid = invoicesList.filter((inv: APInvoice) => 
            inv.status === 'paid'
          );
          
          const outstandingAmount = pending.reduce((sum: number, inv: APInvoice) => 
            sum + parseFloat(inv.netAmount), 0
          );
          const paidAmount = paid.reduce((sum: number, inv: APInvoice) => 
            sum + parseFloat(inv.netAmount), 0
          );
          
          setStats({
            totalInvoices: invoicesList.length,
            pendingInvoices: pending.length,
            paidInvoices: paid.length,
            totalOutstanding: outstandingAmount,
            totalPaid: paidAmount,
          });
        }

        // Fetch status summary
        const summaryResponse = await fetch('/api/finance/ap-invoices/status-summary', {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });
        if (summaryResponse.ok) {
          const summaryData = await summaryResponse.json();
          setStatusSummary(summaryData.data || {});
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
      case 'submitted':
        return <Clock className="w-4 h-4 text-yellow-500" />;
      case 'verified':
      case 'approved':
        return <AlertCircle className="w-4 h-4 text-blue-500" />;
      case 'paid':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'rejected':
        return <AlertCircle className="w-4 h-4 text-red-500" />;
      default:
        return <Clock className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusText = (status: string) => {
    const statusMap: Record<string, string> = {
      'draft': 'ร่าง',
      'submitted': 'ส่งแล้ว',
      'verified': 'ตรวจสอบแล้ว',
      'approved': 'อนุมัติแล้ว',
      'paid': 'จ่ายแล้ว',
      'partially_paid': 'จ่ายบางส่วน',
      'rejected': 'ปฏิเสธ',
      'cancelled': 'ยกเลิก',
    };
    return statusMap[status] || status;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'draft':
        return 'bg-gray-100 text-gray-800';
      case 'submitted':
        return 'bg-blue-100 text-blue-800';
      case 'verified':
        return 'bg-indigo-100 text-indigo-800';
      case 'approved':
        return 'bg-purple-100 text-purple-800';
      case 'paid':
        return 'bg-green-100 text-green-800';
      case 'partially_paid':
        return 'bg-yellow-100 text-yellow-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      case 'cancelled':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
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
          <h1 className="text-3xl font-bold text-gray-900">การเงินและบัญชี</h1>
          <p className="text-gray-600 mt-1">จัดการใบแจ้งหนี้ การจ่ายเงิน และรายงานทางการเงิน</p>
        </div>
        <div className="flex space-x-2">
          <Link href="/finance/ap-invoices/new">
            <Button className="bg-blue-600 hover:bg-blue-700">
              <Plus className="w-4 h-4 mr-2" />
              สร้างใบแจ้งหนี้
            </Button>
          </Link>
          <Link href="/finance/payments/new">
            <Button variant="outline">
              <Plus className="w-4 h-4 mr-2" />
              บันทึกการจ่าย
            </Button>
          </Link>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Receipt className="h-8 w-8 text-blue-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">ใบแจ้งหนี้ทั้งหมด</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalInvoices}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Clock className="h-8 w-8 text-yellow-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">รอการจ่าย</p>
                <p className="text-2xl font-bold text-gray-900">{stats.pendingInvoices}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <CheckCircle className="h-8 w-8 text-green-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">จ่ายแล้ว</p>
                <p className="text-2xl font-bold text-gray-900">{stats.paidInvoices}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <DollarSign className="h-8 w-8 text-red-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">ยอดค้างจ่าย</p>
                <p className="text-2xl font-bold text-gray-900">
                  ฿{stats.totalOutstanding.toLocaleString()}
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
                <p className="text-sm font-medium text-gray-600">ยอดจ่ายแล้ว</p>
                <p className="text-2xl font-bold text-gray-900">
                  ฿{stats.totalPaid.toLocaleString()}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Status Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <TrendingUp className="w-5 h-5 mr-2" />
            สรุปสถานะใบแจ้งหนี้
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Object.entries(statusSummary).map(([status, count]) => (
              <div key={status} className="p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-900">
                    {getStatusText(status)}
                  </span>
                  <span className="text-2xl font-bold text-gray-900">{count}</span>
                </div>
              </div>
            ))}
            {Object.keys(statusSummary).length === 0 && (
              <p className="text-center text-gray-500 py-8 col-span-full">ไม่มีข้อมูลสถานะ</p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Recent Invoices */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center">
              <Receipt className="w-5 h-5 mr-2" />
              ใบแจ้งหนี้ล่าสุด
            </span>
            <Link href="/finance/ap-invoices">
              <Button variant="outline" size="sm">
                ดูทั้งหมด
              </Button>
            </Link>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {invoices.slice(0, 8).map((invoice) => (
              <div key={invoice.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  {getStatusIcon(invoice.status)}
                  <div>
                    <p className="font-medium text-gray-900">{invoice.invoiceNo}</p>
                    <p className="text-sm text-gray-600">{invoice.vendor.name}</p>
                    {invoice.supplierInvoiceNo && (
                      <p className="text-xs text-gray-500">เลขที่ผู้ขาย: {invoice.supplierInvoiceNo}</p>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-gray-900">
                    ฿{parseFloat(invoice.netAmount).toLocaleString()}
                  </p>
                  <span className={`inline-flex px-2 py-1 text-xs rounded-full ${getStatusColor(invoice.status)}`}>
                    {getStatusText(invoice.status)}
                  </span>
                  <p className="text-xs text-gray-500 mt-1">
                    {new Date(invoice.invoiceDate).toLocaleDateString('th-TH')}
                  </p>
                </div>
              </div>
            ))}
            {invoices.length === 0 && (
              <p className="text-center text-gray-500 py-8">ไม่มีข้อมูลใบแจ้งหนี้</p>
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
            <Link href="/finance/ap-invoices">
              <Button variant="outline" className="w-full h-20 flex flex-col">
                <Receipt className="w-6 h-6 mb-2" />
                <span>ใบแจ้งหนี้</span>
              </Button>
            </Link>
            <Link href="/finance/payments">
              <Button variant="outline" className="w-full h-20 flex flex-col">
                <CreditCard className="w-6 h-6 mb-2" />
                <span>การจ่ายเงิน</span>
              </Button>
            </Link>
            <Link href="/finance/registers">
              <Button variant="outline" className="w-full h-20 flex flex-col">
                <DollarSign className="w-6 h-6 mb-2" />
                <span>ทะเบียนการเงิน</span>
              </Button>
            </Link>
            <Link href="/finance/reports">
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
