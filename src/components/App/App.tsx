import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import styles from "./App.module.css";

import SearchBar from "../SearchBar/SearchBar";
import MovieGrid from "../MovieGrid/MovieGrid";
import Loader from "../Loader/Loader";
import ErrorMessage from "../ErrorMessage/ErrorMessage";
import MovieModal from "../MovieModal/MovieModal";

import { fetchMovies } from "../../services/movieService";
import type { MoviesResponse } from "../../services/movieService";
import type { Movie } from "../../types/movie";

// ✅ ФІКС для react-paginate (Vite)
import type { ComponentType } from "react";
import ReactPaginateModule from "react-paginate";
import type { ReactPaginateProps } from "react-paginate";

type ModuleWithDefault<T> = { default: T };

const ReactPaginate = (
    ReactPaginateModule as unknown as ModuleWithDefault<ComponentType<ReactPaginateProps>>
).default;

export default function App() {
    const [query, setQuery] = useState("");
    const [page, setPage] = useState(1);
    const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);

    const { data, isLoading, isError } = useQuery<MoviesResponse>({
        queryKey: ["movies", query, page],
        queryFn: () => fetchMovies(query, page),
        enabled: query !== "",
    });

    const handleSearch = (newQuery: string) => {
        setQuery(newQuery);
        setPage(1);
    };

    const movies: Movie[] = data?.results || [];
    const totalPages = data?.total_pages || 0;

    return (
        <div className={styles.app}>
            <SearchBar onSubmit={handleSearch} />

            {isLoading && <Loader />}
            {isError && <ErrorMessage />}

            {/* ✅ ПАГІНАЦІЯ ЗВЕРХУ */}
            {totalPages > 1 && (
                <ReactPaginate
                    pageCount={totalPages}
                    pageRangeDisplayed={5}
                    marginPagesDisplayed={1}
                    onPageChange={({ selected }) => setPage(selected + 1)}
                    forcePage={page - 1}
                    containerClassName={styles.pagination}
                    activeClassName={styles.active}
                    nextLabel="→"
                    previousLabel="←"
                />
            )}

            {movies.length > 0 && (
                <MovieGrid
                    movies={movies}
                    onSelect={(movie: Movie) => setSelectedMovie(movie)}
                />
            )}

            {selectedMovie && (
                <MovieModal
                    movie={selectedMovie}
                    onClose={() => setSelectedMovie(null)}
                />
            )}
        </div>
    );
}