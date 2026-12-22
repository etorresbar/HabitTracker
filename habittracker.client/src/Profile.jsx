import { useNavigate } from 'react-router-dom'

export default function Profile() {
  const navigate = useNavigate()
  return (
    <div className="p-8">
      <button onClick={() => navigate("/dashboard")} className="text-indigo-500 mb-4">← Back</button>
      <h1 className="text-2xl font-medium">My profile</h1>
    </div>
  )
}