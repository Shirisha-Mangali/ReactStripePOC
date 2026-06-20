import { Link } from "react-router-dom";

const Navbar = () => {
  return (
    <nav className="flex justify-between items-center p-4 border-b">
      <h1 className="text-xl font-bold">
        ExamPrep Pro
      </h1>

      <div className="flex gap-6">
        <Link to="/">Home</Link>
        <Link to="/subjects">Subjects</Link>
        <Link to="/checkout">Checkout</Link>
      </div>
    </nav>
  );
};

export default Navbar;