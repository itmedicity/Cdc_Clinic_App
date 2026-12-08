// @ts-nocheck
import React, { lazy, memo, Suspense, useCallback, useMemo, useState } from 'react'
import { Box, Grid, Typography } from '@mui/joy'
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Link from '@mui/material/Link';
import { useNavigate } from 'react-router-dom';
import { succesNofity, errorNofity, sanitizeInput, warningNofity, infoNofity } from '../Views/Constant/Constant';
// import { axiosApi } from '../Axios/axios';
import { Skeleton } from '@mui/material';
import useMediaQuery from '@mui/material/useMediaQuery';
import Login from '../Views/UserAuthentication/Login';
import { axioslogin } from '../Axios/axios';

// import CopyRight from '../Components/CopyRight';
// const LoginlogoHeader = lazy(() => import("../Components/LoginlogoHeader"))

const RoootLayouts = () => {
  const isSmallHeight = useMediaQuery('(max-height: 700px)');
  const navigate = useNavigate();

  // const userDetl = localStorage.getItem('app_auth');

  const [userInput, setUserInput] = useState({
    empid: '',
    password: ''
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  const [errors, setErrors] = useState({
    empidError: '',
    passwordError: ''
  });

  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    const sanitizedValue = sanitizeInput(value);
    handleError(name, sanitizedValue);
    setUserInput((prev) => {
      return { ...prev, [name]: sanitizedValue }
    })
  }, []);

  const handleError = (name, value) => {
    if (name === "empid") {
      if (value === "") {
        setErrors((prev) => ({
          ...prev,
          empidError: "The field is empty"
        }))
      } else {
        setErrors((prev) => ({
          ...prev,
          empidError: ""
        }))
      }
    }
    if (name === "password") {
      if (value === "") {
        setErrors((prev) => ({
          ...prev,
          passwordError: "The password field is empty"
        }))
      } else {
        setErrors((prev) => ({
          ...prev,
          passwordError: ""
        }))
      }
    }
  };

  const postData = useMemo(() => {
    return {
      userName: userInput?.empid,
      passWord: userInput?.password,
      method: 1
    }
  }, [userInput])


  // login form
  const handleloginform = useCallback(async () => {
    if (isSubmitting) return;

    if (userInput?.empid === null || userInput?.empid === undefined || userInput?.empid === "") {
      setErrors((prev) => ({
        ...prev,
        empidError: "Employee Id Field is required"
      }));
    }

    if (userInput?.password === null || userInput?.password === undefined || userInput?.password === "") {
      setErrors((prev) => ({
        ...prev,
        passwordError: "Password Field is required"
      }));
      return;
    }

    try {
      setIsSubmitting(true);
      let success = 0;
      let message = "";
      let userInfo = "";

      try {
        const result = await axioslogin.post("/user/checkUserCres", postData, { withCredentials: true });
        // console.log("result", result.data);

        success = result?.data?.success;
        message = result?.data?.message;
        userInfo = result?.data?.userInfo;
      } catch (error) {
        console.error("Backend server connection failed:", error);
        errorNofity("Unable to connect to authentication server. Please check your network connection.");
        return;
      }

      if (success === 0) {
        errorNofity(message); // database error
      } else if (success === 1) {
        warningNofity(message); // incorrect credentials
      } else if (success === 2) {
        succesNofity(message); // credential verified
        const parsedUserInfo = typeof userInfo === 'string' ? JSON.parse(userInfo) : userInfo;
        const { empdtl_slno, login_method_allowed, emp_id, token } = parsedUserInfo;
        const authData = {
          authNo: btoa(empdtl_slno || '1'), // btoa() encodes a string into Base64 format.
          authType: btoa(login_method_allowed || '1'),
          authId: btoa(emp_id || userInput?.empid || '1'),
          token: btoa(token || '')
        };
        localStorage.setItem("app_auth", JSON.stringify(authData));
        localStorage.setItem("user_info", JSON.stringify(parsedUserInfo));

        // Fetch therapy user rights on login button click
        try {
          const rightsResult = await axioslogin.get('/therapyuserrights');
          if (rightsResult?.data?.success === 1 && Array.isArray(rightsResult.data.data)) {
            const targetIdStr = String(emp_id || userInput?.empid || '').trim();
            const targetIdNum = Number(targetIdStr);
            const userRights = rightsResult.data.data.filter((r) => {
              const rEmpIdNum = Number(r.em_id || r.emp_id || r.em_no || 0);
              const rEmpIdStr = String(r.em_id || r.emp_id || r.em_no || '').trim();
              const isMatch = (targetIdNum && rEmpIdNum === targetIdNum) || (targetIdStr && rEmpIdStr === targetIdStr);
              return isMatch && Number(r.status) === 1;
            });
            localStorage.setItem("user_rights", JSON.stringify(userRights));
          }
        } catch (rightsErr) {
          console.warn("Could not fetch user rights on login:", rightsErr);
        }

        setTimeout(() => {
          navigate("/Home", { replace: true });
        }, 1500);
      } else {
        errorNofity(message);
      }
    } catch (error) {
      warningNofity(error?.message || error);
    } finally {
      setIsSubmitting(false);
    }
  }, [postData, userInput, navigate, isSubmitting]);



  return (
    <Grid
      container
      alignItems="stretch"
      justifyContent="center"
      sx={{
        width: '100vw',
        height: '100vh',
      }}>
      <Grid>
        <Box sx={{
          height: '100vh',
          display: 'flex',
          flexDirection: 'column',
          textAlign: 'center',
          // paddingTop: { xs: isSmallHeight ? 10 : 0 },
          alignItems: 'center',
          justifyContent: { xs: isSmallHeight ? "none" : 'center', sm: 'center', md: 'center', lg: 'center' },
          width: '100vw',

        }}>
          <Login
            handlelogin={handleloginform}
            onChange={handleChange}
            value={userInput}
            errors={errors}
            isSubmitting={isSubmitting}
          />
        </Box>
      </Grid>
    </Grid>
  );
};
export default memo(RoootLayouts);
