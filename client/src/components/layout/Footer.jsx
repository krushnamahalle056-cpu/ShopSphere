import { Link } from "react-router-dom";

const Footer = () => (
  <footer className="border-t border-slate-200 bg-white">
    <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-8 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
      <p>
        <Link to="/" className="font-semibold text-brand-700">
          ShopSphere
        </Link>{" "}
        &copy; {new Date().getFullYear()}. A portfolio project.
      </p>
      <p>Built with React, Node.js, Express and MongoDB.</p>
    </div>
  </footer>
);

export default Footer;
