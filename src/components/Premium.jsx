import axios from "axios";
import { useEffect, useState } from "react";

const plans = [
  {
    name: "bronze",
    price: "₹129",
    duration: "/month",
    features: [
      "Browse unlimited profiles",
      "Send 20 connection requests/day",
      "View 5 profile visitors/day",
      "Basic profile customization",
      "Real-time chat",
    ],
  },
  {
    name: "silver",
    price: "₹1290",
    duration: "/month",
    features: [
      "Everything in Bronze",
      "Unlimited connection requests",
      "View all profile visitors",
      "Advanced filters",
      "Priority profile visibility",
      "Read receipts",
    ],
  },
  {
    name: "gold",
    price: "₹2900",
    duration: "/month",
    features: [
      "Everything in Silver",
      "AI recommendations",
      "See who liked your profile",
      "Unlimited profile visit history",
      "Top profile visibility",
      "Profile analytics",
      "Profile boost",
    ],
  },
];

const Premium = () => {
  const [isUserPremium, setIsUserPremium] = useState(false);
  const [membershipType, setMembershipType] = useState("");

  useEffect(() => {
    verifyPremiumUser();
  }, []);

  const verifyPremiumUser = async () => {
    try {
      const res = await axios.get(
        import.meta.env.VITE_BASE_URL + "/premium/verify",
        { withCredentials: true }
      );

      if (res.data.isPremium) {
        setIsUserPremium(true);
        setMembershipType(res.data.membershipType);
      }
    } catch (err) {
      console.log("Verify Error:", err.response?.data || err);
    }
  };

  const handleBuy = async (type) => {
    try {
      const res = await axios.post(
        import.meta.env.VITE_BASE_URL + "/payment/create",
        { membershipType: type },
        { withCredentials: true }
      );

      const { amount, keyId, currency, notes, orderId } = res.data;

      const options = {
        key: keyId,
        amount,
        currency,
        name: "Devtinder",
        description: "connect to other dev",
        order_id: orderId,
        prefill: {
          name: notes.firstName + " " + notes.lastName,
          email: notes.emailId,
          contact: "9999999999",
        },
        theme: { color: "#F37254" },
        // webhook ko DB update karne ka time do
        handler: () => {
          setTimeout(verifyPremiumUser, 3000);
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      console.log("Payment Error:", err.response?.data || err);
    }
  };

  if (isUserPremium) {
    return (
      <div className="w-full min-h-screen flex flex-col items-center justify-center gap-3">
        <h1 className="text-3xl font-bold">
          You are already a Premium member 🎉
        </h1>
        <p className="text-lg capitalize">Your plan: {membershipType}</p>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen flex flex-wrap justify-center items-center gap-6 p-5">
      {plans.map((plan) => (
        <div key={plan.name} className="card w-80 bg-base-100 shadow-sm border">
          <div className="card-body">
            <h2 className="card-title capitalize">{plan.name}</h2>

            <div className="flex items-end gap-1">
              <h1 className="text-3xl font-bold">{plan.price}</h1>
              <span className="text-sm text-gray-500">{plan.duration}</span>
            </div>

            <div className="divider"></div>

            <ul className="flex flex-col gap-3">
              {plan.features.map((feature, index) => (
                <li key={index} className="flex gap-2">
                  <span className="text-green-500">✓</span>
                  {feature}
                </li>
              ))}
            </ul>

            <div className="card-actions mt-5">
              <button
                onClick={() => handleBuy(plan.name)}
                className="btn btn-primary w-full"
              >
                Get {plan.name}
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default Premium;