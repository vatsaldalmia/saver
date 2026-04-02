'use client';
import { useTRPC } from '@/trpc/client';
import { useQuery, useMutation } from '@tanstack/react-query';
import { ChallanCard } from '@/components/ChallanCard';
import { toast } from 'sonner';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { FileText, AlertTriangle, CheckCircle2, IndianRupee, Clock, CircleCheck } from 'lucide-react';

export default function ChallanPage() {
  const trpc = useTRPC();
  
  const { data: challans, isLoading, refetch } = useQuery({
    ...trpc.challan.getUserChallans.queryOptions(),
    retry: false,
  });

  const payMutation = useMutation(trpc.challan.payChallan.mutationOptions({
    onSuccess: () => { toast.success('Payment successful! ✅'); refetch(); },
    onError: (e: any) => toast.error(e.message)
  }));

  const challanList = (challans as unknown as any[]) || [];
  const pendingChallans = challanList.filter((c: any) => c.status === 'PENDING');
  const paidChallans = challanList.filter((c: any) => c.status === 'PAID');
  const totalDue = pendingChallans.reduce((sum: number, c: any) => sum + c.amount, 0);

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-10 space-y-4">
        <Skeleton className="h-6 w-32" />
        <Skeleton className="h-24 w-full rounded-xl" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Skeleton className="h-32 rounded-xl" />
          <Skeleton className="h-32 rounded-xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-10">
      {/* Page header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-9 h-9 rounded-lg bg-amber-500/10 flex items-center justify-center">
          <FileText size={18} className="text-amber-400" />
        </div>
        <div>
          <h1 className="text-xl font-black">E-Challan Management</h1>
          <p className="text-xs text-muted-foreground">{challanList.length} total records</p>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        <Card className={totalDue > 0 ? 'bg-red-500/5 border-red-500/15' : 'bg-emerald-500/5 border-emerald-500/15'}>
          <CardContent className="p-5 flex items-center justify-between">
            {totalDue > 0 ? (
              <>
                <div>
                  <p className="text-[10px] text-red-400 font-bold uppercase tracking-wider flex items-center gap-1"><AlertTriangle size={11} /> Amount Due</p>
                  <div className="flex items-baseline gap-0.5 mt-1">
                    <IndianRupee size={22} className="text-red-400" />
                    <span className="text-3xl font-black text-red-400">{totalDue.toLocaleString()}</span>
                  </div>
                </div>
                <button onClick={() => toast.info('Bulk payment coming soon!')}
                  className="px-4 py-2 rounded-lg bg-red-500 text-white font-bold text-xs hover:bg-red-600 transition-colors active:scale-95">
                  Pay All
                </button>
              </>
            ) : (
              <div className="flex items-center gap-3">
                <CheckCircle2 size={24} className="text-emerald-400" />
                <div>
                  <p className="font-bold text-emerald-400 text-sm">All Clear!</p>
                  <p className="text-xs text-muted-foreground">No pending challans</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
        <Card className="bg-card/40 border-border/30">
          <CardContent className="p-5">
            <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider mb-2">Overview</p>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-2xl font-black text-red-400">{pendingChallans.length}</p>
                <p className="text-xs text-muted-foreground">Pending</p>
              </div>
              <div>
                <p className="text-2xl font-black text-emerald-400">{paidChallans.length}</p>
                <p className="text-xs text-muted-foreground">Paid</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="pending">
        <TabsList className="h-9 bg-muted/30 rounded-lg p-0.5 mb-5">
          <TabsTrigger value="pending" className="rounded-md text-xs font-semibold gap-1 px-4 data-[state=active]:bg-card data-[state=active]:shadow-sm">
            <Clock size={12} /> Pending ({pendingChallans.length})
          </TabsTrigger>
          <TabsTrigger value="paid" className="rounded-md text-xs font-semibold gap-1 px-4 data-[state=active]:bg-card data-[state=active]:shadow-sm">
            <CircleCheck size={12} /> Paid ({paidChallans.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pending">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {pendingChallans.length === 0 ? (
              <div className="col-span-2 text-center py-12">
                <CheckCircle2 size={36} className="mx-auto text-emerald-400/20 mb-2" />
                <p className="text-sm text-muted-foreground">No pending challans 🎉</p>
              </div>
            ) : pendingChallans.map((c: any) => (
              <ChallanCard key={c.id} challan={c} onPay={(id: string) => payMutation.mutate({ id })} isPaying={payMutation.isPending} />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="paid">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {paidChallans.length === 0 ? (
              <div className="col-span-2 text-center py-12">
                <FileText size={36} className="mx-auto text-muted-foreground/15 mb-2" />
                <p className="text-sm text-muted-foreground">No payment history</p>
              </div>
            ) : paidChallans.map((c: any) => (
              <ChallanCard key={c.id} challan={c} />
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
