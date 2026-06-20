import React from "react";
import BaseForm from "../ui/BaseForm";
import type { ButtonProps } from "../ui/Button";
import type { InputProps } from "../ui/Input";
import { GlobalContext } from "../../contexts/GlobalContext";
import Toast from "../Toast";
import { type toastType } from "../Toast";
import { useNavigate } from "react-router-dom";
import LogoutButton from "../ui/LogoutButton";

const PageDelete = () => {
  const globalContext = React.useContext(GlobalContext);
  const navigate = useNavigate();
  const [type, setType] = React.useState<toastType>(null);
  const [toastId, setToastId] = React.useState<number | null>(null);

  React.useEffect(() => {
    if (globalContext?.isAuthenticated === false) {
      navigate("/", { replace: true });
    }
  }, [globalContext?.isAuthenticated, navigate]);

  const inputs: InputProps[] = [
    {
      name: "name",
      id: "name",
      label: "Name",
      type: "text",
      labelVariant: "default",
      inputVariant: "default",
    },
  ];

  const buttons: ButtonProps[] = [
    {
      name: "Delete",
      type: "submit",
      variant: "default",
    },
  ];

  async function handleDelete(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const inputNameElement = form.elements.namedItem(
      "name",
    ) as HTMLInputElement;
    const currentInputValue = inputNameElement?.value;

    if (!currentInputValue) {
      setToastId(Date.now());
      setType("EMPTY_FIELDS");
      return;
    }

    try {
      const response = await fetch(
        `${globalContext?.dirname}/countries/${currentInputValue}`,
        {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
        },
      );

      if (response.ok) {
        setToastId(Date.now());
        setType("DELETE_SUCCESS");
        form.reset();
        return;
      }
      if (response.status === 401) {
        setToastId(Date.now());
        setType("UNNAUTHORIZED_ACESS");
        form.reset();
        return;
      }

      if (response.status === 404) {
        setToastId(Date.now());
        setType("NOT_FOUND");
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
        <LogoutButton />
      <BaseForm inputs={inputs} buttons={buttons} onSubmit={handleDelete} />
      {type && <Toast key={toastId} type={type} duration={3000} />}
    </main>
  );
};

export default PageDelete;
