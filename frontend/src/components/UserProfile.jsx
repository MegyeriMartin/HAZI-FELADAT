import { useAuth } from '../contexts/AuthContext'

export default function UserProfile() {
    const { user } = useAuth()

    if (!user) {
        return null
    }

    return (
        <main className="profile-card">
            <h1>Profil</h1>
            <p><strong>ID:</strong> {user.id}</p>
            <p><strong>Email:</strong> {user.email}</p>
            <p><strong>Név:</strong> {user.name}</p>
            <p><strong>Szerepkör:</strong> {user.role}</p>
        </main>
    );
}
