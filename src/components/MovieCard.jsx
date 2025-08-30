import React from "react";

const IMAGE_BASE_URL = "https://image.tmdb.org/t/p/w300";

export default function MovieCard({ movie }) {
  const releaseYear = movie.release_date ? movie.release_date.split("-")[0] : "N/A";

  return (
    <div className="bg-white rounded shadow hover:shadow-lg transition-shadow duration-300 overflow-hidden cursor-pointer">
      <img
        src={movie.poster_path ? IMAGE_BASE_URL + movie.poster_path : "https://via.placeholder.com/300x450?text=No+Image"}
        alt={movie.title}
        className="w-full h-[450px] object-cover"
      />
      <div className="p-3">
        <h3 className="text-lg font-semibold">{movie.title}</h3>
        <p className="text-gray-600">{releaseYear}</p>
      </div>
    </div>
  );
}
