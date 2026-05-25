import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  useResendOtpMutation,
  useVerifyOtpMutation,
} from "@/redux/features/auth/authApi";
import CommonButton from "@/components/Reuseable/CommonButton";
import CommonHeading from "@/components/Reuseable/CommonHeading";
import CommonWrapper from "@/common/CommonWrapper";
import { toast } from "sonner";
import mail from "../assets/Auth/gmail.svg";
import password from "../assets/Auth/password.svg";

const verifyOtpSchema = z.object({
  otp: z
    .string()
    .min(1, "OTP is required")
    .regex(/^\d+$/, "OTP must contain only numbers")
    .min(4, "OTP is too short"),
});

type VerifyOtpFormInputs = z.infer<typeof verifyOtpSchema>;

const VerifyOtp = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const locationEmail = (location.state as { email?: string } | null)?.email;
  const [email] = useState(
    locationEmail || localStorage.getItem("pendingVerifyEmail") || ""
  );

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<VerifyOtpFormInputs>({
    resolver: zodResolver(verifyOtpSchema),
  });

  const [verifyOtp, { isLoading }] = useVerifyOtpMutation();
  const [resendOtp, { isLoading: isResending }] = useResendOtpMutation();

  const onSubmit = async (data: VerifyOtpFormInputs) => {
    if (!email) {
      navigate("/signup");
      return;
    }

    try {
      await verifyOtp({
        email: email.trim().toLowerCase(),
        otp: data.otp.trim(),
      }).unwrap();
      toast.success("OTP verified successfully");
      localStorage.removeItem("pendingVerifyEmail");
      navigate("/login");
    } catch (error: any) {
      const message =
        error?.data?.message || "OTP verification failed. Try again.";
      toast.error(message);
      console.error("OTP verification failed:", error);
    }
  };

  const handleResendOtp = async () => {
    if (!email) {
      navigate("/signup");
      return;
    }

    try {
      await resendOtp({ email: email.trim().toLowerCase() }).unwrap();
      toast.success("OTP resent to your email");
    } catch (error: any) {
      const message = error?.data?.message || "Resend OTP failed.";
      toast.error(message);
      console.error("Resend OTP failed:", error);
    }
  };

  const styles = {
    inputWrapper: "relative flex items-center",
    input:
      "w-full py-2 md:py-3 pl-12 pr-4 rounded-[8px] border border-primary-border bg-white focus:outline-none focus:border-blue-400 focus:shadow-2xl placeholder:text-sm placeholder:text-gray-400",
    icon: "absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 contrast-125",
    errorWrapper: "h-5 mt-1",
    error: "text-sm text-red-500",
  };

  return (
    <CommonWrapper>
      <div className="relative">
        <div className="w-full mx-auto bg-white rounded-[32px] shadow-[0_4px_24px_0_rgba(0,0,0,0.1)] px-6 md:px-[50px] lg:px-[100px] py-10">
          <div className="text-center mb-12 md:mb-[67px]">
            <CommonHeading
              title="Verify OTP"
              description="Enter the OTP sent to your email to complete your signup."
            />
          </div>

          <form
            onSubmit={handleSubmit(onSubmit)}
            className="lg:w-3/4 mx-auto lg:space-y-2"
          >
            <div>
              <div className={styles.inputWrapper}>
                <img src={mail} className={styles.icon} alt="Email Icon" />
                <input
                  type="email"
                  value={email}
                  disabled
                  className={`${styles.input} bg-gray-100`}
                />
              </div>
              <div className={styles.errorWrapper} />
            </div>

            <div>
              <div className={styles.inputWrapper}>
                <img src={password} className={styles.icon} alt="OTP Icon" />
                <input
                  type="text"
                  placeholder="Enter OTP"
                  {...register("otp")}
                  className={styles.input}
                />
              </div>
              <div className={styles.errorWrapper}>
                {errors.otp && <p className={styles.error}>{errors.otp.message}</p>}
              </div>
            </div>

            <CommonButton
              btnTitle={isLoading ? "Verifying..." : "Verify OTP"}
              type="submit"
              disabled={isLoading || !email}
            />

            <button
              type="button"
              onClick={handleResendOtp}
              disabled={isResending || !email}
              className="w-full mt-3 py-2 rounded-[8px] border border-primary-orange text-primary-orange font-semibold hover:bg-orange-50 disabled:opacity-50 cursor-pointer"
            >
              {isResending ? "Resending..." : "Resend OTP"}
            </button>

            <p className="text-center text-sm text-paragraph-gray mt-3">
              Back to{" "}
              <Link to="/login">
                <span className="text-primary-orange cursor-pointer font-semibold">
                  Login
                </span>
              </Link>
            </p>
          </form>
        </div>
      </div>
    </CommonWrapper>
  );
};

export default VerifyOtp;
