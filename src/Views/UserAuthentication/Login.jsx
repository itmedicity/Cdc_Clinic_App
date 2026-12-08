// import { Box } from "@mui/joy";
// import React from "react";

// import TextComponent from "../../components/TextComponent";
// import LabelComponent from "../../components/LabelComponent";
// import CustomInput from "../../components/CustomInput";
// import LoginButton from "../../components/LoginButton";
// import CopyRight from "../../components/CopyRight";
// import LocalDiningRoundedIcon from "@mui/icons-material/LocalDiningRounded";
// import { Button } from "@mui/material";

// const Login = ({ handlelogin, onChange, value, errors }) => {
//   return (
//     <Box
//       sx={{
//         height: "100vh",
//         width: "100%",
//         display: "flex",
//         flexDirection: "column",
//         bgcolor: "#0F1419",
//         position: "relative",
//         overflowX: "hidden",
//       }}
//     >
//       <Box
//         sx={{
//           display: "flex",
//           alignItems: "center",
//           justifyContent: "center",
//           position: "relative",
//           zIndex: 1,
//           px: { xs: 2, sm: 3, md: 4 },
//           py: { xs: 3, sm: 4 },
//           height: { xs: "32vh", sm: "35vh", md: "38vh" },
//         }}
//       >
//         <Box
//           sx={{
//             textAlign: "center",
//             width: { xs: "100%", sm: "90%", md: "80%" },
//             maxWidth: 700,
//           }}
//         >
//           <Box
//             sx={{
//               mb: { xs: 2, sm: 3 },
//               display: "flex",
//               justifyContent: "center",
//               alignItems: "center",
//               height: { xs: "64px", sm: "62px", md: "70px" },
//             }}
//           >
//             <Box
//               sx={{
//                 position: "relative",
//                 width: { xs: "64px", sm: "72px", md: "80px" },
//                 height: { xs: "64px", sm: "72px", md: "80px" },
//                 display: "flex",
//                 alignItems: "center",
//                 justifyContent: "center",
//                 border: "1.5px solid rgba(29, 209, 161, 0.65)",
//                 borderRadius: { xs: "18px", sm: "20px", md: "22px" },
//                 background:
//                   "linear-gradient(135deg, rgba(29, 209, 161, 0.14) 0%, rgba(29, 209, 161, 0.04) 100%)",
//                 boxShadow: "0 0 30px rgba(29, 209, 161, 0.18)",
//                 backdropFilter: "blur(10px)",
//               }}
//             >
//               <LocalDiningRoundedIcon
//                 sx={{
//                   fontSize: { xs: 34, sm: 38, md: 42 },
//                   color: "#1DD1A1",
//                   filter: "drop-shadow(0 0 10px rgba(29, 209, 161, 0.35))",
//                 }}
//               />
//             </Box>
//           </Box>

//           <TextComponent
//             color="#F5F5F5"
//             value="DietCare EMR"
//             size={{ xs: 28, sm: 34, md: 40 }}
//             weight={700}
//           />

//           <TextComponent
//             color="#9CA3AF"
//             value="Dietician Portal"
//             size={{ xs: 12, sm: 13, md: 14 }}
//             weight={500}
//           />

//           <Box sx={{ mt: 1.5 }}>
//             <TextComponent
//               color="#6C757D"
//               value="Professional nutrition management for clinical care"
//               size={{ xs: 10, sm: 11 }}
//               weight={400}
//             />
//           </Box>
//         </Box>
//       </Box>

//       <Box
//         sx={{
//           display: "flex",
//           justifyContent: "center",
//           px: { xs: 2, sm: 3, md: 4 },
//           pb: { xs: 0, sm: 2, md: 3 },
//         }}
//       >
//         <Box
//           sx={{
//             bgcolor: "#1A1F26",
//             width: "100%",
//             maxWidth: { xs: "100%", sm: 480, md: 520 },
//             boxShadow: "0 -20px 60px rgba(0, 0, 0, 0.5)",
//             border: "1px solid #2A3038",
//             display: "flex",
//             flexDirection: "column",
//             alignItems: "center",
//             justifyContent: "flex-start",
//             pt: { xs: 3, sm: 4 },
//             px: { xs: 2.5, sm: 3, md: 4 },
//             pb: { xs: 3, sm: 4 },
//             borderRadius: { xs: "18px", sm: "20px", md: "22px" },
//           }}
//         >
//           <Box sx={{ width: "100%", mb: { xs: 3, sm: 4 } }}>
//             <TextComponent
//               color="#F5F5F5"
//               value="Login to your Account"
//               size={{ xs: 22, sm: 26, md: 28 }}
//               weight={700}
//             />
//             <TextComponent
//               color="#9CA3AF"
//               value="Access your professional dietician dashboard"
//               size={{ xs: 11, sm: 12 }}
//               weight={400}
//             />
//           </Box>

