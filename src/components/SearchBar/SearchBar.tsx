import styles from "./SearchBar.module.css";
import toast from "react-hot-toast";

interface SearchBarProps {
    onSubmit: (query: string) => void;
}

// Функція, яка буде використовуватися в action
async function handleFormAction(formData: FormData, onSubmit: (query: string) => void) {
    const query = (formData.get("query") as string)?.trim() || "";

    if (!query) {
        toast.error("Please enter your search query.");
        return;
    }

    onSubmit(query);
}

export default function SearchBar({ onSubmit }: SearchBarProps) {
    return (
        <header className={styles.header}>
            <div className={styles.container}>
                <form
                    className={styles.form}
                    // Використовуємо атрибут action для React Form Actions API
                    action={async (formData: FormData) => handleFormAction(formData, onSubmit)}
                >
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