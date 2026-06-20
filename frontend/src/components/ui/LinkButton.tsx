import { cva, type VariantProps } from "class-variance-authority";
import { Link } from "react-router-dom";

interface LinkButtonProps extends VariantProps<typeof linkButtonVariants> {
  name: string;
  url: string;
}

const linkButtonVariants = cva("px-3 py-2 uppercase hover:cursor-pointer", {
  variants: {
    variant: {
      menuLink:
        "border-gray-300 border-2 text-gray-300 font-medium hover:text-gray-900 hover:bg-gray-300 ",
    },
  },
  defaultVariants: {
    variant: "menuLink",
  },
});

const LinkButton = ({ name, url, variant }: LinkButtonProps) => {
  return (
    <Link className={linkButtonVariants({ variant })} to={url}>
      {name}
    </Link>
  );
};

export default LinkButton;
