import { saveRecord } from "../../fakeDB";
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import PageContainer from "../Components/layout/PageContainer";
import MinimalInput from "../Components/ui/MinimalInput";
import MinimalButton from "../Components/ui/MinimalButton";
import { Plus, Trash2, Users, Send, User } from "lucide-react";

export default function SplitNew() {
  const navigate = useNavigate();
  const urlParams = new URLSearchParams(window.location.search);

  // Get merchant details from URL params (from API integration)
  const merchantName = urlParams.get("merchant") || "Demo Store";
  const orderAmount = urlParams.get("amount") || "";
  const orderId = urlParams.get("order_id") || "";
  const merchantId = urlParams.get("merchant_id") || "";

  const [loading, setLoading] = useState(false);
  const [initiatorName, setInitiatorName] = useState("");
  const [totalAmount, setTotalAmount] = useState(orderAmount);
  const [splitMode, setSplitMode] = useState("equal");
  const [friends, setFriends] = useState([
    { id: 1, name: "", phone: "", email: "", amount: "", is_initiator: true },
  ]);
  const [errors, setErrors] = useState({});

  const addFriend = () => {
    if (friends.length < 5) {
      setFriends([
        ...friends,
        {
          id: Date.now(),
          name: "",
          phone: "",
          email: "",
          amount: "",
          is_initiator: false,
        },
      ]);
    }
  };

  const removeFriend = (id) => {
    if (friends.length > 1) {
      setFriends(friends.filter((f) => f.id !== id));
    }
  };

  const updateFriend = (id, field, value) => {
    setFriends(
      friends.map((f) => (f.id === id ? { ...f, [field]: value } : f))
    );
  };

  const calculateAutoSplit = () => {
    if (!totalAmount || friends.length === 0) return friends;
    const total = parseFloat(totalAmount);
    const perPerson = Math.floor((total / friends.length) * 100) / 100;
    const remainder =
      Math.round((total - perPerson * friends.length) * 100) / 100;

    return friends.map((f, idx) => ({
      ...f,
      amount:
        idx === friends.length - 1
          ? (perPerson + remainder).toFixed(2)
          : perPerson.toFixed(2),
    }));
  };

  React.useEffect(() => {
    if (splitMode === "equal" && totalAmount) {
      setFriends(calculateAutoSplit());
    }
  }, [totalAmount, friends.length, splitMode]);

  const validate = () => {
    const newErrors = {};

    if (!initiatorName) newErrors.initiatorName = "Enter your name";

    if (!totalAmount || parseFloat(totalAmount) <= 0) {
      newErrors.totalAmount = "Enter a valid amount";
    }

    friends.forEach((friend, idx) => {
      if (!friend.name) newErrors[`friend_${idx}_name`] = "Required";
      if (!friend.phone) newErrors[`friend_${idx}_phone`] = "Required";
      if (
        splitMode === "custom" &&
        (!friend.amount || parseFloat(friend.amount) <= 0)
      ) {
        newErrors[`friend_${idx}_amount`] = "Required";
      }
    });

    // Validate split amounts equal total
    if (splitMode === "custom") {
      const splitTotal = friends.reduce(
        (sum, f) => sum + (parseFloat(f.amount) || 0),
        0
      );
      const merchantTotal = parseFloat(totalAmount);
      if (Math.abs(splitTotal - merchantTotal) > 0.01) {
        newErrors.splitTotal = `Split amounts must equal merchant amount (${merchantTotal.toFixed(
          2
        )} QAR)`;
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const generateToken = () => {
    const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
    let token = "";
    for (let i = 0; i < 32; i++) {
      token += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return token;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);

    const initiator = friends.find((f) => f.is_initiator);

    // Create split session
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    const splitSession = saveRecord("SplitSession", {
      id: Date.now(),
      merchant_name: merchantName,
      merchant_id: merchantId,
      order_id: orderId,
      initiator_name: initiatorName,
      total_amount: parseFloat(totalAmount),
      currency: "QAR",
      split_type: splitMode,
      status: "active",
      expires_at: expiresAt.toISOString(),
    });
    console.log("SplitSession", splitSession);

    // const session = await base44.entities.SplitSession.create({
    //   merchant_name: merchantName,
    //   merchant_id: merchantId,
    //   order_id: orderId,
    //   initiator_name: initiatorName,
    //   total_amount: parseFloat(totalAmount),
    //   currency: 'QAR',
    //   split_type: splitMode,
    //   status: 'active',
    //   expires_at: expiresAt.toISOString()
    // });

    // Create split entries for each friend
    const friendsWithAmounts =
      splitMode === "equal" ? calculateAutoSplit() : friends;

    for (const friend of friendsWithAmounts) {
      const linkToken = generateToken();
      const linkExpiresAt = new Date();
      linkExpiresAt.setDate(linkExpiresAt.getDate() + 7);

      const splitEntry = saveRecord("SplitEntry", {
        split_session_id: splitSession.id,
        name: friend.is_initiator ? `${friend.name} (Initiator)` : friend.name,
        phone: friend.phone,
        email: friend.email,
        amount: parseFloat(friend.amount),
        link_token: linkToken,
        link_expires_at: linkExpiresAt.toISOString(),
        link_sent_at: new Date().toISOString(),
        payment_status: "pending",
        otp_attempts: 0,
        otp_resend_count: 0,
      });
      console.log("Split Entry", splitEntry);

      // await base44.entities.SplitEntry.create({
      //   split_session_id: session.id,
      //   name: friend.is_initiator ? `${friend.name} (Initiator)` : friend.name,
      //   phone: friend.phone,
      //   email: friend.email,
      //   amount: parseFloat(friend.amount),
      //   link_token: linkToken,
      //   link_expires_at: linkExpiresAt.toISOString(),
      //   link_sent_at: new Date().toISOString(),
      //   payment_status: 'pending',
      //   otp_attempts: 0,
      //   otp_resend_count: 0
      // });
    }
    setLoading(false);
    navigate(`/SplitView?id=${splitSession.id}`);
  };
  return (
    <PageContainer
      title="Split Payment"
      subtitle={`Requested by ${merchantName}`}
      backTo="Home"
    >
      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Order Summary */}
        <div className="p-5 bg-gradient-to-br from-[#FF631F]/5 to-[#FF631F]/10 border border-[#FF631F]/20 rounded-2xl">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center">
              <span className="text-lg">🏪</span>
            </div>
            <div>
              <p className="text-xs text-[#6B7280] font-light">
                Order from
              </p>
              <p className="text-sm font-semibold text-[#0F172A]">
                {merchantName || "Demo Store"}
              </p>
              {orderId && (
                <p className="text-xs text-[#6B7280] font-light">
                  Order: {orderId}
                </p>
              )}
            </div>
          </div>
          <div className="pt-3 border-t border-[#FF631F]/20">
            <div className="flex items-baseline justify-between">
              <span className="text-sm text-[#6B7280] font-light">
                Total Amount
              </span>
              <div>
                <span className="text-2xl font-bold text-[#0F172A] font-weight-600">
                  {totalAmount}
                </span>
                <span className="text-sm text-[#6B7280] ml-1 font-light">
                  QAR
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Initiator Name */}
        <div className="space-y-4">
          <h3 className="text-sm font-medium text-[#0F172A] font-weight-400 mb-2">
            Your Name
          </h3>
          <MinimalInput
            placeholder="Enter your name"
            value={initiatorName}
            onChange={(e) => setInitiatorName(e.target.value)}
            error={errors.initiatorName}
          />
          <p className="text-xs text-[#6B7280] font-light">
            You're creating this split request
          </p>
        </div>

        {/* Amount Display */}
        {/* <div className="p-4 bg-[#F7F8FA] rounded-2xl">
          <div className="flex items-baseline justify-between">
            <span className="text-sm text-[#6B7280]">Total Order Amount</span>
            <div>
              <span className="text-2xl font-bold text-[#0F172A]">{totalAmount}</span>
              <span className="text-sm text-[#6B7280] ml-1">QAR</span>
            </div>
          </div>
        </div> */}

        {/* Split Mode */}
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-[#0F172A] mb-2 font-weight-400">
              Split Method
            </label>
            <div className="flex gap-2 p-1 bg-[#F7F8FA] rounded-xl">
              <button
                type="button"
                className={`flex-1 py-2 px-4 text-sm rounded-lg font-weight-400 transition-all ${
                  splitMode === "equal"
                    ? "bg-white shadow-sm text-[#0F172A]"
                    : "text-[#6B7280]"
                }`}
                onClick={() => setSplitMode("equal")}
              >
                Equal Split
              </button>
              <button
                type="button"
                className={`flex-1 py-2 px-4 text-sm rounded-lg font-weight-400 transition-all ${
                  splitMode === "custom"
                    ? "bg-white shadow-sm text-[#0F172A]"
                    : "text-[#6B7280]"
                }`}
                onClick={() => setSplitMode("custom")}
              >
                Custom Amounts
              </button>
            </div>
          </div>
        </div>

        {/* Participants List */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-[#0F172A] font-weight-400">
              Friends ({friends.length}/5)
            </h3>
            {friends.length < 5 && (
              <button
                type="button"
                onClick={addFriend}
                className="text-sm text-[#FF631F] hover:text-[#E5571B] flex items-center gap-1 font-light"
              >
                <Plus className="w-4 h-4" />
                Add Friend
              </button>
            )}
          </div>

          <div className="space-y-4">
            {friends.map((friend, idx) => (
              <div
                key={friend.id}
                className="p-4 bg-[#F7F8FA] rounded-xl space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-[#FF631F]/10 flex items-center justify-center">
                      <Users className="w-4 h-4 text-[#FF631F]" />
                    </div>
                    <div>
                      <span className="text-sm font-medium text-[#0F172A] font-weight-400">
                        Friend {idx + 1}
                      </span>
                      {friend.is_initiator && (
                        <span className="ml-2 text-xs px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full font-weight-400">
                          Initiator
                        </span>
                      )}
                    </div>
                  </div>
                  {friends.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeFriend(friend.id)}
                      className="p-1 text-[#6B7280] hover:text-red-500 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <div className="grid sm:grid-cols-2 gap-3">
                  <MinimalInput
                    placeholder="Name"
                    value={friend.name}
                    onChange={(e) =>
                      updateFriend(friend.id, "name", e.target.value)
                    }
                    error={errors[`friend_${idx}_name`]}
                    inputClassName="bg-white"
                  />
                  <MinimalInput
                    placeholder="Phone"
                    value={friend.phone}
                    onChange={(e) =>
                      updateFriend(friend.id, "phone", e.target.value)
                    }
                    error={errors[`friend_${idx}_phone`]}
                    inputClassName="bg-white"
                  />
                </div>

                <MinimalInput
                  placeholder="Email (optional)"
                  type="email"
                  value={friend.email}
                  onChange={(e) =>
                    updateFriend(friend.id, "email", e.target.value)
                  }
                  inputClassName="bg-white"
                />

                {splitMode === "custom" ? (
                  <MinimalInput
                    placeholder="Amount (QAR)"
                    type="number"
                    value={friend.amount}
                    onChange={(e) =>
                      updateFriend(friend.id, "amount", e.target.value)
                    }
                    error={errors[`friend_${idx}_amount`]}
                    inputClassName="bg-white"
                  />
                ) : (
                  friend.amount && (
                    <div className="text-right text-sm text-[#6B7280] font-light">
                      Amount:{" "}
                      <span className="font-medium text-[#0F172A]">
                        {friend.amount} QAR
                      </span>
                    </div>
                  )
                )}

                <div className="flex items-center gap-2 pt-3 border-t border-gray-200">
                  <input
                    type="checkbox"
                    id={`initiator_${friend.id}`}
                    checked={friend.is_initiator}
                    onChange={(e) => {
                      setFriends(
                        friends.map((f) => ({
                          ...f,
                          is_initiator: e.target.checked && f.id === friend.id,
                        }))
                      );
                    }}
                    className="rounded"
                  />
                  <label
                    htmlFor={`initiator_${friend.id}`}
                    className="text-xs text-[#6B7280] cursor-pointer font-light"
                  >
                    I am this person (will get payment link)
                  </label>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Summary */}
        {totalAmount && friends.length > 0 && (
          <div className="p-4 bg-[#F7F8FA] rounded-xl">
            <div className="flex justify-between items-center text-sm">
              <span className="text-[#6B7280] font-light">Total</span>
              <span className="font-semibold text-[#0F172A] font-weight-400">
                {totalAmount} QAR
              </span>
            </div>
            <div className="flex justify-between items-center text-sm mt-2">
              <span className="text-[#6B7280] font-light">
                Split between
              </span>
              <span className="text-[#0F172A] font-light">
                {friends.length} participant{friends.length > 1 ? "s" : ""}
              </span>
            </div>
            {splitMode === "custom" && (
              <div className="flex justify-between items-center text-sm mt-2 pt-2 border-t border-gray-200">
                <span className="text-[#6B7280] font-light">
                  Split total
                </span>
                <span
                  className={`font-semibold font-weight-400 ${
                    Math.abs(
                      friends.reduce(
                        (sum, f) => sum + (parseFloat(f.amount) || 0),
                        0
                      ) - parseFloat(totalAmount)
                    ) < 0.01
                      ? "text-green-600"
                      : "text-red-600"
                  }`}
                >
                  {friends
                    .reduce((sum, f) => sum + (parseFloat(f.amount) || 0), 0)
                    .toFixed(2)}{" "}
                  QAR
                </span>
              </div>
            )}
            {errors.splitTotal && (
              <p className="text-xs text-red-500 mt-2">{errors.splitTotal}</p>
            )}
          </div>
        )}

        <MinimalButton type="submit" className="w-full" loading={loading}>
          <Send className="w-4 h-4" />
          Request Payment
        </MinimalButton>
      </form>
    </PageContainer>
  );
}
