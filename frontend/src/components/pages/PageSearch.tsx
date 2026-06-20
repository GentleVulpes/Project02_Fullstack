import React from "react";
import type { InputProps } from "../ui/Input";
import type { ButtonProps } from "../ui/Button";
import BaseForm from "../ui/BaseForm";
import { GlobalContext } from "../../contexts/GlobalContext";
import Toast from "../Toast";
import { type toastType } from "../Toast";
import Results, { type Country } from "../Results";
import { useNavigate } from "react-router-dom";
import LogoutButton from "../ui/LogoutButton";

const PageSearch = () => {
  const globalContext = React.useContext(GlobalContext);
  const navigate = useNavigate();

  React.useEffect(() => {
    if (globalContext?.isAuthenticated === false) {
      navigate("/", { replace: true });
    }
  }, [globalContext?.isAuthenticated, navigate]);

  const [type, setType] = React.useState<toastType>(null);
  const [toastId, setToastId] = React.useState<number | null>(null);
  const [searchResults, setSearchResults] = React.useState<Country[]>([]);
  const [isSearchSuccessful, setIsSearchSuccessful] = React.useState(false);

  const inputs: InputProps[] = [
    {
      id: "name",
      name: "name",
      label: "Name",
      type: "text",
      labelVariant: "default",
      inputVariant: "default",
    },
  ];

  const buttons: ButtonProps[] = [
    {
      name: "Search",
      type: "submit",
      variant: "default",
    },
  ];

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const inputNameElement = form.elements.namedItem(
      "name",
    ) as HTMLInputElement;
    const currentName = inputNameElement?.value;

    if (!currentName) {
      setToastId(Date.now());
      setType("EMPTY_FIELDS");
      setIsSearchSuccessful(false);
      return;
    }

    try {
      const response = await fetch(
        `${globalContext?.dirname}/countries/${currentName.toLowerCase()}`,
        {
          method: "GET",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
        },
      );

      if (response.ok) {
        const data = await response.json();
        const contriesArray = Array.isArray(data) ? data : [data];
        setToastId(Date.now());
        setSearchResults(contriesArray);
        setIsSearchSuccessful(true);
        form.reset();
        return;
      }

      setIsSearchSuccessful(false);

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
      setIsSearchSuccessful(false);
    }
  }
  return (
    <main>
      <LogoutButton/>
      <BaseForm inputs={inputs} buttons={buttons} onSubmit={handleSubmit} />
      {type && <Toast key={toastId} type={type} duration={3000} />}
      {isSearchSuccessful && <Results results={searchResults} />}
    </main>
  );
};

export default PageSearch;
