import { Link } from "react-router-dom";
import { CATEGORIES } from "../constants";

export default function Home() {
  return (
    <div>
      <section className="hero">
        <h1>Women Support and Awareness Portal</h1>
        <p>
          Find trusted information about women's rights, government schemes,
          helplines and support organizations, all in one place. No login needed.
        </p>
        <Link to="/resources" className="btn">Browse all resources</Link>
      </section>

      <div className="grid">
        {CATEGORIES.map((c) => (
          <Link key={c.value} to={`/resources?category=${c.value}`} className="card category-card">
            <h3>{c.label}</h3>
            <span>View resources →</span>
          </Link>
        ))}
      </div>
    </div>
  );
}