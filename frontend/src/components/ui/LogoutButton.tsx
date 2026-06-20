import React from "react";
import Button from "./Button";
import { GlobalContext } from "../../contexts/GlobalContext";
import { useNavigate } from "react-router-dom";

const LogoutButton = () => {
  const globalContext = React.useContext(GlobalContext);
  const navigate = useNavigate();

  async function handleLogout() {
    try {
      const response = await fetch(`${globalContext?.dirname}/user/logout`, {
        method: "POST",
        credentials: "include",
      });

      if (response.ok) {
        if (globalContext?.setIsAuthenticated) {
          globalContext.setIsAuthenticated(false);
        }

        navigate("/", { replace: true });
      } else {
        console.error("Erro ao fazer logout. Status:", response.status);
      }
    } catch (error) {
      console.error("Erro de rede ao tentar fazer logout:", error);
    }
  }

  return (
    <Button
      name="logout"
      type="button"
      variant={"logout"}
      onClick={handleLogout}
    />
  );
};

export default LogoutButton;
