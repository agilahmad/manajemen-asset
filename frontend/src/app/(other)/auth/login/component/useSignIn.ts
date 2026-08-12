"use client";

import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { userApi } from "@/lib/api";
import { useAlert } from "@/components/contexts/AlertContext";

type LoginFormData = {
  email: string;
  password: string;
};

export default function useSignIn() {
  const router = useRouter();
  const { showAlert } = useAlert();
  const [loading, setLoading] = useState(false);
  const { control, handleSubmit } = useForm<LoginFormData>({
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const login = handleSubmit(async (data) => {
    try {
      setLoading(true);

      const response = await userApi.login({
        username: data.email,
        password: data.password,
      });

      const { token, access_token, user } = response.data;
      const realToken = token || access_token;

      if (typeof window !== "undefined") {
        localStorage.setItem('token', realToken)
        localStorage.setItem("user", JSON.stringify(user));

        try {
          const permissionsRes = await userApi.getPermissions(user.id);
          const permissions =
            permissionsRes.data.data || permissionsRes.data || [];

          localStorage.setItem("permissions", JSON.stringify(permissions));
          localStorage.setItem("roles", JSON.stringify(user.roles || []));
        } catch (error) {
          console.error("Error loading permissions:", error);
          localStorage.setItem("permissions", JSON.stringify([]));
          localStorage.setItem("roles", JSON.stringify([]));
        }
      }

      showAlert("success", "Login berhasil!");
      router.push("/dashboard");
    } catch (error: any) {
      console.error("Login error:", error);
      showAlert(
        "error",
        error.response?.data?.message ||
          "Login gagal. Periksa email dan password Anda.",
      );
    } finally {
      setLoading(false);
    }
  });

  return { loading, login, control };
}
