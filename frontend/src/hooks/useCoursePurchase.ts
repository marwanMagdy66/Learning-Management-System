import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "@/context/AuthContext";
import { enrollmentsService } from "@/services/enrollmentsService";
import { ordersService } from "@/services/ordersService";
import { getErrorMessage } from "@/services/apiClient";
import type { BackendOrder } from "@/types";

export function useCoursePurchase(courseId?: string) {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [isEnrolled, setIsEnrolled] = useState(false);
  const [pendingOrder, setPendingOrder] = useState<BackendOrder | null>(null);
  const [checkingAccess, setCheckingAccess] = useState(false);
  const [purchasing, setPurchasing] = useState(false);
  const [purchaseError, setPurchaseError] = useState<string | null>(null);

  const checkStatus = useCallback(async () => {
    if (!courseId || !isAuthenticated || user?.role !== "STUDENT") {
      setIsEnrolled(false);
      setPendingOrder(null);
      return;
    }

    setCheckingAccess(true);
    try {
      const [enrolledRes, ordersRes] = await Promise.allSettled([
        enrollmentsService.getOneEnrollment(courseId),
        ordersService.getMyOrders(),
      ]);

      setIsEnrolled(enrolledRes.status === "fulfilled");

      if (ordersRes.status === "fulfilled") {
        const match = ordersRes.value.orders.find(
          (o) =>
            o.status === "PENDING" &&
            o.items?.some((item) => item.courseId === courseId),
        );
        setPendingOrder(match ?? null);
      }
    } finally {
      setCheckingAccess(false);
    }
  }, [courseId, isAuthenticated, user?.role]);

  useEffect(() => {
    checkStatus();
  }, [checkStatus]);

  const startPurchase = useCallback(async () => {
    if (!courseId) return;
    setPurchaseError(null);

    if (!isAuthenticated) {
      navigate("/login", { state: { from: `/courses/${courseId}` } });
      return;
    }

    if (user?.role !== "STUDENT") {
      setPurchaseError("Only Student accounts can purchase and enroll in courses.");
      return;
    }

    if (isEnrolled) {
      navigate(`/learn/${courseId}`);
      return;
    }

    setPurchasing(true);
    try {
      const order = pendingOrder ?? (await ordersService.createOrder(courseId));
      setPendingOrder(order);
      const payment = await ordersService.initiatePayment(order.id);
      if (payment.checkoutUrl) {
        try {
          sessionStorage.setItem("pending_payment_order_id", order.id);
        } catch {
          /* ignore storage errors */
        }
        window.location.assign(payment.checkoutUrl);
      } else {
        setPurchaseError("Payment session created, but no checkout URL was returned.");
      }
    } catch (err: unknown) {
      setPurchaseError(getErrorMessage(err, "Unable to start checkout. Please try again."));
    } finally {
      setPurchasing(false);
    }
  }, [courseId, isAuthenticated, user?.role, isEnrolled, pendingOrder, navigate]);

  return {
    isEnrolled,
    pendingOrder,
    checkingAccess,
    purchasing,
    purchaseError,
    startPurchase,
    refreshStatus: checkStatus,
  };
}
