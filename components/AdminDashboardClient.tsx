"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Camera,
  CheckCircle2,
  CreditCard,
  Download,
  Edit3,
  Eye,
  EyeOff,
  Loader2,
  LogOut,
  MessageSquare,
  Plus,
  Search,
  Sparkles,
  Star,
  Tag,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { compressImageToDataUrl } from "@/lib/image-upload";
import type {
  Booking,
  EventStatus,
  Lead,
  LeadStatus,
  PaymentStatus,
  Review,
  SessionTopic,
  SiteSettings,
} from "@/lib/types";

interface AdminDashboardClientProps {
  initialAuthenticated: boolean;
}

type AdminTab = "leads" | "bookings" | "pricing" | "reviews";

const PAYMENT_STATUS_BADGE: Record<PaymentStatus, string> = {
  paid: "bg-emerald-50 text-emerald-800 border-emerald-200",
  free: "bg-[#eaf4f4] text-[#084449] border-[#084449]/20",
  pending: "bg-[#fef6df] text-[#9a6a07] border-[#dca11d]/35",
  failed: "bg-[#fcebf0] text-[#c60e46] border-[#c60e46]/30",
  cancelled: "bg-slate-100 text-slate-600 border-slate-200",
};

const STATUS_BADGE: Record<LeadStatus, string> = {
  new: "bg-[#fcebf0] text-[#c60e46] border-[#c60e46]/25",
  contacted: "bg-[#fef6df] text-[#9a6a07] border-[#dca11d]/35",
  enrolled: "bg-[#eaf4f4] text-[#084449] border-[#084449]/25",
  archived: "bg-slate-100 text-slate-600 border-slate-200",
};

