import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import {
  AlertCircle,
  CheckCircle2,
  Clock3,
  CreditCard,
  Loader2,
  Play,
  Receipt,
  RotateCcw,
  XCircle,
} from "lucide-react";
import { StudentDashboardLayout } from "@/components/dashboard/StudentDashboardLayout";
import { ConfirmDialog } from "@/components/instructor/ConfirmDialog";
import { formatCoursePrice, formatUpdated } from "@/components/instructor/courseDisplay";
import { getErrorMessage } from "@/services/apiClient";
import { ordersService } from "@/services/ordersService";
import type { BackendOrder } from "@/types";

const statusBadge = (status: BackendOrder["status"]) => {
  if (status === "PAID") return "bg-emerald-50 text-emerald-700";
  if (status === "CANCELLED") return "bg-slate-100 text-slate-500";
  return "bg-amber-50 text-amber-700";
};

export function StudentOrdersPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [orders, setOrders] = useState<BackendOrder[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [payingOrderId, setPayingOrderId] = useState<string | null>(null);
  const [cancelTarget, setCancelTarget] = useState<BackendOrder | null>(null);
  const [cancelling, setCancelling] = useState(false);

  const loadOrders = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await ordersService.getMyOrders();
      setOrders(res.orders);

      // If returning from Paymob and the pending order is now PAID, redirect to dashboard.
      let pendingId: string | null = null;
      try {
        pendingId = sessionStorage.getItem("pending_payment_order_id");
      } catch {
        pendingId = null;
      }
      const returnedFromPaymob = Boolean(pendingId) || searchParams.has("success");
      if (returnedFromPaymob) {
        const target = pendingId
          ? res.orders.find((o) => o.id === pendingId)
          : res.orders[0];
        if (target?.status === "PAID") {
          try {
            sessionStorage.removeItem("pending_payment_order_id");
          } catch {
            /* ignore */
          }
          navigate("/student/dashboard", { replace: true });
          return;
        }
      }
    } catch (err: unknown) {
      setError(getErrorMessage(err, "Failed to load your orders."));
    } finally {
      setIsLoading(false);
    }
  }, [navigate, searchParams]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handlePayNow = async (orderId: string) => {
    setActionError(null);
    setPayingOrderId(orderId);
    try {
      const res = await ordersService.initiatePayment(orderId);
      if (res.checkoutUrl) {
        try {
          sessionStorage.setItem("pending_payment_order_id", orderId);
        } catch {
          /* ignore */
        }
        window.location.assign(res.checkoutUrl);
      } else {
        setActionError("Checkout URL was not returned by the payment provider.");
      }
    } catch (err: unknown) {
      setActionError(getErrorMessage(err, "Unable to initiate payment for this order."));
    } finally {
      setPayingOrderId(null);
    }
  };

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    setActionError(null);
    try {
      await ordersService.cancelOrder(cancelTarget.id);
      setCancelTarget(null);
      await loadOrders();
    } catch (err: unknown) {
      setActionError(getErrorMessage(err, "Unable to cancel this order."));
      setCancelTarget(null);
    } finally {
      setCancelling(false);
    }
  };

  return (
    <StudentDashboardLayout>
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-brand-950">Orders &amp; Payments</h1>
          <p className="mt-1 text-sm text-muted">
            Enrollment is granted automatically once Paymob confirms payment with the backend.
          </p>
        </div>
        <button
          type="button"
          onClick={loadOrders}
          disabled={isLoading}
          className="btn-secondary inline-flex shrink-0 items-center gap-2 text-xs"
        >
          <RotateCcw size={14} className={isLoading ? "animate-spin" : ""} />
          Refresh Status
        </button>
      </div>

      {actionError && (
        <div className="mb-6 flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4">
          <AlertCircle size={16} className="mt-0.5 shrink-0 text-rose-600" />
          <p className="text-xs font-semibold text-rose-800">{actionError}</p>
        </div>
      )}

      {isLoading ? (
        <div className="flex items-center gap-3 py-12 text-slate-500">
          <Loader2 size={20} className="animate-spin" />
          <span className="text-sm">Checking verified order status…</span>
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6">
          <p className="text-sm font-bold text-rose-900">Unable to load orders</p>
          <p className="mt-1 text-xs text-rose-700">{error}</p>
          <button onClick={loadOrders} className="btn-secondary mt-4 text-xs">
            Retry
          </button>
        </div>
      ) : orders.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white py-14 text-center shadow-soft">
          <Receipt size={36} className="mx-auto mb-3 text-slate-300" />
          <h2 className="text-base font-extrabold text-brand-950">No orders yet</h2>
          <p className="mx-auto mt-1 max-w-sm text-xs text-muted">
            When you purchase a course, your order and verified payment status will appear here.
          </p>
          <Link to="/courses" className="btn-primary mt-5 inline-flex text-xs">
            Browse Courses
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const firstItem = order.items?.[0];
            const courseTitle = firstItem?.course?.title ?? "Course Order";
            const courseId = firstItem?.courseId;

            return (
              <div
                key={order.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-line bg-white p-5 shadow-soft sm:flex-row sm:items-center"
              >
                <div className="min-w-0 flex-1">
                  <div className="mb-2 flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${statusBadge(
                        order.status,
                      )}`}
                    >
                      {order.status === "PAID" && <CheckCircle2 size={12} />}
                      {order.status === "PENDING" && <Clock3 size={12} />}
                      {order.status === "CANCELLED" && <XCircle size={12} />}
                      {order.status}
                    </span>
                    <span className="font-mono text-[11px] text-slate-400">
                      #{order.id.slice(0, 8)}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {formatUpdated(order.createdAt)}
                    </span>
                  </div>

                  <h3 className="truncate text-base font-extrabold text-brand-950">
                    {courseTitle}
                  </h3>
                  <p className="mt-1 text-xs font-bold text-slate-600">
                    {formatCoursePrice(order.totalAmount)} ({order.currency})
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {order.status === "PAID" && courseId && (
                    <Link
                      to={`/learn/${courseId}`}
                      className="btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-xs"
                    >
                      <Play size={13} />
                      Start Learning
                    </Link>
                  )}

                  {order.status === "PENDING" && (
                    <>
                      <button
                        type="button"
                        onClick={() => handlePayNow(order.id)}
                        disabled={payingOrderId === order.id}
                        className="btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-xs disabled:opacity-60"
                      >
                        {payingOrderId === order.id ? (
                          <Loader2 size={13} className="animate-spin" />
                        ) : (
                          <CreditCard size={13} />
                        )}
                        Pay Now
                      </button>
                      <button
                        type="button"
                        onClick={() => setCancelTarget(order)}
                        className="btn-secondary px-3 py-2 text-xs text-rose-600 hover:bg-rose-50"
                      >
                        Cancel
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        title="Cancel pending order?"
        description="Are you sure you want to cancel this pending order?"
        confirmLabel="Cancel Order"
        tone="danger"
        busy={cancelling}
        onConfirm={handleConfirmCancel}
        onCancel={() => !cancelling && setCancelTarget(null)}
      />
    </StudentDashboardLayout>
  );
}
