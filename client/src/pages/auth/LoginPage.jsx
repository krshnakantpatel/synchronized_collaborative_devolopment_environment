
import { Link , useNavigate } from "react-router";
import {useDispatch , useSelector} from "react-redux";
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import AuthLayout from "../../components/auth/authLayout";
import { login } from "../../features/auth/authThunk";

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [email , setEmail] = useState("");
  const [password , setPassword] = useState("");

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { isLoading , error } = useSelector(
    (state) => state.auth
  );

  const handleSubmit = async (e) => {
    e.preventDefault();

    const result = await dispatch(login({ email, password }));

    if (login.fulfilled.match(result)) {
      navigate("/dashboard");
    }
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Enter your credentials to access your classroom."
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-sm mb-2 text-slate-300">
            Email address
          </label>
          <input
            type="email"
            value={email}
            onChange={ e => setEmail(e.target.value)}
            required
            placeholder="you@example.com"
            className="w-full rounded-xl bg-[#151D35] border border-slate-700 px-4 py-3 outline-none focus:border-indigo-500"
          />
        </div>

        <div>
          <label className="block text-sm mb-2 text-slate-300">
            Password
          </label>

          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              required
              placeholder="Enter your password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full rounded-xl bg-[#151D35] border border-slate-700 px-4 py-3 pr-12 outline-none focus:border-indigo-500"
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute cursor-pointer p-2 right-4 top-1/2 -translate-y-1/2 text-slate-400"
            >
              {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
            </button>
          </div>
        </div>

        {error && (
          <p className="text-sm text-red-400">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={isLoading}
          className="w-full cursor-pointer rounded-xl bg-indigo-600 hover:bg-indigo-500 py-3 font-semibold transition-colors"
        >
          {isLoading ? "signing in..." : "sign in"}
        </button>
      </form>

      <p className="text-center text-sm text-slate-400 mt-7">
        Don't have an account?{" "}
        <Link to="/register" className="text-indigo-400 cursor-pointer hover:text-indigo-300">
          Create account
        </Link>
      </p>
    </AuthLayout>
  );
}
