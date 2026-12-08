// @ts-nocheck
import { useEffect, useState } from "react";
import { warningNofity } from "../Views/Constant/Constant";
import { axioslogin } from '../Axios/axios';
const useValidateToken = () => {

    const [isValid, setIsValid] = useState(true);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        // Temporarily disabled token verification for local testing
    }, []);

    return { isValid, isLoading }

}

export default useValidateToken