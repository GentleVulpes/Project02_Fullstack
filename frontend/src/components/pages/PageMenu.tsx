import React from "react";
import LinkButton from "../ui/LinkButton";
import { GlobalContext } from "../../contexts/GlobalContext";
import { useNavigate } from "react-router-dom";
import LogoutButton from "../ui/LogoutButton";

const PageMenu = () => {
  const globalContext = React.useContext(GlobalContext);
  const navigate = useNavigate();

  React.useEffect(() => {
    if (globalContext?.isAuthenticated === false) {
      navigate("/", { replace: true });
    }
  }, [globalContext?.isAuthenticated, navigate]);

  return (
    <div>
      <LinkButton name="Create" url="/create" />
      <LinkButton name="Search" url="/search" />
      <LinkButton name="Update" url="/update" />
      <LinkButton name="Delete" url="/delete" />
      <LogoutButton />
    </div>
  );
};

export default PageMenu;
