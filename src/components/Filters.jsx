import React from "react";

export default function Filters({ categories, selectedCategory, setSelectedCategory, genres, selectedGenre, setSelectedGenre, selectedYear, setSelectedYear }) {
  return (
    <div className="flex flex-wrap gap-4 items-center justify-center my-4">
      {/* Category Selector */}
      <select
        value={selectedCategory}
        onChange={(e) => setSelectedCategory(e.target.value)}
        className="p-2 border border-gray-600 rounded bg-gray-800 text-white"
      >
        {categories.map((cat) => (
          <option key={cat.value} value={cat.value}>
            {cat.label}
          </option>
        ))}
      </select>

      {/* Genre Selector */}
      <select
        value={selectedGenre}
        onChange={(e) => setSelectedGenre(e.target.value)}
        className="p-2 border border-gray-600 rounded bg-gray-800 text-white"
      >
        <option value="">All Genres</option>
        {genres.map((genre) => (
          <option key={genre.id} value={genre.id}>
            {genre.name}
          </option>
        ))}
      </select>

      {/* Year Selector */}
      <input
        type="number"
        placeholder="Year"
        value={selectedYear}
        onChange={(e) => setSelectedYear(e.target.value)}
        className="p-2 border border-gray-600 rounded bg-gray-800 text-white"
        min="1900"
        max={new Date().getFullYear()}
      />
    </div>
  );
}
