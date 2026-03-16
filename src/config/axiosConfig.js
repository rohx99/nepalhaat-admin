import axios from "axios";
import secureLocalStorage from "react-secure-storage";

const token = secureLocalStorage.getItem("token");

if (token) {
  axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
}

export default axios;
