import { useState, useEffect } from "react";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import toast, { Toaster } from "react-hot-toast";
import styles from "./App.module.css";

import SearchBar from "../SearchBar/SearchBar";
import MovieGrid from "../MovieGrid/MovieGrid";
import Loader from "../Loader/Loader";
import ErrorMessage from "../ErrorMessage/ErrorMessage";
import MovieModal from "../MovieModal/MovieModal";

import { fetchMovies } from "../../services/movieService";
import type { MoviesResponse } from "../../services/movieService";
import type { Movie } from "../../types/movie";

// ✅ React Paginate fix (Vite)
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

    const {
        data,
        isLoading,
        isError,
        isFetching,
        isSuccess,
    } = useQuery<MoviesResponse>({
        queryKey: ["movies", query, page],
        queryFn: () => fetchMovies(query, page),
        enabled: query !== "",

        // ✅ ОЦЕ ТЕ, ЩО ХОЧЕ МЕНТОР
        placeholderData: keepPreviousData,
    });

    const movies: Movie[] = data?.results ?? [];
    const totalPages: number = data?.total_pages ?? 0;

    // ✅ toast якщо нічого не знайдено
    useEffect(() => {
        if (isSuccess && query && movies.length === 0) {
            toast.error("No movies found for your search.");
        }
    }, [isSuccess, query, movies.length]);

    const handleSearch = (newQuery: string) => {
        setQuery(newQuery);
        setPage(1);
    };

    return (
        <div className={styles.app}>
            <Toaster position="top-right" />

            <SearchBar onSubmit={handleSearch} />

            {(isLoading || isFetching) && <Loader />}
            {isError && <ErrorMessage />}

            {/* ✅ ПАГІНАЦІЯ ЗВЕРХУ */}
            {movies.length > 0 && totalPages > 1 && (
                <div className={styles.paginationContainer}>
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
                </div>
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