//           <form style={{ width: "100%" }}>
//             <Box sx={{ mb: { xs: 2.5, sm: 3 } }}>
//               <LabelComponent name="Email or Employee ID" mandatory={true} />
//               <CustomInput
//                 placeholder="your.email@clinic.com"
//                 onChange={onChange}
//                 error={!!errors?.empidError}
//                 helperText={errors?.empidError}
//                 value={value?.empid}
//                 name={"empid"}
//                 sx={{
//                   bgcolor: "#0F1419",
//                   borderColor: "#2A3038",
//                   "& input": {
//                     color: "#F5F5F5",
//                     fontSize: { xs: "14px", sm: "15px" },
//                   },
//                   "& input::placeholder": {
//                     color: "#6C757D",
//                     opacity: 1,
//                   },
//                   "&:hover": {
//                     borderColor: "#1DD1A1",
//                   },
//                   "&.Mui-focused": {
//                     borderColor: "#1DD1A1",
//                     boxShadow: "0 0 0 3px rgba(29, 209, 161, 0.1)",
//                   },
//                 }}
//               />
//             </Box>

//             <Box sx={{ mb: { xs: 3, sm: 4 } }}>
//               <LabelComponent name="Password" mandatory={true} />
//               <CustomInput
//                 placeholder="Enter your secure password"
//                 type="password"
//                 onChange={onChange}
//                 error={!!errors?.passwordError}
//                 helperText={errors?.passwordError}
//                 value={value?.password}
//                 name={"password"}
//                 sx={{
//                   bgcolor: "#0F1419",
//                   borderColor: "#2A3038",
//                   "& input": {
//                     color: "#F5F5F5",
//                     fontSize: { xs: "14px", sm: "15px" },
//                   },
//                   "& input::placeholder": {
//                     color: "#6C757D",
//                     opacity: 1,
//                   },
//                   "&:hover": {
//                     borderColor: "#1DD1A1",
//                   },
//                   "&.Mui-focused": {
//                     borderColor: "#1DD1A1",
//                     boxShadow: "0 0 0 3px rgba(29, 209, 161, 0.1)",
//                   },
//                 }}
//               />
//             </Box>

//             <Box
//               sx={{
//                 display: "flex",
//                 justifyContent: "space-between",
//                 alignItems: "center",
//                 mb: 3,
//                 fontSize: "12px",
//                 gap: { xs: 1.5, sm: 0 },
//               }}
//             >
//               <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
//                 <input
//                   type="checkbox"
//                   id="remember"
//                   style={{
//                     cursor: "pointer",
//                     accentColor: "#1DD1A1",
//                   }}
//                 />
//                 <label
//                   htmlFor="remember"
//                   style={{
//                     cursor: "pointer",
//                     color: "#9CA3AF",
//                   }}
//                 >
//                   Remember me
//                 </label>
//               </Box>

//               <Box
//                 component="a"
//                 href="#"
//                 sx={{
//                   color: "#1DD1A1",
//                   textDecoration: "none",
//                   fontSize: "12px",
//                   fontWeight: 500,
//                   transition: "color 0.2s",
//                   "&:hover": {
//                     color: "#15c98d",
//                   },
//                 }}
//               >
//                 Forgot password?
//               </Box>
//             </Box>

//             <Button
//               onClick={handlelogin}
//               sx={{
//                 width: "100%",
//                 bgcolor: "#1DD1A1",
//                 color: "#f5f9fd",
//                 fontWeight: 800,
//                 fontSize: { xs: "13px", sm: "14px" },
//                 py: { xs: 1.3, sm: 1.5 },
//                 borderRadius: "8px",
//                 border: "none",
//                 cursor: "pointer",
//                 transition: "all 0.3s ease",
//                 mb: 2,
//                 "&:hover": {
//                   bgcolor: "#15c98d",
//                   boxShadow: "0 8px 24px rgba(29, 209, 161, 0.3)",
//                   transform: "translateY(-2px)",
//                 },
//                 "&:active": {
//                   transform: "translateY(0)",
//                 },
//               }}
//             >
//               Login Here
//             </Button>

