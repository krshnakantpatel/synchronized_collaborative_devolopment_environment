import { useDispatch } from "react-redux";
import { useNavigate } from "react-router";
import { logout } from "../features/auth/authThunk.js";

const DashboardPage = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const handleLogout = async () => {
        const result = await dispatch(logout());

        if (logout.fulfilled.match(result)) {
            navigate("/login");
        }
    };
  return (
    <div className="h-screen w-full" >
        <div className="h-screen w-full flex justify-center items-center" >
            <button
                type="button"
                onClick={handleLogout}
                className="p-4 border-none bg-red-500 text-white m-2"
            >
                Logout
            </button>
        </div>
    </div>
  )
}

export default DashboardPage;