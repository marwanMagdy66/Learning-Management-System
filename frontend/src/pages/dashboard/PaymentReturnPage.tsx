import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { AlertCircle, CheckCircle2, Clock3, Loader2, RotateCcw } from "lucide-react";
import { StudentDashboardLayout } from "@/components/dashboard/StudentDashboardLayout";
import { getErrorMessage } from "@/services/apiClient";
import { ordersService } from "@/services/ordersService";
import type { BackendOrder } from "@/types";

const PENDING_ORDER_KEY = "pending_payment_order_id";
const MAX_POLL_ATTEMPTS = 8;
const POLL_INTERVAL_MS = 2000;

export function PaymentReturnPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [status, setStatus] = useState<"verifying" | "approved" | "pending" | "failed" | "error">(
    "verifying",
  );
  const [matchedOrder, setMatchedOrder] = useState<BackendOrder | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const querySuccess = searchParams.get("success");

  const verifyWithBackend = useCallback(async (): Promise<"PAID" | "PENDING" | "CANCELLED" | "NONE"> => {
    const res = await ordersService.getMyOrders();
    let targetId: string | null = null;
    try {
      targetId = sessionStorage.getItem(PENDING_ORDER_KEY);
    } catch {
      targetId = null;
    }

    const order = targetId
      ? res.orders.find((o) => o.id === targetId) ?? res.orders[0]
      : res.orders[0];

    if (!order) {
      return "NONE";
    }

    setMatchedOrder(order);
    return order.status;
  }, []);

  const runVerification = useCallback(async () => {
    setStatus("verifying");
    setErrorMessage(null);

    try {
      for (let attempt = 0; attempt < MAX_POLL_ATTEMPTS; attempt++) {
        const orderStatus = await verifyWithBackend();

        if (orderStatus === "PAID") {
          try {
            sessionStorage.removeItem(PENDING_ORDER_KEY);
          } catch {
            /* ignore */
          }
          setStatus("approved");
          window.setTimeout(() => {
            navigate("/student/dashboard", { replace: true });
          }, 1200);
          return;
        }

        if (orderStatus === "CANCELLED" || querySuccess === "false") {
          setStatus("failed");
          return;
        }

        if (orderStatus === "NONE") {
          setStatus("pending");
          return;
        }

        if (attempt < MAX_POLL_ATTEMPTS - 1) {
          await new Promise((resolve) => window.setTimeout(resolve, POLL_INTERVAL_MS));
        }
      }

      setStatus("pending");
    } catch (err: unknown) {
      setErrorMessage(getErrorMessage(err, "Failed to verify payment status with the server."));
      setStatus("error");
    }
  }, [verifyWithBackend, querySuccess, navigate]);

  useEffect(() => {
    runVerification();
  }, [runVerification]);

  return (
    <StudentDashboardLayout>
      <div className="mx-auto max-w-lg py-10">
        <div className="rounded-3xl border border-line bg-white p-8 text-center shadow-soft">
          {status === "verifying" && (
            <>
              <Loader2 size={40} className="mx-auto animate-spin text-violet-600" />
              <h1 className="mt-5 text-xl font-extrabold text-brand-950">
                Verifying your payment…
              </h1>
              <p className="mt-2 text-xs leading-relaxed text-muted">
                Waiting for the backend to confirm payment approval with Paymob. Please do not close
                this page.
              </p>
            </>
          )}

          {status === "approved" && (
            <>
              <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-emerald-50 text-emerald-600">
                <CheckCircle2 size={30} />
              </div>
              <h1 className="mt-5 text-xl font-extrabold text-brand-950">Payment Approved!</h1>
              <p className="mt-2 text-xs leading-relaxed text-muted">
                Your enrollment is confirmed. Redirecting you to your Student Dashboard…
              </p>
              <Link to="/student/dashboard" className="btn-primary mt-6 inline-flex text-xs">
                Go to Student Dashboard
              </Link>
            </>
          )}

          {status === "pending" && (
            <>
              <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-amber-50 text-amber-600">
                <Clock3 size={28} />
              </div>
              <h1 className="mt-5 text-xl font-extrabold text-brand-950">
                Payment Still Pending
              </h1>
              <p className="mt-2 text-xs leading-relaxed text-muted">
                The backend has not received final approval from Paymob yet
                {matchedOrder ? ` (Order #${matchedOrder.id.slice(0, 8)})` : ""}. Check again in a
                moment or manage your order below.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-2">
                <button
                  type="button"
                  onClick={runVerification}
                  className="btn-primary inline-flex items-center gap-2 text-xs"
                >
                  <RotateCcw size={14} />
                  Check Status Again
                </button>
                <Link to="/student/orders" className="btn-secondary text-xs">
                  View My Orders
                </Link>
              </div>
            </>
          )}

          {status === "failed" && (
            <>
              <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-rose-50 text-rose-600">
                <AlertCircle size={28} />
              </div>
              <h1 className="mt-5 text-xl font-extrabold text-brand-950">
                Payment Not Completed
              </h1>
              <p className="mt-2 text-xs leading-relaxed text-muted">
                Your payment was declined or cancelled. No enrollment has been granted.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-2">
                <Link to="/student/orders" className="btn-primary text-xs">
                  Return to My Orders
                </Link>
                <Link to="/courses" className="btn-secondary text-xs">
                  Browse Courses
                </Link>
              </div>
            </>
          )}

          {status === "error" && (
            <>
              <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-rose-50 text-rose-600">
                <AlertCircle size={28} />
              </div>
              <h1 className="mt-5 text-xl font-extrabold text-brand-950">
                Unable to Verify Payment
              </h1>
              <p className="mt-2 text-xs leading-relaxed text-rose-700">{errorMessage}</p>
              <div className="mt-6 flex flex-wrap justify-center gap-2">
                <button
                  type="button"
                  onClick={runVerification}
                  className="btn-primary inline-flex items-center gap-2 text-xs"
                >
                  <RotateCcw size={14} />
                  Retry
                </button>
                <Link to="/student/orders" className="btn-secondary text-xs">
                  My Orders
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </StudentDashboardLayout>
  );
}
