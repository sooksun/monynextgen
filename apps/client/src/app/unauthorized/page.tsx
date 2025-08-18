'use client';

import Link from 'next/link';
import { ShieldX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function UnauthorizedPage() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="text-center">
          <ShieldX className="mx-auto h-12 w-12 text-red-500" />
          <h2 className="mt-6 text-center text-3xl font-bold tracking-tight text-gray-900">
            ไม่มีสิทธิ์เข้าถึง
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            คุณไม่มีสิทธิ์ในการเข้าถึงหน้านี้
          </p>
        </div>

        <div className="mt-8">
          <Card>
            <CardHeader className="text-center">
              <CardTitle>ติดต่อผู้ดูแลระบบ</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-gray-600 text-center">
                หากคุณเชื่อว่าได้รับข้อผิดพลาดนี้โดยไม่ถูกต้อง 
                กรุณาติดต่อผู้ดูแลระบบเพื่อขอสิทธิ์การเข้าถึง
              </p>
              
              <div className="flex flex-col sm:flex-row gap-3">
                <Link href="/dashboard" className="flex-1">
                  <Button variant="outline" className="w-full">
                    กลับสู่หน้าหลัก
                  </Button>
                </Link>
                
                <Link href="/login" className="flex-1">
                  <Button className="w-full">
                    เข้าสู่ระบบใหม่
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

