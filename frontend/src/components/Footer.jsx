import './Footer.css'

const currentYear = new Date().getFullYear()

export default function Footer() {
    return (
        <footer>
            <p>&copy; {currentYear} HOMEPROJECT</p>
        </footer>
    )
}
