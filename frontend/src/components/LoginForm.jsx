import { useState } from 'react';
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export default function LoginForm() {
    const { login } = useAuth()
    const navigate = useNavigate()
    const [formdata, setFormData] = useState({
        email: '',
        password: ''
    });
    const [error, setError] = useState(null);

    const handleChange = (e) => {
        setFormData({ ...formdata, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await login(formdata)
            setError(null);
            navigate('/profil', { replace: true })
        } catch (error) {
            setError(error.response?.data?.message || 'Sikertelen bejelentkezés.')
        }
    };

    return (
        <div className="login-form auth-card">
            <h2>Bejelentkezés</h2>
            <form onSubmit={handleSubmit}>
                <div className="form-group">
                    <label htmlFor="email">Email:</label>
                        <input type="email" autoComplete="email" onChange={handleChange} id="email" name="email" required />
                </div>
                <div className="form-group">
                    <label htmlFor="password">Jelszó:</label>
                    <input type="password" autoComplete="current-password" id="password" name="password" required onChange={handleChange} />
                </div>
                <button type="submit">Bejelentkezés</button>
                {error && <p className="form-error" role="alert">{error}</p>}
            </form>
            
        </div>
    );
}