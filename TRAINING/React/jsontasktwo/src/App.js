import { useEffect, useMemo, useState } from "react";
import data from "./util/data.js";
import "./App.css";

export default function App() {

  const [state, setState] = useState({
    products: [],
    search: "",
    category: "All",
    availability: "all",
  });

  useEffect(() => {
    setState((prev) => ({
      ...prev,
      products: data,
    }));
  }, []);

  const categories = useMemo(() => {
    return [
      "All",
      ...new Set(data.map((item) => item.category)),
    ];
  }, []);

  const Availability = useMemo(() => {
    return [
      "all",
      ...new Set(data.map((item) => item.inStock ? 'true' : 'false')),
    ];
  }, []);

  const handleChange = (key, value) => {
    setState((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const filteredProducts = useMemo(() => {
    return state.products.filter((product) => {
      const searchMatch = product.name.toLowerCase().includes(state.search.toLowerCase());
      
      const categoryMatch = state.category === "All" ? true : product.category === state.category;

      console.log(categoryMatch)
      const availabilityMatch = state.availability === "all" ? true : String(product.inStock) === state.availability;

      return searchMatch && categoryMatch && availabilityMatch;
    });
  }, [state]);

  return (
    <div className="app">
      <h1>Product Catalog</h1>

      <div >

        <input
          type="text"
          placeholder="Search Product"
          value={state.search}
          onChange={(e) =>
            handleChange("search", e.target.value)
          }
        />

        <select
          value={state.category}
          onChange={(e) =>
            handleChange("category", e.target.value)
          }
        >
          {
            categories.map((value,index) => (
              <option value={value} key={index}>{value}</option>
            ))
          }
        </select>

        {Availability.map((value,index) => (
          <label key={index} style={{marginLeft:'5px'}}>
            <input
              type="radio"
              name="availability"
              value={value}
              checked={state.availability === value}
              onChange={(e) =>
                handleChange("availability", e.target.value)
              }
              style={{marginRight:'5px'}}
            />

            {value === "all"
              ? "All"
              : value === "true"
                ? "In Stock"
                : "Out of Stock"}
          </label>
        ))}
      </div>

      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Category</th>
            <th>Price</th>
            <th>Status</th>
          </tr>
        </thead>

        <tbody>
          {filteredProducts.length ? (
            filteredProducts.map((product, index) => (
              <tr key={index}>
                <td>{product.id}</td>

                <td>{product.name}</td>

                <td>

                  {product.category}

                </td>

                <td>{product.price}</td>

                <td>
                  {product.inStock ? "In Stock" : "Out of Stock"}
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="5">
                No products found
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
