
import { Link, useNavigate } from "react-router";
import {useDispatch , useSelector} from "react-redux";
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import AuthLayout from "../../components/auth/authLayout";
import {register} from "../../features/auth/authThunk";

export default function RegisterPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [username , setUsername] = useState("");
  const [email , setEmail] = useState("");
  const [password , setPassword] = useState("");

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const {isLoading , error} = useSelector(
    (state) => state.auth
  )

  const handleSubmit = async (e) => {
    e.preventDefault();

    const result = await dispatch(register({ username, email, password }));

    if (register.fulfilled.match(result)) {
      navigate("/dashboard");
    }
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Start collaborating with your classroom."
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-sm mb-2 text-slate-300">
            username
          </label>
          <input
            type="text"
            required
            placeholder="johndoe"
            value={username}
            onChange={e => setUsername(e.target.value)}
            className="w-full rounded-xl bg-[#151D35] border border-slate-700 px-4 py-3 outline-none focus:border-indigo-500"
          />
        </div>
        <div>
          <label className="block text-sm mb-2 text-slate-300">
            email
          </label>
          <input
            type="email"
            required
            placeholder="you@example.com"
            value={email}
            onChange={e => setEmail(e.target.value)}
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
              minLength={8}
              placeholder="At least 8 characters"
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full rounded-xl bg-[#151D35] border border-slate-700 px-4 py-3 pr-12 outline-none focus:border-indigo-500"
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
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
          {isLoading ? "creating your account..." : "create account"}
        </button>
      </form>

      <p className="text-center text-sm text-slate-400 mt-7">
        Already have an account?{" "}
        <Link to="/login" className="text-indigo-400 cursor-pointer hover:text-indigo-300">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}