//             <Box sx={{ textAlign: "center" }}>
//               <TextComponent
//                 color="#6C757D"
//                 value="Don't have an account? "
//                 size={12}
//                 weight={400}
//               />
//               <Box
//                 component="a"
//                 href="#"
//                 sx={{
//                   color: "#1DD1A1",
//                   textDecoration: "none",
//                   fontSize: "12px",
//                   fontWeight: 600,
//                   transition: "color 0.2s",
//                   "&:hover": {
//                     color: "#15c98d",
//                   },
//                 }}
//               >
//                 Request access
//               </Box>
//             </Box>
//           </form>
//         </Box>
//       </Box>

//       <Box sx={{ bgcolor: "#161616", mt: "auto" }}>
//         <CopyRight />
//       </Box>
//     </Box>
//   );
// };

// export default Login;


import { Box } from "@mui/joy";
import React from "react";

import TextComponent from "../../components/TextComponent";
import LabelComponent from "../../components/LabelComponent";
import CustomInput from "../../components/CustomInput";
import CopyRight from "../../components/CopyRight";
// import LocalDiningRoundedIcon from "@mui/icons-material/LocalDiningRounded";
import { Button } from "@mui/joy";
import ModeToggle from "../../components/ModeToggle";

import SpaIcon from '@mui/icons-material/Spa';

