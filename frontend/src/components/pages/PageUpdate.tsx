import React from "react";
import type { InputProps } from "../ui/Input";
import type { ButtonProps } from "../ui/Button";
import BaseForm from "../ui/BaseForm";
import Toast from "../Toast";
import type { toastType } from "../Toast";
import { GlobalContext } from "../../contexts/GlobalContext";
import { useNavigate } from "react-router-dom";
import LogoutButton from "../ui/LogoutButton";

const PageUpdate = () => {
  const globalContext = React.useContext(GlobalContext);
  const navigate = useNavigate();

  React.useEffect(() => {
    if (globalContext?.isAuthenticated === false) {
      navigate("/", { replace: true });
    }
  }, [globalContext?.isAuthenticated, navigate]);

  const [toastId, setToastId] = React.useState<number | null>(null);
  const [type, setType] = React.useState<toastType>(null);
  const inputs: InputProps[] = [
    {
      name: "name",
      id: "name",
      label: "Name",
      type: "text",
      labelVariant: "default",
      inputVariant: "default",
    },
    {
      name: "capital",
      id: "capital",
      label: "Capital",
      type: "text",
      labelVariant: "default",
      inputVariant: "default",
    },
    {
      name: "region",
      id: "region",
      label: "Region",
      type: "text",
      labelVariant: "default",
      inputVariant: "default",
    },
    {
      name: "subregion",
      id: "subregion",
      label: "Subregion",
      type: "text",
      labelVariant: "default",
      inputVariant: "default",
    },
    {
      name: "population",
      id: "population",
      label: "Population",
      type: "number",
      labelVariant: "default",
      inputVariant: "default",
    },
    {
      name: "flag",
      id: "flag",
      label: "Flag",
      type: "flag",
      labelVariant: "default",
      inputVariant: "default",
    },
    {
      name: "language",
      id: "language",
      label: "Language",
      type: "text",
      labelVariant: "default",
      inputVariant: "default",
    },
    {
      name: "currencies",
      id: "currencies",
      label: "Currencies",
      type: "text",
      labelVariant: "default",
      inputVariant: "default",
    },
  ];

  const buttons: ButtonProps[] = [
    {
      name: "Update",
      type: "submit",
      variant: "default",
    },
  ];

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;

    const nameElement = form.elements.namedItem("name") as HTMLInputElement;
    const capitalElement = form.elements.namedItem(
      "capital",
    ) as HTMLInputElement;
    const regionElement = form.elements.namedItem("region") as HTMLInputElement;
    const subregionElement = form.elements.namedItem(
      "subregion",
    ) as HTMLInputElement;
    const populationElement = form.elements.namedItem(
      "population",
    ) as HTMLInputElement;
    const flagElement = form.elements.namedItem("flag") as HTMLInputElement;
    const currenciesElement = form.elements.namedItem(
      "currencies",
    ) as HTMLInputElement;
    const languageElement = form.elements.namedItem(
      "language",
    ) as HTMLInputElement;

    const currentName = nameElement?.value;
    const currentCapital = capitalElement?.value;
    const currentRegion = regionElement?.value;
    const currentSubregion = subregionElement?.value;
    const currentPopulation = populationElement?.value;
    const currentFlag = flagElement?.value;
    const currentCurrencies = currenciesElement?.value;
    const currentLanguage = languageElement?.value;

    const isEmpty =
      !currentName ||
      !currentCapital ||
      !currentRegion ||
      !currentSubregion ||
      !currentPopulation ||
      !currentFlag ||
      !currentCurrencies ||
      !currentLanguage;

    if (isEmpty) {
      setToastId(Date.now());
      setType("EMPTY_FIELDS");
      return;
    }

    try {
      const response = await fetch(
        `${globalContext?.dirname}/countries/${currentName}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: currentName,
            capital: currentCapital,
            region: currentRegion,
            subregion: currentSubregion,
            population: Number(currentPopulation),
            flag: currentFlag,
            currencies: currentCurrencies,
            language: currentLanguage,
          }),
          credentials: "include",
        },
      );

      if (response.ok) {
        setToastId(Date.now());
        setType("UPDATE_SUCCESS");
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
        <LogoutButton/>
      <BaseForm inputs={inputs} buttons={buttons} onSubmit={handleSubmit} />
      {type && <Toast key={toastId} type={type} duration={3000} />}
    </main>
  );
};

export default PageUpdate;
