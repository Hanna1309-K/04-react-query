// src/components/MovieModal/MovieModal.tsx
import { useEffect } from "react";
import { createPortal } from "react-dom";
import type { Movie } from "../../types/movie";
import styles from "./MovieModal.module.css";

interface MovieModalProps {
    movie: Movie;
    onClose: () => void;
}

export default function MovieModal({ movie, onClose }: MovieModalProps) {
    useEffect(() => {
        const handleEsc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
        document.addEventListener("keydown", handleEsc);
        document.body.style.overflow = "hidden"; // блокуємо прокрутку
        return () => {
            document.removeEventListener("keydown", handleEsc);
            document.body.style.overflow = ""; // повертаємо прокрутку
        };
    }, [onClose]);

    return createPortal(
        <div className={styles.overlay} onClick={onClose}>
            <div
                className={styles.modal}
                onClick={(e) => e.stopPropagation()}
            >
                <h2>{movie.title}</h2>
                <img
                    src={`https://image.tmdb.org/t/p/w500${movie.backdrop_path}`}
                    alt={movie.title}
                />
                <p>{movie.overview}</p>
                <p><strong>Release:</strong> {movie.release_date}</p>
                <p><strong>Rating:</strong> {movie.vote_average}</p>
                <button onClick={onClose}>Close</button>
            </div>
        </div>,
        document.body
    );
}