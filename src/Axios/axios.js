import Axios from 'axios'
import { API_URL, ELLIDER_API_URL } from '../Views/Constant/Static'
import { toast } from 'react-toastify'
import { warningNofity } from '../Views/Constant/Constant'
// CONNECTION TO THE MELIORA MYSQL DATABASE

export const axioslogin = Axios.create({
    baseURL: API_URL,
    withCredentials: true,
    headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'Accept-Language': 'en-GB,en'
    }
})


axioslogin.interceptors.request.use(
    config => {
        return config
    },
    error => Promise.reject(error)
)

axioslogin.interceptors.response.use(

    response => {
        return response
    },

    async error => {
        const localData = localStorage.getItem('app_auth')
        let userSlno = null
        if (localData) {
            try {
                const parsedData = JSON.parse(localData)
                if (parsedData?.authNo && typeof parsedData.authNo === 'string') {
                    userSlno = atob(parsedData.authNo)
                }
            } catch (e) {
                console.error("Failed to decode authNo:", e)
            }
        }
        const originalRequest = error.config;

        /*  for handling rate limit api by checking the status code as 429  */

        if (error.response?.status === 429) {
            const message =
                error.response?.data?.message ||
                "Too many requests. Please slow down and Wait.";
            warningNofity(message);
        }
        // Check if the error is due to an expired token
        if (error.response?.status === 401 && !originalRequest._retry) {

            originalRequest._retry = true // Prevent infinite retries
            try {
                await axioslogin.get(`/user/getRefershToken/${userSlno}`, { withCredentials: true })
                return axioslogin(originalRequest)
            } catch (refreshError) {
                // console.log("Failed to refresh token:", refreshError);
                localStorage.removeItem('app_auth')
                // Handle logout or redirection to login page
                toast.error(<div className="flex h-20 flex-col">Your Session has been Expired</div>, {
                    position: 'top-center',
                    autoClose: 5000,
                    hideProgressBar: false,
                    closeOnClick: true,
                    pauseOnHover: true,
                    draggable: true,
                    progress: undefined,
                    theme: 'light'
                })
                setTimeout(() => {
                    window.location.href = '/'
                }, 2000) // Wait 3 seconds before redirecting
            }
        }

        if (error.response?.status === 403) {
            localStorage.removeItem('app_auth')
            // Handle logout or redirection to login page
            setTimeout(() => {
                window.location.href = '/'
            }, 3000) // Wait 3 seconds before redirecting
        }

        return Promise.reject(error)
    }
)






export const axiosellider = Axios.create({
    baseURL: ELLIDER_API_URL,
    headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'Accept-Language': 'en-GB,en'
    }
})