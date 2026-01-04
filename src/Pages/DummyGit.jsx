import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import PageContainer from "../Components/layout/PageContainer";
import MinimalButton from "../Components/ui/MinimalButton";
import StatusChip from "../Components/ui/StatusChip";
import {
  RefreshCw,
  Printer,
  Copy,
  ExternalLink,
  Check,
  X,
  Send,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";

export default function SplitView() {
  const navigate = useNavigate();
  const urlParams = new URLSearchParams(window.location.search);
  const sessionId = urlParams.get("id");

  const [session, setSession] = useState(null);
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  //   Fetch Data
  const fetchData = async () => {
    if (!sessionId) return;

    // Recode
    // const sessions = await base44.entities.SplitSession.filter({
    //   id: sessionId,
    // });
    const DB_NAME = 'SplitSession';
    const sessions = () => {
      const data = getAllRecords(DB_NAME);
      setSession(data.find((s) => s.id === sessionId) || null);
    };
    if (sessions.length > 0) {
      setSession(sessions[0]);
    }

    // const allEntries = await base44.entities.SplitEntry.filter({
    //   split_session_id: sessionId,
    // });
    // setEntries(allEntries);
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  });

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
    toast.success("Status updated");
  };

  const handleResend = async (entryId) => {
    //Resend logic
    toast.success("Link resent");
    fetchData();
  };

  const copyLink = (token) => {
    const baseUrl = window.location.origin;
    const pagePath = window.location.pathname.replace(/\/[^\/]*$/, "");
    const link = `${baseUrl}${pagePath}${createPageUrl(
      "PayLanding"
    )}?token=${token}`;
    navigator.clipboard.writeText(link);
    toast.success("Link copied to clipboard");
  };

  const getStatusSummary = () => {
    const paid = entries.filter((e) => e.payment_status === "paid").length;
    const pending = entries.filter(
      (e) => e.payment_status === "pending"
    ).length;
    const failed = entries.filter((e) => e.payment_status === "failed").length;
    return { paid, pending, failed };
  };

  const getPaymentBreakdown = () => {
    const totalPaid = entries
      .filter((e) => e.payment_status === "paid")
      .reduce((sum, e) => sum + e.amount, 0);
    const totalOutstanding = entries
      .filter((e) => e.payment_status !== "paid")
      .reduce((sum, e) => sum + e.amount, 0);
    return { totalPaid, totalOutstanding };
  };

  const handleCancelSession = async () => {
    if (
      !confirm(
        "Are you sure you want to cancel this split session? All pending payments will be cancelled."
      )
    ) {
      return;
    }
    setCancelling(true);
    // Update session status
    // await base44.entities.SplitSession.update(sessionId, {
    //   status: "cancelled",
    // });
    // // Update all pending entries to expired
    // for (const entry of entries) {
    //   if (entry.payment_status === "pending") {
    //     await base44.entities.SplitEntry.update(entry.id, {
    //       payment_status: "expired",
    //     });
    //   }
    // }
    toast.success("Split session cancelled");
    setCancelling(false);
    fetchData();
  };

  if (loading) {
    return (
      <PageContainer>
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#FF631F]"></div>
        </div>
      </PageContainer>
    );
  }

  if (!session) {
    return (
      <PageContainer title="Session Not Found" backTo="Home">
        <p className="text-[#6B7280]">
          This split session doesn't exist or has been removed.
        </p>
      </PageContainer>
    );
  }

  return (
    <>
      <p>{session.merchant_name}</p>
    </>
  );
}
