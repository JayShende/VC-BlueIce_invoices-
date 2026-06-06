"use client";
import { GoogleLogin } from "@react-oauth/google";
import axios from "axios";
import { toast } from "sonner";

const LoginBtn = () => {
  return (
    <GoogleLogin
      onSuccess={async (credentialResponse) => {
        try {
          const response = await axios({
            method: "POST",
            url: "/api/v1/auth/google",
            data: JSON.stringify({ token: credentialResponse.credential }),
          });
          const data = response.data;
          if (data.success) {
            window.location.href="/dashboard"
            toast.success("Welcome To The Dashboard");
          } else {
            toast.error("Unauthorised, Access Denied!");
          }
        } catch {
          toast.error("Unauthorised, Access Denied!");
        }
      }}
      onError={() => {
        toast.error("Unauthorised, Access Denied!");
      }}
    />
  );
};

export default LoginBtn;
