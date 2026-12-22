import React from 'react'
import { useNavigate } from 'react-router-dom' 

const API_URL = 'http://localhost:5154/api/auth'

const UserIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24"
    fill="none" stroke="#6B7280" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="8" r="5" /><path d="M20 21a8 8 0 0 0-16 0" />
  </svg>
)

const App = () => {
    const navigate = useNavigate()
    const [state, setState] = React.useState("login")
    const [error, setError] = React.useState("")
    const [loading, setLoading] = React.useState(false)

    const [formData, setFormData] = React.useState({
        username: '',
        firstname: '',
        lastname: '',
        email: '',
        password: ''
    })

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError("")
        setLoading(true)

        try{
            
            const isLogin = state === "login"

            const body = isLogin
                ? { email: formData.email, password: formData.password }
                : formData

            // const endpoint = state === "login" ? "login" : "register"

            const res = await fetch (`${API_URL}/${isLogin ? "login" : "register"}`,{
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(body),
            })

            const data = await res.json().catch( () => ({}))

            if (!res.ok){
                const firstValidation = data.errors && Object.values(data.errors).flat()[0]
                setError(data.message ?? firstValidation ?? "Something went wrong")
                return
            }

            localStorage.setItem("token", data.token)
            navigate("/dashboard")
        }
        catch {
            setError("Could not reach the server")
        }
        finally {
            setLoading(false)
        }
    }

    const handleChange = (e) => {
        const { name, value } = e.target
        setFormData(prev => ({ ...prev, [name]: value }))
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
              <form onSubmit={handleSubmit} className="sm:w-87.5 w-full text-center border border-gray-300/60 rounded-2xl px-8 bg-white">
                <h1 className="text-gray-900 text-3xl mt-10 font-medium">{state === "login" ? "Login" : "Sign up"}</h1>
                <p className="text-gray-500 text-sm mt-2">Please sign in to continue</p>
                {state !== "login" && (
                    <>
                        {[
                            { name: "username", placeholder: "Username" },
                            { name: "firstName", placeholder: "First Name"},
                            { name: "lastName", placeholder: "Last Name"}
                        ].map(f => (
                            <div key={f.name}
                                className="flex items-center mt-4 w-full bg-white border border-gray-300/80 h-12 rounded-full overflow-hidden pl-6 gap-2">
                                <UserIcon />
                                <input type="text" name={f.name} placeholder={f.placeholder}
                                className="border-none outline-none ring-0 w-full"
                                value={formData[f.name]} onChange={handleChange} required />
                            </div>
                        ))}
                    </>

                    // <div className="flex items-center mt-6 w-full bg-white border border-gray-300/80 h-12 rounded-full overflow-hidden pl-6 gap-2">
                    //     <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6B7280" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-user-round-icon lucide-user-round"><circle cx="12" cy="8" r="5" /><path d="M20 21a8 8 0 0 0-16 0" /></svg>
                    //     <input type="text" name="name" placeholder="Name" className="border-none outline-none ring-0" value={formData.name} onChange={handleChange} required />
                    // </div>
                )}
                <div className="flex items-center w-full mt-4 bg-white border border-gray-300/80 h-12 rounded-full overflow-hidden pl-6 gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#6B7280" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-mail-icon lucide-mail"><path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7" /><rect x="2" y="4" width="20" height="16" rx="2" /></svg>
                    <input type="email" name="email" placeholder="Email" className="border-none outline-none ring-0" value={formData.email} onChange={handleChange} required />
                </div>
                <div className="flex items-center mt-4 w-full bg-white border border-gray-300/80 h-12 rounded-full overflow-hidden pl-6 gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#6B7280" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-lock-icon lucide-lock"><rect width="18" height="11" x="3" y="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>
                    <input type="password" name="password" placeholder="Password" className="border-none outline-none ring-0" value={formData.password} onChange={handleChange} required />
                </div>
                <div className="mt-4 text-left text-indigo-500">
                    <button className="text-sm" type="button">Forget password?</button>
                </div>
                {error && <p className="mt-3 text-sm text-red-500">{error}</p>}
                <button type="submit" disabled={loading}
                className="mt-2 w-full h-11 rounded-full text-white bg-indigo-500 hover:opacity-90 transition-opacity disabled:opacity-60">
                {loading ? "Please wait..." : state === "login" ? "Login" : "Sign up"}
                </button>
                <p onClick={() => { setError(""); setState(prev => prev === "login" ? "register" : "login")} }className="text-gray-500 text-sm mt-3 mb-11">{state === "login" ? "Don't have an account?" : "Already have an account?"} <a href="#" className="text-indigo-500 hover:underline">click here</a></p>
            </form>
        </div>
    )
}
export default App;