import { useEffect, useState } from "react";
import { CheckCircle, XCircle } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";

import { verifyPayment } from "../../services/api";

import "./PaymentCallback.css";


function PaymentCallback() {

  const navigate = useNavigate();

  const [searchParams] = useSearchParams();

  const [status, setStatus] = useState("verifying");

  const [message, setMessage] = useState(
    "Verifying your payment..."
  );


  useEffect(() => {

    async function verify() {

      const reference =
        searchParams.get("reference");

      if (!reference) {

        setStatus("error");

        setMessage(
          "No payment reference was found."
        );

        return;
      }


      try {

        const data =
          await verifyPayment(reference);

        if (
          data.payment_status === "Paid"
        ) {

          
          setStatus("success");

          setMessage(
            "Your payment was successful!"
          );

          setTimeout(() => {

            navigate("/order-success", {
              state: {
                orderId: data.order_id,
                 orderCount: data.order_count
              }
            });

          }, 1500);

        } else {

          setStatus("error");

          setMessage(
            "Payment was not completed."
          );

        }

      } catch (error) {

        setStatus("error");

        setMessage(error.message);

      }

    }

    verify();

  }, [searchParams, navigate]);


  return (

    <div className="payment-callback-page">

      <div className="payment-callback-card">

        {status === "verifying" && (

          <>
            <div className="payment-spinner"></div>

            <h1>
              Verifying Payment
            </h1>

            <p>
              Please wait while we confirm
              your payment...
            </p>
          </>

        )}


        {status === "success" && (

          <>
            <CheckCircle
              size={60}
              className="payment-success-icon"
            />

            <h1>
              Payment Successful! 🎉
            </h1>

            <p>
              Your LadhiBread order has been
              confirmed.
            </p>
          </>

        )}


        {status === "error" && (

          <>
            <XCircle
              size={60}
              className="payment-error-icon"
            />

            <h1>
              Payment Not Completed
            </h1>

            <p>
              {message}
            </p>

            <button
              onClick={() =>
                navigate("/orders")
              }
            >
              View My Orders
            </button>
          </>

        )}

      </div>

    </div>

  );

}


export default PaymentCallback;