export function AdminDashboardClient({
  initialAuthenticated,
}: AdminDashboardClientProps) {
  const [authed, setAuthed] = useState(initialAuthenticated);

  // Login state
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState("");

  // Dashboard state
  const [tab, setTab] = useState<AdminTab>("leads");
  const [loadingData, setLoadingData] = useState(initialAuthenticated);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [sessions, setSessions] = useState<SessionTopic[]>([]);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [toast, setToast] = useState("");
  const [bookingPayFilter, setBookingPayFilter] = useState<string>("all");
  const [bookingEventFilter, setBookingEventFilter] = useState<string>("all");

  // Leads filters
  const [leadSearch, setLeadSearch] = useState("");
  const [leadStatusFilter, setLeadStatusFilter] = useState<string>("all");

  // Review editor modal state
  const [reviewFormOpen, setReviewFormOpen] = useState(false);
  const [editingReviewId, setEditingReviewId] = useState<string | null>(null);
  const [revName, setRevName] = useState("");
  const [revRole, setRevRole] = useState("");
  const [revTopic, setRevTopic] = useState("Stress Management");
  const [revRating, setRevRating] = useState(5);
  const [revQuote, setRevQuote] = useState("");
  const [revBefore, setRevBefore] = useState("");
  const [revAfter, setRevAfter] = useState("");
  const [revImage, setRevImage] = useState<string | null>(null);
  const [revVerified, setRevVerified] = useState(true);
  const [savingReview, setSavingReview] = useState(false);

  // New session modal state
  const [newSessionOpen, setNewSessionOpen] = useState(false);
  const [newSessTitle, setNewSessTitle] = useState("");
  const [newSessSub, setNewSessSub] = useState("");
  const [newSessCat, setNewSessCat] = useState("Stress Management");
  const [newSessDuration, setNewSessDuration] = useState("90 Mins Live");
  const [newSessPrice, setNewSessPrice] = useState("499");
  const [newSessOrigPrice, setNewSessOrigPrice] = useState("1499");
  const [newSessDate, setNewSessDate] = useState("This Sunday • 7:00 PM IST");
  const [savingNewSession, setSavingNewSession] = useState(false);

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(""), 3200);
  }

  useEffect(() => {
    if (!authed) return;
    let active = true;

    async function fetchAdminData() {
      try {
        const [leadsRes, bookingsRes, reviewsRes, sessionsRes, settingsRes] =
          await Promise.all([
            fetch("/api/leads", { cache: "no-store" }),
            fetch("/api/bookings", { cache: "no-store" }),
            fetch("/api/reviews", { cache: "no-store" }),
            fetch("/api/sessions?all=true", { cache: "no-store" }),
            fetch("/api/settings", { cache: "no-store" }),
          ]);

        if (!active) return;
        if (leadsRes.status === 401) {
          setAuthed(false);
          setLoadingData(false);
          return;
        }

        const [leadsJson, bookingsJson, reviewsJson, sessionsJson, settingsJson] =
          await Promise.all([
            leadsRes.json() as Promise<{ leads?: Lead[] }>,
            bookingsRes.json() as Promise<{ bookings?: Booking[] }>,
            reviewsRes.json() as Promise<{ reviews?: Review[] }>,
            sessionsRes.json() as Promise<{ sessions?: SessionTopic[] }>,
            settingsRes.json() as Promise<{ settings?: SiteSettings }>,
          ]);

        if (!active) return;
        setLeads(leadsJson.leads ?? []);
        setBookings(bookingsJson.bookings ?? []);
        setReviews(reviewsJson.reviews ?? []);
        setSessions(sessionsJson.sessions ?? []);
        if (settingsJson.settings) setSettings(settingsJson.settings);
      } catch {
        if (active) showToast("Error loading admin data.");
      } finally {
        if (active) setLoadingData(false);
      }
    }

    fetchAdminData();
    return () => {
      active = false;
    };
  }, [authed]);

  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    setLoginError("");
    setLoginLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: loginEmail.trim(),
          password: loginPassword,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setLoginError(data.error || "Invalid credentials");
        setLoginLoading(false);
        return;
      }
      setLoadingData(true);
      setAuthed(true);
      setLoginPassword("");
    } catch {
      setLoginError("Could not reach login server.");
    } finally {
      setLoginLoading(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    setAuthed(false);
  }

  // -------- LEAD ACTIONS --------
  async function handleLeadUpdate(
    id: string,
    patch: { status?: LeadStatus; notes?: string }
  ) {
    const res = await fetch(`/api/leads/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      const data = (await res.json()) as { lead: Lead };
      setLeads((prev) => prev.map((l) => (l.id === id ? data.lead : l)));
      showToast("Lead updated");
    }
  }

  async function handleLeadDelete(id: string) {
    if (!confirm("Delete this lead permanently?")) return;
    const res = await fetch(`/api/leads/${id}`, { method: "DELETE" });
    if (res.ok) {
      setLeads((prev) => prev.filter((l) => l.id !== id));
      showToast("Lead deleted");
    }
  }

  function exportLeadsCsv() {
    const headers = [
      "Name",
      "Email",
      "Phone",
      "Topic",
      "Preferred Time",
      "Challenge",
      "Source",
      "UTM Campaign",
      "Status",
      "Notes",
      "Created At",
    ];
    const escape = (val: string | undefined | null) =>
      `"${String(val ?? "").replace(/"/g, '""')}"`;

    const rows = leads.map((l) =>
      [
        l.name,
        l.email,
        l.phone,
        l.topic,
        l.preferredTime,
        l.challenge,
        l.source,
        l.utmCampaign,
        l.status,
        l.notes,
        l.createdAt,
      ]
        .map(escape)
        .join(",")
    );

    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `sahana-speaks-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  // -------- BOOKING ACTIONS --------
  async function handleBookingUpdate(
    id: string,
    patch: {
      eventStatus?: EventStatus;
      paymentStatus?: PaymentStatus;
      meetingLink?: string;
    }
  ) {
    const res = await fetch(`/api/bookings/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      const data = (await res.json()) as { booking: Booking };
      setBookings((prev) =>
        prev.map((b) => (b.id === id ? data.booking : b))
      );
      if (patch.paymentStatus) {
        setLeads((prev) =>
          prev.map((l) =>
            l.bookingId === id ? { ...l, paymentStatus: patch.paymentStatus } : l
          )
        );
      }
      showToast("Booking updated!");
    } else {
      showToast("Failed to update booking");
    }
  }

  // -------- PRICING & SETTINGS ACTIONS --------
  async function handleSaveSettings(e: FormEvent) {
    e.preventDefault();
    if (!settings) return;
    const res = await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });
    if (res.ok) {
      const data = (await res.json()) as { settings: SiteSettings };
      setSettings(data.settings);
      showToast("Global pricing & banner settings saved!");
    } else {
      showToast("Failed to save settings");
    }
  }

  async function handleSaveSession(session: SessionTopic) {
    const res = await fetch(`/api/sessions/${session.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: session.title,
        subtitle: session.subtitle,
        price: Number(session.price) || 0,
        originalPrice:
          session.originalPrice !== null && session.originalPrice !== undefined
            ? Number(session.originalPrice)
            : null,
        badge: session.badge ?? "",
        nextDate: session.nextDate,
        meetingLink: session.meetingLink ?? "",
        duration: session.duration,
        active: session.active,
      }),
    });
    if (res.ok) {
      const data = (await res.json()) as { session: SessionTopic };
      setSessions((prev) =>
        prev.map((s) => (s.id === session.id ? data.session : s))
      );
      showToast(`Saved "${session.title}" — live on website!`);
    } else {
      showToast("Could not update session");
    }
  }

  async function handleCreateSession(e: FormEvent) {
    e.preventDefault();
    if (!newSessTitle.trim()) return;
    setSavingNewSession(true);
    try {
      const res = await fetch("/api/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newSessTitle.trim(),
          subtitle: newSessSub.trim() || "Live Interactive Online Session",
          category: newSessCat,
          duration: newSessDuration,
          price: Number(newSessPrice) || 0,
          originalPrice: newSessOrigPrice ? Number(newSessOrigPrice) : null,
          nextDate: newSessDate,
          highlights: [
            "Guided live exercise & practical framework",
            "Interactive Q&A with Sahana",
          ],
          active: true,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { session: SessionTopic };
        setSessions((prev) => [...prev, data.session]);
        setNewSessionOpen(false);
        setNewSessTitle("");
        setNewSessSub("");
        showToast("New session created & live!");
      }
    } finally {
      setSavingNewSession(false);
    }
  }

  async function handleDeleteSession(id: string) {
    if (!confirm("Remove this session from the site?")) return;
    const res = await fetch(`/api/sessions/${id}`, { method: "DELETE" });
    if (res.ok) {
      setSessions((prev) => prev.filter((s) => s.id !== id));
      showToast("Session deleted");
    }
  }

  // -------- REVIEW ACTIONS --------
  function openNewReviewForm() {
    setEditingReviewId(null);
    setRevName("");
    setRevRole("");
    setRevTopic("Stress Management");
    setRevRating(5);
    setRevQuote("");
    setRevBefore("");
    setRevAfter("");
    setRevImage(null);
    setRevVerified(true);
    setReviewFormOpen(true);
  }

  function openEditReviewForm(r: Review) {
    setEditingReviewId(r.id);
    setRevName(r.name);
    setRevRole(r.roleOrCity);
    setRevTopic(r.topic);
    setRevRating(r.rating);
    setRevQuote(r.quote);
    setRevBefore(r.beforeState ?? "");
    setRevAfter(r.afterState ?? "");
    setRevImage(r.imageUrl ?? null);
    setRevVerified(r.verified);
    setReviewFormOpen(true);
  }

  async function handleReviewImageUpload(file: File | undefined) {
    if (!file) return;
    try {
      const dataUrl = await compressImageToDataUrl(file, 720, 0.82);
      setRevImage(dataUrl);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Image upload failed");
    }
  }

  async function handleSaveReview(e: FormEvent) {
    e.preventDefault();
    setSavingReview(true);
    try {
      const payload = {
        name: revName.trim(),
        roleOrCity: revRole.trim() || "Verified Client",
        topic: revTopic,
        rating: revRating,
        quote: revQuote.trim(),
        beforeState: revBefore.trim(),
        afterState: revAfter.trim(),
        imageUrl: revImage,
        verified: revVerified,
      };

      if (editingReviewId) {
        const res = await fetch(`/api/reviews/${editingReviewId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          const data = (await res.json()) as { review: Review };
          setReviews((prev) =>
            prev.map((r) => (r.id === editingReviewId ? data.review : r))
          );
          setReviewFormOpen(false);
          showToast("Review updated!");
        }
      } else {
        const res = await fetch("/api/reviews", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          const data = (await res.json()) as { review: Review };
          setReviews((prev) => [data.review, ...prev]);
          setReviewFormOpen(false);
          showToast("New review added to live site!");
        }
      }
    } finally {
      setSavingReview(false);
    }
  }

  async function handleDeleteReview(id: string) {
    if (!confirm("Delete this review permanently?")) return;
    const res = await fetch(`/api/reviews/${id}`, { method: "DELETE" });
    if (res.ok) {
      setReviews((prev) => prev.filter((r) => r.id !== id));
      showToast("Review removed");
    }
  }

  // ---------- LOGIN VIEW ----------
  if (!authed) {
    return (
      <main className="min-h-screen bg-[#fdfbf7] flex items-center justify-center p-4 relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full bg-[#fcebf0] blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-[#eaf4f4] blur-3xl"
        />

        <div className="relative w-full max-w-md rounded-3xl bg-white border border-[#dca11d]/40 gold-ring-subtle p-7 sm:p-9 space-y-6">
          <div className="text-center space-y-3">
            <img
              src="/logo.png"
              alt="Sahana Speaks"
              className="h-14 w-auto mx-auto object-contain"
            />
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#c60e46]">
                Client Control Panel
              </span>
              <h1 className="font-serif text-2xl font-bold text-[#084449] mt-0.5">
                Admin Sign In
              </h1>
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="block text-xs font-bold uppercase tracking-wider text-[#084449] mb-1.5"
              >
                Admin Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="username"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="admin@sahanaspeaks.com"
                className="w-full min-h-[48px] rounded-xl border border-[#084449]/20 px-3.5 py-2.5 text-base focus:border-[#c60e46] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-bold uppercase tracking-wider text-[#084449] mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full min-h-[48px] rounded-xl border border-[#084449]/20 px-3.5 py-2.5 pr-12 text-base focus:border-[#c60e46] focus:outline-none"
                />
                <button
                  type="button"
                  aria-pressed={showPassword}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-[#4d5e61] hover:text-[#084449] cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>

            {loginError && (
              <p
                role="alert"
                className="rounded-xl bg-[#fcebf0] border border-[#c60e46]/30 px-3.5 py-2.5 text-sm font-medium text-[#a50a39]"
              >
                {loginError}
              </p>
            )}

            <button
              type="submit"
              disabled={loginLoading}
              className="btn-shimmer w-full min-h-[48px] rounded-full bg-[#084449] hover:bg-[#c60e46] text-white font-bold py-3 transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              {loginLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                "Sign In to Dashboard"
              )}
            </button>
          </form>

          <div className="rounded-2xl bg-[#fdfbf7] border border-[#084449]/10 p-3.5 text-xs text-[#4d5e61] space-y-1">
            <p className="font-bold text-[#084449]">
              Default Credentials (configured in .env.local):
            </p>
            <p>
              Email: <code className="font-mono text-[#c60e46]">admin@sahanaspeaks.com</code>
            </p>
            <p>
              Password: <code className="font-mono text-[#c60e46]">ChangeMe123!</code>
            </p>
          </div>

          <div className="text-center">
            <Link
              href="/"
              className="text-xs font-semibold text-[#084449] hover:text-[#c60e46]"
            >
              &larr; Return to Public Website
            </Link>
          </div>
        </div>
      </main>
    );
  }

  // ---------- FILTERED LEADS ----------
  const filteredLeads = leads.filter((l) => {
    const matchesStatus =
      leadStatusFilter === "all" || l.status === leadStatusFilter;
    const q = leadSearch.trim().toLowerCase();
    const matchesSearch =
      !q ||
      l.name.toLowerCase().includes(q) ||
      l.email.toLowerCase().includes(q) ||
      l.phone.toLowerCase().includes(q) ||
      l.topic.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  const newLeadCount = leads.filter((l) => l.status === "new").length;
  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
      : "5.0";

  return (
    <div className="min-h-screen bg-[#fdfbf7] text-[#172527]">
      {/* Top Admin Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#084449]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img
              src="/logo.png"
              alt="Sahana Speaks"
              className="h-10 w-auto object-contain"
            />
            <span className="hidden sm:inline-block px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#eaf4f4] text-[#084449]">
              Admin Portal
            </span>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold bg-[#eaf4f4] text-[#084449] hover:bg-[#d8ecec] transition-colors"
            >
              View Site
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold bg-[#fcebf0] text-[#c60e46] hover:bg-[#f7d8e2] transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 rounded-2xl bg-[#084449] text-white px-5 py-3 shadow-xl border border-[#dca11d]/50 text-sm font-semibold flex items-center gap-2"
        >
          <CheckCircle2 className="w-4 h-4 text-[#f4d27a]" />
          {toast}
        </div>
      )}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* KPI Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl bg-white border border-[#084449]/10 p-5 shadow-xs">
            <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#4d5e61]">
              Total Leads
              <Users className="w-4 h-4 text-[#084449]" />
            </div>
            <p className="font-serif text-3xl font-bold text-[#084449] mt-2">
              {leads.length}
            </p>
            <p className="text-xs text-[#c60e46] font-semibold mt-1">
              {newLeadCount} new awaiting follow-up
            </p>
          </div>

          <div className="rounded-2xl bg-white border border-[#084449]/10 p-5 shadow-xs">
            <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#4d5e61]">
              Live Reviews
              <MessageSquare className="w-4 h-4 text-[#c60e46]" />
            </div>
            <p className="font-serif text-3xl font-bold text-[#084449] mt-2">
              {reviews.length}
            </p>
            <p className="text-xs text-[#4d5e61] mt-1">
              Avg Rating: <strong className="text-[#b87e09]">{avgRating}/5 ★</strong>
            </p>
          </div>

          <div className="rounded-2xl bg-white border border-[#084449]/10 p-5 shadow-xs">
            <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#4d5e61]">
              Active Sessions
              <Tag className="w-4 h-4 text-[#dca11d]" />
            </div>
            <p className="font-serif text-3xl font-bold text-[#084449] mt-2">
              {sessions.filter((s) => s.active).length}
            </p>
            <p className="text-xs text-[#4d5e61] mt-1">
              Currency: {settings?.currencySymbol || "₹"}
            </p>
          </div>

          <div className="rounded-2xl bg-gradient-to-br from-[#084449] to-[#042d31] text-white p-5 shadow-xs">
            <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#f4d27a]">
              Quick Tip
              <Sparkles className="w-4 h-4" />
            </div>
            <p className="text-xs sm:text-sm text-white/90 mt-2 leading-relaxed">
              Edit session prices anytime in the{" "}
              <strong>Pricing &amp; Sessions</strong> tab — changes go live
              immediately!
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-[#084449]/12 pb-3">
          {(
            [
              { id: "leads", label: `Leads (${leads.length})`, icon: Users },
              {
                id: "bookings",
                label: `Bookings & Payments (${bookings.length})`,
                icon: CreditCard,
              },
              {
                id: "pricing",
                label: `Pricing & Sessions (${sessions.length})`,
                icon: Tag,
              },
              {
                id: "reviews",
                label: `Reviews (${reviews.length})`,
                icon: Star,
              },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-bold transition-all cursor-pointer ${
                  active
                    ? "bg-[#084449] text-white shadow-sm"
                    : "bg-white text-[#4d5e61] border border-[#084449]/15 hover:border-[#c60e46] hover:text-[#c60e46]"
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </button>
            );
          })}
        </div>

        {loadingData && (
          <div className="py-12 flex items-center justify-center gap-2 text-[#084449] font-semibold">
            <Loader2 className="w-5 h-5 animate-spin" />
            Loading dashboard data...
          </div>
        )}

        {/* ==================== TAB 1: LEADS ==================== */}
        {!loadingData && tab === "leads" && (
          <section className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3 flex-1">
                <div className="relative flex-1 min-w-[220px] max-w-md">
                  <Search className="w-4 h-4 text-[#4d5e61] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    placeholder="Search name, phone, email, or topic..."
                    value={leadSearch}
                    onChange={(e) => setLeadSearch(e.target.value)}
                    className="w-full min-h-[44px] pl-10 pr-4 rounded-xl border border-[#084449]/18 bg-white text-sm focus:border-[#c60e46] focus:outline-none"
                  />
                </div>
                <select
                  value={leadStatusFilter}
                  onChange={(e) => setLeadStatusFilter(e.target.value)}
                  className="min-h-[44px] rounded-xl border border-[#084449]/18 bg-white px-3.5 text-sm font-semibold text-[#084449]"
                >
                  <option value="all">All Statuses</option>
                  <option value="new">New</option>
                  <option value="contacted">Contacted</option>
                  <option value="enrolled">Enrolled</option>
                  <option value="archived">Archived</option>
                </select>
              </div>

              <button
                type="button"
                onClick={exportLeadsCsv}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-[#eaf4f4] hover:bg-[#d8ecec] text-[#084449] text-xs sm:text-sm font-bold border border-[#084449]/15 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                Export CSV
              </button>
            </div>

            {filteredLeads.length === 0 ? (
              <div className="rounded-3xl bg-white border border-[#084449]/10 p-10 text-center text-[#4d5e61]">
                No leads match your current filter.
              </div>
            ) : (
              <div className="space-y-3">
                {filteredLeads.map((lead) => (
                  <div
                    key={lead.id}
                    className="rounded-2xl bg-white border border-[#084449]/12 p-5 shadow-xs hover:border-[#dca11d]/50 transition-colors"
                  >
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <h3 className="font-serif text-lg font-bold text-[#084449]">
                            {lead.name}
                          </h3>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase border ${
                              STATUS_BADGE[lead.status]
                            }`}
                          >
                            {lead.status}
                          </span>
                          {lead.paymentStatus && (
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase border ${
                                PAYMENT_STATUS_BADGE[lead.paymentStatus]
                              }`}
                            >
                              Pay: {lead.paymentStatus}
                            </span>
                          )}
                          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#fdfbf7] border border-[#084449]/12 text-[#084449]">
                            {lead.topic}
                          </span>
                        </div>

                        <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-[#4d5e61]">
                          <a
                            href={`tel:${lead.phone}`}
                            className="font-semibold text-[#084449] hover:text-[#c60e46]"
                          >
                            {lead.phone}
                          </a>
                          <a
                            href={`mailto:${lead.email}`}
                            className="hover:text-[#c60e46]"
                          >
                            {lead.email}
                          </a>
                          {lead.preferredTime && (
                            <span>Slot: {lead.preferredTime}</span>
                          )}
                          <span>
                            Source:{" "}
                            <strong className="text-[#084449]">
                              {lead.source || "Direct"}
                            </strong>
                            {lead.utmCampaign ? ` (${lead.utmCampaign})` : ""}
                          </span>
                          <span>
                            {new Date(lead.createdAt).toLocaleString()}
                          </span>
                        </div>

                        {lead.challenge && (
                          <p className="text-sm text-[#172527] bg-[#fdfbf7] rounded-xl px-3 py-2 border border-[#084449]/8 mt-2">
                            <span className="font-semibold text-[#c60e46]">
                              Challenge:{" "}
                            </span>
                            {lead.challenge}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                        <select
                          aria-label={`Status for ${lead.name}`}
                          value={lead.status}
                          onChange={(e) =>
                            handleLeadUpdate(lead.id, {
                              status: e.target.value as LeadStatus,
                            })
                          }
                          className="min-h-[40px] rounded-xl border border-[#084449]/20 bg-[#fdfbf7] px-3 text-xs font-bold text-[#084449]"
                        >
                          <option value="new">New</option>
                          <option value="contacted">Contacted</option>
                          <option value="enrolled">Enrolled</option>
                          <option value="archived">Archived</option>
                        </select>

                        <a
                          href={`https://wa.me/${lead.phone.replace(/\D/g, "")}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3.5 py-2 rounded-xl bg-[#eaf4f4] hover:bg-[#084449] text-[#084449] hover:text-white text-xs font-bold transition-colors"
                        >
                          WhatsApp
                        </a>

                        <button
                          type="button"
                          onClick={() => handleLeadDelete(lead.id)}
                          aria-label={`Delete lead ${lead.name}`}
                          className="p-2 rounded-xl bg-[#fcebf0] text-[#c60e46] hover:bg-[#c60e46] hover:text-white transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Internal Notes */}
                    <div className="mt-3 pt-3 border-t border-[#084449]/8 flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        placeholder="Add private follow-up notes..."
                        value={lead.notes ?? ""}
                        onChange={(e) => {
                          const val = e.target.value;
                          setLeads((prev) =>
                            prev.map((l) =>
                              l.id === lead.id ? { ...l, notes: val } : l
                            )
                          );
                        }}
                        className="flex-1 min-h-[38px] rounded-xl border border-[#084449]/15 bg-[#fdfbf7] px-3 text-xs text-[#172527] focus:border-[#084449] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          handleLeadUpdate(lead.id, { notes: lead.notes ?? "" })
                        }
                        className="px-4 py-1.5 rounded-xl bg-[#084449] text-white text-xs font-bold hover:bg-[#c60e46] transition-colors cursor-pointer"
                      >
                        Save Note
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* ==================== TAB: BOOKINGS & PAYMENTS ==================== */}
        {!loadingData && tab === "bookings" && (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-serif text-2xl font-bold text-[#084449]">
                  Bookings, Payments &amp; Completed Events
                </h2>
                <p className="text-xs sm:text-sm text-[#4d5e61]">
                  Track Razorpay payments, add Zoom/Meet links, and mark
                  attended sessions as Completed (visible in user&apos;s My
                  Bookings).
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <select
                  value={bookingPayFilter}
                  onChange={(e) => setBookingPayFilter(e.target.value)}
                  className="min-h-[40px] rounded-xl border border-[#084449]/20 bg-white px-3 text-xs font-bold text-[#084449]"
                >
                  <option value="all">All Payment Statuses</option>
                  <option value="paid">Paid</option>
                  <option value="free">Free</option>
                  <option value="pending">Pending</option>
                  <option value="failed">Failed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
                <select
                  value={bookingEventFilter}
                  onChange={(e) => setBookingEventFilter(e.target.value)}
                  className="min-h-[40px] rounded-xl border border-[#084449]/20 bg-white px-3 text-xs font-bold text-[#084449]"
                >
                  <option value="all">All Event States</option>
                  <option value="upcoming">Upcoming</option>
                  <option value="completed">Completed</option>
                </select>
              </div>
            </div>

            {bookings.filter(
              (b) =>
                (bookingPayFilter === "all" ||
                  b.paymentStatus === bookingPayFilter) &&
                (bookingEventFilter === "all" ||
                  b.eventStatus === bookingEventFilter)
            ).length === 0 ? (
              <div className="rounded-3xl bg-white border border-[#084449]/10 p-10 text-center text-[#4d5e61]">
                No bookings recorded yet. Bookings appear here automatically
                when visitors book a session or initiate Razorpay checkout.
              </div>
            ) : (
              <div className="space-y-3">
                {bookings
                  .filter(
                    (b) =>
                      (bookingPayFilter === "all" ||
                        b.paymentStatus === bookingPayFilter) &&
                      (bookingEventFilter === "all" ||
                        b.eventStatus === bookingEventFilter)
                  )
                  .map((b) => (
                    <div
                      key={b.id}
                      className="rounded-2xl bg-white border border-[#084449]/12 p-5 shadow-xs space-y-3"
                    >
                      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-serif text-lg font-bold text-[#084449]">
                              {b.name}
                            </h3>
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase border ${
                                PAYMENT_STATUS_BADGE[b.paymentStatus]
                              }`}
                            >
                              {b.paymentStatus}
                            </span>
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase ${
                                b.eventStatus === "completed"
                                  ? "bg-[#dca11d]/20 text-[#855802]"
                                  : "bg-[#084449] text-white"
                              }`}
                            >
                              {b.eventStatus}
                            </span>
                            <span className="text-sm font-extrabold text-[#084449]">
                              {b.amount === 0
                                ? "FREE"
                                : `${b.currencySymbol}${b.amount}`}
                            </span>
                          </div>

                          <p className="text-sm font-semibold text-[#084449]">
                            {b.topic} ({b.sessionDate})
                          </p>

                          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#4d5e61]">
                            <span>{b.email}</span>
                            <span>{b.phone}</span>
                            {b.razorpayPaymentId && (
                              <span>
                                Payment ID:{" "}
                                <code className="font-mono text-[#084449]">
                                  {b.razorpayPaymentId}
                                </code>
                              </span>
                            )}
                            {b.razorpayOrderId && (
                              <span>
                                Order:{" "}
                                <code className="font-mono">
                                  {b.razorpayOrderId}
                                </code>
                              </span>
                            )}
                          </div>

                          {b.paymentFailureReason &&
                            b.paymentStatus !== "paid" && (
                              <p className="text-xs font-semibold text-[#c60e46]">
                                Note: {b.paymentFailureReason}
                              </p>
                            )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <select
                            aria-label={`Event status for ${b.name}`}
                            value={b.eventStatus}
                            onChange={(e) =>
                              handleBookingUpdate(b.id, {
                                eventStatus: e.target.value as EventStatus,
                              })
                            }
                            className="min-h-[38px] rounded-xl border border-[#084449]/20 bg-[#fdfbf7] px-3 text-xs font-bold text-[#084449]"
                          >
                            <option value="upcoming">Upcoming</option>
                            <option value="completed">Mark Completed</option>
                          </select>

                          <select
                            aria-label={`Payment status for ${b.name}`}
                            value={b.paymentStatus}
                            onChange={(e) =>
                              handleBookingUpdate(b.id, {
                                paymentStatus: e.target.value as PaymentStatus,
                              })
                            }
                            className="min-h-[38px] rounded-xl border border-[#084449]/20 bg-white px-3 text-xs font-bold text-[#084449]"
                          >
                            <option value="paid">Paid</option>
                            <option value="free">Free</option>
                            <option value="pending">Pending</option>
                            <option value="failed">Failed</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-[#084449]/8 flex flex-col sm:flex-row gap-2">
                        <input
                          type="url"
                          placeholder="Zoom / Google Meet link for this attendee..."
                          value={b.meetingLink ?? ""}
                          onChange={(e) => {
                            const val = e.target.value;
                            setBookings((prev) =>
                              prev.map((item) =>
                                item.id === b.id
                                  ? { ...item, meetingLink: val }
                                  : item
                              )
                            );
                          }}
                          className="flex-1 min-h-[38px] rounded-xl border border-[#084449]/15 bg-[#fdfbf7] px-3 text-xs"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            handleBookingUpdate(b.id, {
                              meetingLink: b.meetingLink ?? "",
                            })
                          }
                          className="px-4 py-1.5 rounded-xl bg-[#084449] text-white text-xs font-bold hover:bg-[#c60e46] transition-colors cursor-pointer"
                        >
                          Save Link
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </section>
        )}

        {/* ==================== TAB 2: PRICING & SESSIONS ==================== */}
        {!loadingData && tab === "pricing" && (
          <section className="space-y-8">
            {/* Global Currency & Offer Banner Settings */}
            {settings && (
              <form
                onSubmit={handleSaveSettings}
                className="rounded-3xl bg-white border border-[#dca11d]/40 p-6 sm:p-7 space-y-5 shadow-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#084449]/10 pb-4">
                  <div>
                    <h2 className="font-serif text-xl font-bold text-[#084449]">
                      Global Pricing &amp; Hero Settings
                    </h2>
                    <p className="text-xs text-[#4d5e61]">
                      Update currency symbol, intro call fee, and live cohort
                      announcement across the entire website.
                    </p>
                  </div>
                  <button
                    type="submit"
                    className="btn-shimmer px-6 py-2.5 rounded-full bg-[#c60e46] hover:bg-[#a50a39] text-white text-sm font-bold cursor-pointer"
                  >
                    Save Global Settings
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#084449] mb-1">
                      Currency Symbol
                    </label>
                    <select
                      value={settings.currencySymbol}
                      onChange={(e) =>
                        setSettings({ ...settings, currencySymbol: e.target.value })
                      }
                      className="w-full min-h-[44px] rounded-xl border border-[#084449]/20 px-3 text-sm font-bold bg-white"
                    >
                      <option value="₹">₹ (INR)</option>
                      <option value="$">$ (USD)</option>
                      <option value="£">£ (GBP)</option>
                      <option value="€">€ (EUR)</option>
                      <option value="AED ">AED</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#084449] mb-1">
                      Intro Clarity Call Price (0 = FREE)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={settings.discoveryCallPrice}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          discoveryCallPrice: Number(e.target.value) || 0,
                        })
                      }
                      className="w-full min-h-[44px] rounded-xl border border-[#084449]/20 px-3 text-sm font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#084449] mb-1">
                      WhatsApp Number (for Thank-You Page)
                    </label>
                    <input
                      type="text"
                      value={settings.whatsappNumber}
                      onChange={(e) =>
                        setSettings({ ...settings, whatsappNumber: e.target.value })
                      }
                      className="w-full min-h-[44px] rounded-xl border border-[#084449]/20 px-3 text-sm"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#084449] mb-1">
                      Top Live Announcement Bar
                    </label>
                    <input
                      type="text"
                      value={settings.nextLiveBanner}
                      onChange={(e) =>
                        setSettings({ ...settings, nextLiveBanner: e.target.value })
                      }
                      className="w-full min-h-[44px] rounded-xl border border-[#084449]/20 px-3 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#084449] mb-1">
                      Hero CTA Button Text
                    </label>
                    <input
                      type="text"
                      value={settings.discoveryCallLabel}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          discoveryCallLabel: e.target.value,
                        })
                      }
                      className="w-full min-h-[44px] rounded-xl border border-[#084449]/20 px-3 text-sm"
                    />
                  </div>
                </div>
              </form>
            )}

            {/* Session Cards Editor */}
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <h2 className="font-serif text-2xl font-bold text-[#084449]">
                  Session Topics &amp; Live Prices
                </h2>
                <button
                  type="button"
                  onClick={() => setNewSessionOpen(true)}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#084449] hover:bg-[#c60e46] text-white text-sm font-bold transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Add New Session
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {sessions.map((sess) => (
                  <div
                    key={sess.id}
                    className="rounded-3xl bg-white border border-[#084449]/15 p-6 space-y-4 shadow-xs"
                  >
                    <div className="flex items-center justify-between gap-3 border-b border-[#084449]/10 pb-3">
                      <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#eaf4f4] text-[#084449]">
                        {sess.category}
                      </span>
                      <label className="inline-flex items-center gap-2 text-xs font-bold text-[#084449] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={sess.active}
                          onChange={(e) =>
                            setSessions((prev) =>
                              prev.map((s) =>
                                s.id === sess.id
                                  ? { ...s, active: e.target.checked }
                                  : s
                              )
                            )
                          }
                          className="accent-[#084449] w-4 h-4"
                        />
                        Visible on Site
                      </label>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div className="sm:col-span-2">
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-[#4d5e61] mb-1">
                          Session Title
                        </label>
                        <input
                          type="text"
                          value={sess.title}
                          onChange={(e) =>
                            setSessions((prev) =>
                              prev.map((s) =>
                                s.id === sess.id
                                  ? { ...s, title: e.target.value }
                                  : s
                              )
                            )
                          }
                          className="w-full min-h-[42px] rounded-xl border border-[#084449]/20 px-3 text-sm font-bold text-[#084449]"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-[#c60e46] mb-1">
                          Live Price ({settings?.currencySymbol || "₹"})
                        </label>
                        <input
                          type="number"
                          min={0}
                          value={sess.price}
                          onChange={(e) =>
                            setSessions((prev) =>
                              prev.map((s) =>
                                s.id === sess.id
                                  ? { ...s, price: Number(e.target.value) || 0 }
                                  : s
                              )
                            )
                          }
                          className="w-full min-h-[42px] rounded-xl border-2 border-[#c60e46]/40 bg-[#fcebf0]/30 px-3 text-base font-extrabold text-[#084449]"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-[#4d5e61] mb-1">
                          Strike-through Original Price
                        </label>
                        <input
                          type="number"
                          min={0}
                          value={sess.originalPrice ?? ""}
                          placeholder="Optional"
                          onChange={(e) =>
                            setSessions((prev) =>
                              prev.map((s) =>
                                s.id === sess.id
                                  ? {
                                      ...s,
                                      originalPrice: e.target.value
                                        ? Number(e.target.value)
                                        : null,
                                    }
                                  : s
                              )
                            )
                          }
                          className="w-full min-h-[42px] rounded-xl border border-[#084449]/20 px-3 text-sm"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-[#4d5e61] mb-1">
                          Next Batch Date / Time
                        </label>
                        <input
                          type="text"
                          value={sess.nextDate}
                          onChange={(e) =>
                            setSessions((prev) =>
                              prev.map((s) =>
                                s.id === sess.id
                                  ? { ...s, nextDate: e.target.value }
                                  : s
                              )
                            )
                          }
                          className="w-full min-h-[42px] rounded-xl border border-[#084449]/20 px-3 text-sm"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-[#4d5e61] mb-1">
                          Highlight Badge
                        </label>
                        <input
                          type="text"
                          value={sess.badge ?? ""}
                          placeholder="e.g. Most Popular"
                          onChange={(e) =>
                            setSessions((prev) =>
                              prev.map((s) =>
                                s.id === sess.id
                                  ? { ...s, badge: e.target.value }
                                  : s
                              )
                            )
                          }
                          className="w-full min-h-[42px] rounded-xl border border-[#084449]/20 px-3 text-sm"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-[#4d5e61] mb-1">
                          Default Zoom / Meeting Link (Optional)
                        </label>
                        <input
                          type="url"
                          value={sess.meetingLink ?? ""}
                          placeholder="https://zoom.us/j/..."
                          onChange={(e) =>
                            setSessions((prev) =>
                              prev.map((s) =>
                                s.id === sess.id
                                  ? { ...s, meetingLink: e.target.value }
                                  : s
                              )
                            )
                          }
                          className="w-full min-h-[42px] rounded-xl border border-[#084449]/20 px-3 text-sm"
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <button
                        type="button"
                        onClick={() => handleDeleteSession(sess.id)}
                        className="inline-flex items-center gap-1 text-xs font-bold text-[#c60e46] hover:underline cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete
                      </button>

                      <button
                        type="button"
                        onClick={() => handleSaveSession(sess)}
                        className="px-5 py-2.5 rounded-full bg-[#084449] hover:bg-[#c60e46] text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer"
                      >
                        Update Price &amp; Save
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ==================== TAB 3: REVIEWS MANAGER ==================== */}
        {!loadingData && tab === "reviews" && (
          <section className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-serif text-2xl font-bold text-[#084449]">
                  Manage Client Reviews
                </h2>
                <p className="text-xs sm:text-sm text-[#4d5e61]">
                  Add new reviews with photos, edit visitor submissions, or
                  remove any review.
                </p>
              </div>
              <button
                type="button"
                onClick={openNewReviewForm}
                className="btn-shimmer inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#c60e46] hover:bg-[#a50a39] text-white text-sm font-bold cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Add Review
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {reviews.map((r) => (
                <div
                  key={r.id}
                  className="rounded-3xl bg-white border border-[#084449]/12 p-5 flex flex-col justify-between gap-4 shadow-xs"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-[#dca11d]">
                        {"★".repeat(r.rating)}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#eaf4f4] text-[#084449]">
                        {r.topic}
                      </span>
                    </div>

                    {r.imageUrl && (
                      <img
                        src={r.imageUrl}
                        alt={r.name}
                        className="w-full h-36 object-cover rounded-2xl border border-[#084449]/10"
                      />
                    )}

                    <p className="text-sm text-[#172527] leading-relaxed">
                      &ldquo;{r.quote}&rdquo;
                    </p>

                    <div className="text-xs text-[#4d5e61]">
                      <strong className="text-[#084449]">{r.name}</strong> •{" "}
                      {r.roleOrCity}
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-[#084449]/10">
                    <button
                      type="button"
                      onClick={() => openEditReviewForm(r)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#eaf4f4] hover:bg-[#084449] text-[#084449] hover:text-white text-xs font-bold transition-colors cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteReview(r.id)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#fcebf0] hover:bg-[#c60e46] text-[#c60e46] hover:text-white text-xs font-bold transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>

      {/* Review Add / Edit Modal */}
      {reviewFormOpen && (
        <div className="fixed inset-0 z-50 bg-[#042d31]/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-lg rounded-3xl bg-white p-6 sm:p-7 border border-[#dca11d]/40 shadow-2xl space-y-4 my-auto">
            <div className="flex items-center justify-between border-b border-[#084449]/10 pb-3">
              <h3 className="font-serif text-xl font-bold text-[#084449]">
                {editingReviewId ? "Edit Client Review" : "Add New Review"}
              </h3>
              <button
                type="button"
                onClick={() => setReviewFormOpen(false)}
                className="p-2 rounded-full hover:bg-[#fcebf0] text-[#084449] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveReview} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#084449] mb-1">
                    Client Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={revName}
                    onChange={(e) => setRevName(e.target.value)}
                    className="w-full min-h-[42px] rounded-xl border border-[#084449]/20 px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#084449] mb-1">
                    Role / City
                  </label>
                  <input
                    type="text"
                    value={revRole}
                    onChange={(e) => setRevRole(e.target.value)}
                    className="w-full min-h-[42px] rounded-xl border border-[#084449]/20 px-3 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#084449] mb-1">
                    Topic
                  </label>
                  <input
                    type="text"
                    value={revTopic}
                    onChange={(e) => setRevTopic(e.target.value)}
                    className="w-full min-h-[42px] rounded-xl border border-[#084449]/20 px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#084449] mb-1">
                    Star Rating
                  </label>
                  <select
                    value={revRating}
                    onChange={(e) => setRevRating(Number(e.target.value))}
                    className="w-full min-h-[42px] rounded-xl border border-[#084449]/20 px-3 text-sm bg-white"
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>
                        {n} Stars
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#084449] mb-1">
                  Review Quote *
                </label>
                <textarea
                  required
                  rows={3}
                  value={revQuote}
                  onChange={(e) => setRevQuote(e.target.value)}
                  className="w-full rounded-xl border border-[#084449]/20 px-3 py-2 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#c60e46] mb-1">
                    Before (Optional)
                  </label>
                  <input
                    type="text"
                    value={revBefore}
                    onChange={(e) => setRevBefore(e.target.value)}
                    className="w-full min-h-[40px] rounded-xl border border-[#084449]/20 px-3 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#084449] mb-1">
                    After (Optional)
                  </label>
                  <input
                    type="text"
                    value={revAfter}
                    onChange={(e) => setRevAfter(e.target.value)}
                    className="w-full min-h-[40px] rounded-xl border border-[#084449]/20 px-3 text-xs"
                  />
                </div>
              </div>

              <div>
                <span className="block text-xs font-bold text-[#084449] mb-1">
                  Photo / Screenshot
                </span>
                {revImage ? (
                  <div className="relative rounded-xl overflow-hidden border border-[#084449]/15">
                    <img
                      src={revImage}
                      alt="Preview"
                      className="w-full max-h-40 object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => setRevImage(null)}
                      className="absolute top-2 right-2 px-2.5 py-1 rounded-full bg-white text-[#c60e46] text-xs font-bold shadow cursor-pointer"
                    >
                      Remove Photo
                    </button>
                  </div>
                ) : (
                  <label className="flex items-center justify-center gap-2 rounded-xl border-2 border-dashed border-[#084449]/25 py-3 text-xs font-bold text-[#084449] cursor-pointer hover:bg-[#eaf4f4]/40">
                    <Camera className="w-4 h-4 text-[#c60e46]" />
                    Upload Photo
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={(e) =>
                        handleReviewImageUpload(e.target.files?.[0])
                      }
                      className="sr-only"
                    />
                  </label>
                )}
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-bold text-[#084449] cursor-pointer">
                <input
                  type="checkbox"
                  checked={revVerified}
                  onChange={(e) => setRevVerified(e.target.checked)}
                  className="accent-[#084449] w-4 h-4"
                />
                Show &ldquo;Verified&rdquo; badge
              </label>

              <button
                type="submit"
                disabled={savingReview}
                className="w-full min-h-[46px] rounded-full bg-[#084449] hover:bg-[#c60e46] text-white font-bold text-sm py-2.5 transition-colors cursor-pointer"
              >
                {savingReview ? "Saving..." : "Save Review"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* New Session Modal */}
      {newSessionOpen && (
        <div className="fixed inset-0 z-50 bg-[#042d31]/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 border border-[#dca11d]/40 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#084449]/10 pb-3">
              <h3 className="font-serif text-xl font-bold text-[#084449]">
                Add New Online Session
              </h3>
              <button
                type="button"
                onClick={() => setNewSessionOpen(false)}
                className="p-2 rounded-full hover:bg-[#fcebf0] text-[#084449] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSession} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-[#084449] mb-1">
                  Session Title *
                </label>
                <input
                  type="text"
                  required
                  value={newSessTitle}
                  onChange={(e) => setNewSessTitle(e.target.value)}
                  placeholder="e.g., Confidence & Self-Worth Intensive"
                  className="w-full min-h-[42px] rounded-xl border border-[#084449]/20 px-3 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#084449] mb-1">
                  Subtitle
                </label>
                <input
                  type="text"
                  value={newSessSub}
                  onChange={(e) => setNewSessSub(e.target.value)}
                  placeholder="Short transformation tagline"
                  className="w-full min-h-[42px] rounded-xl border border-[#084449]/20 px-3 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#084449] mb-1">
                    Category
                  </label>
                  <input
                    type="text"
                    value={newSessCat}
                    onChange={(e) => setNewSessCat(e.target.value)}
                    className="w-full min-h-[42px] rounded-xl border border-[#084449]/20 px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#084449] mb-1">
                    Duration
                  </label>
                  <input
                    type="text"
                    value={newSessDuration}
                    onChange={(e) => setNewSessDuration(e.target.value)}
                    className="w-full min-h-[42px] rounded-xl border border-[#084449]/20 px-3 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#c60e46] mb-1">
                    Price ({settings?.currencySymbol || "₹"})
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={newSessPrice}
                    onChange={(e) => setNewSessPrice(e.target.value)}
                    className="w-full min-h-[42px] rounded-xl border border-[#084449]/20 px-3 text-sm font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#4d5e61] mb-1">
                    Original Price
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={newSessOrigPrice}
                    onChange={(e) => setNewSessOrigPrice(e.target.value)}
                    className="w-full min-h-[42px] rounded-xl border border-[#084449]/20 px-3 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#084449] mb-1">
                  Next Batch Date
                </label>
                <input
                  type="text"
                  value={newSessDate}
                  onChange={(e) => setNewSessDate(e.target.value)}
                  className="w-full min-h-[42px] rounded-xl border border-[#084449]/20 px-3 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={savingNewSession}
                className="w-full min-h-[46px] rounded-full bg-[#c60e46] hover:bg-[#a50a39] text-white font-bold text-sm py-2.5 cursor-pointer"
              >
                {savingNewSession ? "Creating..." : "Create & Publish Session"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
