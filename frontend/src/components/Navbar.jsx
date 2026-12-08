import {NavLink} from 'react-router-dom'
import { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import './Navbar.css'

export default function Navbar() {
    const { user, loading, logout } = useAuth()
    const [error, setError] = useState('')

    const handleLogout = async () => {
        try {
            await logout()
        } catch {
            setError('Nem sikerült kijelentkezni.')
        }
    }

    return (
        <>
            <nav aria-label="Főmenü">
                <NavLink to="/">Főoldal</NavLink>
                {!loading && (user ? (
                    <>
                        <NavLink to="/profil">Profil</NavLink>
                        <button type="button" className="nav-button" onClick={handleLogout}>
                            Kijelentkezés
                        </button>
                    </>
                ) : (
                    <>
                        <NavLink to="/reg">Regisztráció</NavLink>
                        <NavLink to="/login">Bejelentkezés</NavLink>
                    </>
                ))}
            </nav>
            {error && <p className="form-error" role="alert">{error}</p>}
        </>
    )
}
