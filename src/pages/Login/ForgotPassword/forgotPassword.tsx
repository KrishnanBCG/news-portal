import axios from "axios";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

export default function ForgotPasswordPage() {
  const [forgotEmail, setforgotEmail] = useState("");
  // const [forgotEmailDetails, setforgotEmailDetails] = useState<any>({});
  const [isForgotEmail, setisForgotEmail] = useState(true);
  const [newPassword, setnewPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const url = import.meta.env.VITE_API_URL;

  const handelForgotEmailBtn = (e: React.ChangeEvent<HTMLInputElement>) => {
    setforgotEmail(e.target.value);
  };
  const handelPasswordBtn = (e: React.ChangeEvent<HTMLInputElement>) => {
    setnewPassword(e.target.value);
  };

  const checkEmailExits = (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");
    setLoading(true);
    axios
      .get(`${url}/auth/Forgot/${forgotEmail}`)
      .then(() => {
        // setforgotEmailDetails(res.data.data);
        setisForgotEmail(false);
      })
      .catch((err) => {
        setMessage(err.response?.data?.message ?? "Email not found.");
      })
      .finally(() => setLoading(false));
  };

  const resetPassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      setMessage("Password must be at least 6 characters.");
      return;
    }
    setMessage("");
    setLoading(true);
    const Put = {
      email: forgotEmail,
      newPassword: newPassword,
    };
    axios
      .post(`${url}/auth/ResetPassword`, Put)
      .then(() => {
        // setforgotEmailDetails({});
        navigate("/");
      })
      .catch((err) => {
        setMessage(err.response?.data?.message ?? "Reset failed. Try again.");
      })
      .finally(() => setLoading(false));
  };

  return (
    <div className="min-h-screen bg-gray-100 text-gray-900 flex justify-center">
      <div className="max-w-screen-xl m-0 sm:m-10 bg-white shadow sm:rounded-lg flex justify-center flex-1">
        <div className="lg:w-1/2 xl:w-5/12 p-6 sm:p-12">
          <div className="mt-12 flex flex-col items-center">
            <h1 className="text-2xl xl:text-3xl font-extrabold">
              {isForgotEmail ? "Forgot Password" : "Reset Password"}
            </h1>
            <p className="text-sm text-gray-600 mt-3 text-center">
              {isForgotEmail
                ? "Enter your email address to continue."
                : "Enter a new password for your account."}
            </p>

            {message && (
              <p className="mt-4 text-sm text-center text-red-500">{message}</p>
            )}

            {isForgotEmail && (
              <div className="w-full flex-1 mt-8">
                <form onSubmit={checkEmailExits}>
                  <div className="mx-auto max-w-xs">
                    <input
                      className="w-full px-8 py-4 rounded-lg font-medium bg-gray-100 border border-gray-200 placeholder-gray-500 text-sm focus:outline-none focus:border-gray-400 focus:bg-white"
                      type="email"
                      value={forgotEmail}
                      onChange={handelForgotEmailBtn}
                      placeholder="Email"
                      required
                    />
                    <button
                      disabled={loading}
                      className="mt-6 tracking-wide font-semibold bg-indigo-500 text-gray-100 w-full py-4 rounded-lg hover:bg-indigo-700 transition-all duration-300 ease-in-out flex items-center justify-center focus:outline-none disabled:opacity-60"
                    >
                      <span className="ml-3">
                        {loading ? "Checking..." : "Send Reset Link"}
                      </span>
                    </button>

                    <p className="mt-6 text-sm text-gray-600 text-center">
                      <Link to="/" className="text-indigo-500 hover:underline">
                        Back to Login
                      </Link>
                    </p>
                  </div>
                </form>
              </div>
            )}

            {!isForgotEmail && (
              <div className="w-full flex-1 mt-8">
                <form onSubmit={resetPassword}>
                  <div className="mx-auto max-w-xs">
                    <input
                      className="w-full px-8 py-4 rounded-lg font-medium bg-gray-100 border border-gray-200 placeholder-gray-500 text-sm focus:outline-none focus:border-gray-400 focus:bg-white"
                      type="password"
                      value={newPassword}
                      onChange={handelPasswordBtn}
                      placeholder="New Password"
                      required
                      minLength={6}
                    />
                    <button
                      disabled={loading}
                      className="mt-6 tracking-wide font-semibold bg-indigo-500 text-gray-100 w-full py-4 rounded-lg hover:bg-indigo-700 transition-all duration-300 ease-in-out flex items-center justify-center focus:outline-none disabled:opacity-60"
                    >
                      <span className="ml-3">
                        {loading ? "Resetting..." : "Reset Password"}
                      </span>
                    </button>

                    <p className="mt-6 text-sm text-gray-600 text-center">
                      <Link to="/" className="text-indigo-500 hover:underline">
                        Back to Login
                      </Link>
                    </p>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>

        <div className="flex-1 bg-indigo-100 text-center hidden lg:flex">
          <div
            className="m-12 xl:m-16 w-full bg-contain bg-center bg-no-repeat"
            style={{
              backgroundImage:
                "url('https://storage.googleapis.com/devitary-image-host.appspot.com/15848031292911696601-undraw_designer_life_w96d.svg')",
            }}
          ></div>
        </div>
      </div>
    </div>
  );
}