const Login = ({ handlelogin, onChange, value, errors, isSubmitting }) => {
  return (
    <Box
      sx={{
        minHeight: "100vh",
        width: "100%",
        display: "flex",
        flexDirection: "column",
        bgcolor: "background.body",
        color: "text.primary",
        position: "relative",
        overflowX: "hidden",
      }}
    >
      <ModeToggle />
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
          zIndex: 1,
          px: { xs: 2, sm: 3, md: 4 },
          py: { xs: 2, sm: 3 },
          minHeight: { xs: "25vh", sm: "28vh", md: "32vh" },
        }}
      >
        <Box
          sx={{
            textAlign: "center",
            width: { xs: "100%", sm: "90%", md: "80%" },
            maxWidth: 700,
          }}
        >
          <Box
            sx={{
              mb: { xs: 2, sm: 3 },
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              height: { xs: "64px", sm: "70px", md: "80px" },
            }}
          >
            <Box
              sx={{
                width: { xs: "64px", sm: "72px", md: "80px" },
                height: { xs: "64px", sm: "72px", md: "80px" },
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                border: "1.5px solid rgba(29, 209, 161, 0.65)",
                borderRadius: { xs: "18px", sm: "20px", md: "22px" },
                background:
                  "linear-gradient(135deg, rgba(29, 209, 161, 0.14) 0%, rgba(29, 209, 161, 0.04) 100%)",
                boxShadow: "0 0 30px rgba(29, 209, 161, 0.18)",
                backdropFilter: "blur(10px)",
              }}
            >
              <SpaIcon
                sx={{
                  fontSize: { xs: 34, sm: 38, md: 42 },
                  color: "#1DD1A1",
                  filter: "drop-shadow(0 0 10px rgba(29, 209, 161, 0.35))",
                }}
              />
            </Box>
          </Box>

          <TextComponent
            color="text.primary"
            value="CDC Therapy"
            size={{ xs: 28, sm: 34, md: 40 }}
            weight={700}
          />

          <TextComponent
            color="text.secondary"
            value="CDC Portal"
            size={{ xs: 12, sm: 13, md: 14 }}
            weight={500}
          />

          <Box sx={{ mt: 1.5 }}>
            <TextComponent
              color="text.secondary"
              value="CDC Therapy Management Portal"
              size={{ xs: 10, sm: 11 }}
              weight={400}
            />
          </Box>
        </Box>
      </Box>

      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          px: { xs: 2, sm: 3, md: 4 },
          pb: { xs: 0, sm: 2, md: 3 },
        }}
      >
        <Box
          sx={{
            bgcolor: "background.surface",
            width: "100%",
            maxWidth: { xs: "100%", sm: 480, md: 520 },
            boxShadow: "0 -20px 60px rgba(0, 0, 0, 0.35)",
            border: "1px solid",
            borderColor: "neutral.outlinedBorder",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "flex-start",
            pt: { xs: 3, sm: 4 },
            px: { xs: 2.5, sm: 3, md: 4 },
            pb: { xs: 3, sm: 4 },
            borderRadius: { xs: "18px", sm: "20px", md: "22px" },
          }}
        >
          <Box sx={{ width: "100%", mb: { xs: 3, sm: 4 } }}>
            <TextComponent
              color="text.primary"
              value="Login to your Account"
              size={{ xs: 22, sm: 26, md: 28 }}
              weight={700}
            />
            <TextComponent
              color="text.secondary"
              value="Access your CDC Therapy dashboard"
              size={{ xs: 11, sm: 12 }}
              weight={400}
            />
          </Box>

          <form style={{ width: "100%" }}>
            <Box sx={{ mb: { xs: 2.5, sm: 3 } }}>
              <LabelComponent name="Employee ID" mandatory={true} />
              <CustomInput
                placeholder="Employee ID"
                onChange={onChange}
                error={!!errors?.empidError}
                helperText={errors?.empidError}
                value={value?.empid}
                name={"empid"}
                sx={{
                  bgcolor: "background.body",
                  borderColor: "neutral.outlinedBorder",
                  "& input": {
                    color: "text.primary",
                    fontSize: { xs: "14px", sm: "15px" },
                  },
                  "& input::placeholder": {
                    color: "text.secondary",
                    opacity: 1,
                  },
                  "&:hover": {
                    borderColor: "#1DD1A1",
                  },
                  "&.Mui-focused": {
                    borderColor: "#1DD1A1",
                    boxShadow: "0 0 0 3px rgba(29, 209, 161, 0.1)",
                  },
                }}
              />
            </Box>

            <Box sx={{ mb: { xs: 3, sm: 4 } }}>
              <LabelComponent name="Password" mandatory={true} />
              <CustomInput
                placeholder="Enter your secure password"
                type="password"
                onChange={onChange}
                error={!!errors?.passwordError}
                helperText={errors?.passwordError}
                value={value?.password}
                name={"password"}
                sx={{
                  bgcolor: "background.body",
                  borderColor: "neutral.outlinedBorder",
                  "& input": {
                    color: "text.primary",
                    fontSize: { xs: "14px", sm: "15px" },
                  },
                  "& input::placeholder": {
                    color: "text.secondary",
                    opacity: 1,
                  },
                  "&:hover": {
                    borderColor: "#1DD1A1",
                  },
                  "&.Mui-focused": {
                    borderColor: "#1DD1A1",
                    boxShadow: "0 0 0 3px rgba(29, 209, 161, 0.1)",
                  },
                }}
              />
            </Box>

            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                mb: 3,
                fontSize: "12px",
                gap: { xs: 1.5, sm: 0 },
                flexDirection: { xs: "column", sm: "row" },
              }}
            >
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <input
                  type="checkbox"
                  id="remember"
                  style={{
                    cursor: "pointer",
                    accentColor: "#1DD1A1",
                  }}
                />
                <label
                  htmlFor="remember"
                  style={{
                    cursor: "pointer",
                    color: "inherit",
                    opacity: 0.8,
                  }}
                >
                  Remember me
                </label>
              </Box>

              <Box
                component="a"
                href="#"
                sx={{
                  color: "#1DD1A1",
                  textDecoration: "none",
                  fontSize: "12px",
                  fontWeight: 500,
                  transition: "color 0.2s",
                  "&:hover": {
                    color: "#15c98d",
                  },
                }}
              >
                Forgot password?
              </Box>
            </Box>

            <Button
              onClick={handlelogin}
              loading={isSubmitting}
              disabled={isSubmitting}
              sx={{
                width: "100%",
                bgcolor: "#1DD1A1",
                color: "#04110A",
                fontWeight: 800,
                fontSize: { xs: "13px", sm: "14px" },
                py: { xs: 1.3, sm: 1.5 },
                borderRadius: "8px",
                border: "none",
                cursor: "pointer",
                transition: "all 0.3s ease",
                mb: 2,
                "&:hover": {
                  bgcolor: "#15c98d",
                  boxShadow: "0 8px 24px rgba(29, 209, 161, 0.3)",
                  transform: "translateY(-2px)",
                },
                "&:active": {
                  transform: "translateY(0)",
                },
              }}
            >
              Login Here
            </Button>

            <Box sx={{ textAlign: "center" }}>
              <TextComponent
                color="text.secondary"
                value="Don't have an account? "
                size={12}
                weight={400}
              />
              <Box
                component="a"
                href="#"
                sx={{
                  color: "#1DD1A1",
                  textDecoration: "none",
                  fontSize: "12px",
                  fontWeight: 600,
                  transition: "color 0.2s",
                  "&:hover": {
                    color: "#15c98d",
                  },
                }}
              >
                Request access
              </Box>
            </Box>
          </form>
        </Box>
      </Box>

      <Box sx={{ bgcolor: "background.level1", mt: "auto" }}>
        <CopyRight />
      </Box>
    </Box>
  );
};

export default Login;