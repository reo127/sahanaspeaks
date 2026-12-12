interface RazorpaySuccessResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

interface RazorpayFailureResponse {
  error?: {
    description?: string;
    reason?: string;
    metadata?: {
      order_id?: string;
      payment_id?: string;
    };
  };
}

interface RazorpayInstance {
  open: () => void;
  on: (
    event: "payment.failed",
    handler: (resp: RazorpayFailureResponse) => void
  ) => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => RazorpayInstance;
  }
}

export async function loadRazorpayScript(): Promise<boolean> {
  if (typeof window === "undefined") return false;
  if (window.Razorpay) return true;

  return new Promise((resolve) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
    );
    if (existing) {
      existing.addEventListener("load", () => resolve(Boolean(window.Razorpay)));
      existing.addEventListener("error", () => resolve(false));
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(Boolean(window.Razorpay));
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export interface OpenRazorpayParams {
  keyId: string;
  orderId: string;
  amount: number;
  currency: string;
  bookingId: string;
  topic: string;
  prefill: {
    name: string;
    email: string;
    contact: string;
  };
  onPaid: (bookingId: string, orderId: string, paymentId: string) => void;
  onFailed: (reason: string) => void;
  onDismissed: () => void;
}

export async function openRazorpayCheckout(
  params: OpenRazorpayParams
): Promise<void> {
  const loaded = await loadRazorpayScript();
  if (!loaded || !window.Razorpay) {
    params.onFailed(
      "Could not load Razorpay Checkout. Please check your internet connection and retry."
    );
    return;
  }

  let settled = false;

  const rzp = new window.Razorpay({
    key: params.keyId,
    amount: params.amount,
    currency: params.currency,
    name: "Sahana Speaks",
    description: params.topic,
    image: "/favicon.png",
    order_id: params.orderId,
    prefill: params.prefill,
    theme: {
      color: "#084449",
    },
    modal: {
      ondismiss: async () => {
        if (settled) return;
        settled = true;
        await fetch("/api/razorpay/status", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            bookingId: params.bookingId,
            status: "cancelled",
            razorpayOrderId: params.orderId,
            reason: "Checkout closed before completing payment.",
          }),
        }).catch(() => {});
        params.onDismissed();
      },
    },
    handler: async (response: RazorpaySuccessResponse) => {
      settled = true;
      try {
        const verifyRes = await fetch("/api/razorpay/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            bookingId: params.bookingId,
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
          }),
        });
        const verifyData = (await verifyRes.json()) as { error?: string };
        if (!verifyRes.ok) {
          params.onFailed(
            verifyData.error || "Payment verification failed."
          );
          return;
        }
        params.onPaid(
          params.bookingId,
          response.razorpay_order_id,
          response.razorpay_payment_id
        );
      } catch {
        params.onFailed("Network error while verifying payment.");
      }
    },
  });

  rzp.on("payment.failed", async (resp) => {
    settled = true;
    const reason =
      resp.error?.description ||
      resp.error?.reason ||
      "Payment was declined by the bank or payment provider.";
    await fetch("/api/razorpay/status", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        bookingId: params.bookingId,
        status: "failed",
        razorpayOrderId: resp.error?.metadata?.order_id || params.orderId,
        razorpayPaymentId: resp.error?.metadata?.payment_id,
        reason,
      }),
    }).catch(() => {});
    params.onFailed(reason);
  });

  rzp.open();
}
