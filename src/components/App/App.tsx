import { useState, useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import toast, { Toaster } from "react-hot-toast";
import styles from "./App.module.css";

import SearchBar from "../SearchBar/SearchBar";
import MovieGrid from "../MovieGrid/MovieGrid";
import Loader from "../Loader/Loader";
import ErrorMessage from "../ErrorMessage/ErrorMessage";
import MovieModal from "../MovieModal/MovieModal";

// ✅ ФІКС для react-paginate (Vite)
import type { ComponentType } from "react";
import ReactPaginateModule from "react-paginate";
import type { ReactPaginateProps } from "react-paginate";

type ModuleWithDefault<T> = { default: T };
const ReactPaginate = (
    ReactPaginateModule as unknown as ModuleWithDefault<ComponentType<ReactPaginateProps>>
).default;

import { fetchMovies } from "../../services/movieService";
import type { MoviesResponse } from "../../services/movieService";
import type { Movie } from "../../types/movie";

export default function App() {
    const [query, setQuery] = useState("");
    const [page, setPage] = useState(1);
    const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);

    const queryClient = useQueryClient();

    const {
        data,
        isLoading,
        isError,
        isFetching,
        isSuccess,
    } = useQuery<MoviesResponse, Error>({
        queryKey: ["movies", query, page],
        queryFn: () => fetchMovies(query, page),
        enabled: query !== "",
        keepPreviousData: true, // ✅ безшовна пагінація
        staleTime: 1000 * 60, // дані живуть 1 хвилину
    });

    const movies: Movie[] = data?.results || [];
    const totalPages = data?.total_pages || 0;

    // ✅ toast, якщо пошук успішний, але фільмів немає
    useEffect(() => {
        if (isSuccess && query && movies.length === 0) {
            toast.error("No movies found for your search query.");
        }
    }, [isSuccess, movies.length, query]);

    const handleSearch = (newQuery: string) => {
        setQuery(newQuery);
        setPage(1);
    };

    return (
        <div className={styles.app}>
            <Toaster position="top-right" reverseOrder={false} />
            <SearchBar onSubmit={handleSearch} />

            {isLoading && <Loader />}
            {isError && <ErrorMessage />}

            {/* ✅ ПАГІНАЦІЯ ЗВЕРХУ */}
            {totalPages > 1 && (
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

            {/* ✅ Опціонально: індикатор fetch (background loading) */}
            {isFetching && !isLoading && <div className={styles.fetching}>Loading...</div>}
        </div>
    );
}