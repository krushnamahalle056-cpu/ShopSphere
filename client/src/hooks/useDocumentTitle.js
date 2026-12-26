import { useEffect } from "react";

const useDocumentTitle = (title) => {
  useEffect(() => {
    document.title = title ? `${title} | ShopSphere` : "ShopSphere";
  }, [title]);
};

export default useDocumentTitle;
