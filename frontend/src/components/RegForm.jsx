import api from '../api/axiosInstance'
import { useState } from 'react';
import { useNavigate } from 'react-router-dom'

export default function RegForm() {
    const navigate = useNavigate()
    const [formdata, setFormData] = useState({
        email: '',
        password: '',
        confirmPassword: '',
        name: '',
    });
    const [error, setError] = useState(null);
    const [message, setMessage] = useState(null);

    const handleChange = (e) => {
        setFormData({ ...formdata, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (formdata.password !== formdata.confirmPassword) {
            setError('A jelszavak nem egyeznek meg');
            setMessage(null);
            return;
        }
        try {
            await api.post('/api/auth/reg', {
                name: formdata.name,
                email: formdata.email,
                password: formdata.password
            })
            setError(null);
            setMessage('Sikeres regisztráció. Átirányítás a bejelentkezéshez...')
            navigate('/login', { replace: true })
        } catch (error) {
            setError(error.response?.data?.message || 'Sikertelen regisztráció.')
            setMessage(null);
        }
    };

    return (
        <div className="reg-form auth-card">
            <h2>Regisztráció</h2>
            <form onSubmit={handleSubmit}>
                <div className="form-group">
                    <label htmlFor="email">Email:</label>
                    <input type="email" autoComplete="email" maxLength={255} onChange={handleChange} id="email" name="email" required />
                </div>
                <div className="form-group">
                    <label htmlFor="password">Jelszó:</label>
                    <input type="password" id="password" name="password" autoComplete="new-password" minLength={8} required onChange={handleChange} />
                </div>
                <div className="form-group">
                    <label htmlFor="confirmPassword">Jelszó megerősítése:</label>
                    <input type="password" id="confirmPassword" name="confirmPassword" autoComplete="new-password" minLength={8} required onChange={handleChange} />
                </div>
                <div className="form-group">
                    <label htmlFor="name">Név (nem kötelező):</label>
                    <input type="text" id="name" name="name" maxLength={100} onChange={handleChange} />
                </div>
                <button type="submit">Regisztráció</button>
                {error && <p className="form-error" role="alert">{error}</p>}
                {message && <p className="form-success">{message}</p>}
            </form>
        </div>
    );
}