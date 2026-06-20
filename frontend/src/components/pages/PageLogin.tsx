import React from "react";
import BaseForm from "../ui/BaseForm";
import type { ButtonProps } from "../ui/Button";
import type { InputProps } from "../ui/Input";
import Toast from "../Toast";
import { type toastType } from "../Toast";
import { GlobalContext } from "../../contexts/GlobalContext";
import { useNavigate } from "react-router-dom";

const PageLogin = () => {
  const globalContext = React.useContext(GlobalContext);
  const navigate = useNavigate();
  const [type, setType] = React.useState<toastType>(null);
  const [toastId, setToastId] = React.useState<number | null>(null);
  const inputs: InputProps[] = [
    {
      name: "email",
      id: "email",
      label: "Email",
      type: "email",
      labelVariant: "default",
      inputVariant: "default",
    },
    {
      name: "password",
      id: "password",
      label: "Password",
      type: "password",
      labelVariant: "default",
      inputVariant: "default",
    },
  ];
  const buttons: ButtonProps[] = [
    {
      name: "Login",
      type: "submit",
      variant: "default",
    },
  ];

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setType(null);

    const form = e.currentTarget;
    const emailElement = form.elements.namedItem("email") as HTMLInputElement;
    const passwordElement = form.elements.namedItem(
      "password",
    ) as HTMLInputElement;
    const currentEmail = emailElement?.value;
    const currentPassword = passwordElement?.value;

    if (!currentEmail || !currentPassword) {
      setToastId(Date.now());
      setType("EMPTY_FIELDS");
      return;
    }

    try {
      const response = await fetch(`${globalContext?.dirname}/user/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: currentEmail,
          password: currentPassword,
        }),
        credentials: "include",
      });

      if (response.ok) {
        setToastId(Date.now());
        setType("LOGIN_SUCCESS");
        setTimeout(() => {
          navigate("/menu");
        }, 3000);
        return;
      }
      if (response.status === 400 || response.status === 401) {
        setToastId(Date.now());
        setType("LOGIN_ERROR");
        form.reset();
        return;
      }
      if (response.status === 429) {
        setToastId(Date.now());
        setType("TOO_MANY_ATTEMPTS");
        form.reset();
        return;
      }
      if (response.status === 500) {
        setToastId(Date.now());
        setType("SERVER_ERROR");
        form.reset();
        return;
      }
    } catch {
      setToastId(Date.now());
      setType("NETWORK_ERROR");
    }
  }

  return (
    <main>
      <BaseForm inputs={inputs} buttons={buttons} onSubmit={handleLogin} />
      {type && <Toast key={toastId} type={type} duration={3000} />}
    </main>
  );
};

export default PageLogin;
