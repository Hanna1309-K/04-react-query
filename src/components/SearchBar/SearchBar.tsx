import styles from "./SearchBar.module.css";
import toast from "react-hot-toast";

interface SearchBarProps {
    onSubmit: (query: string) => void;
}

export default function SearchBar({ onSubmit }: SearchBarProps) {
    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const form = event.currentTarget;
        const queryInput = form.elements.namedItem("query") as HTMLInputElement;
        const query = queryInput.value.trim();

        if (!query) {
            toast.error("Please enter your search query.");
            return;
        }

        onSubmit(query);
        form.reset();
    };

    return (
        <header className={styles.header}>
            <div className={styles.container}>
                <form className={styles.form} onSubmit={handleSubmit}>
                    <input
                        className={styles.input}
                        name="query"
                        type="text"
                        placeholder="Search movies..."
                    />
                    <button className={styles.button} type="submit">
                        Search
                    </button>
                </form>
            </div>
        </header>
    );
}