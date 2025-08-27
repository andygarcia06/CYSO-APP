import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Homepage from "./components/Homepage";
import Signup from "./components/Signup";
import Signin from "./components/Signin";
import Dashboard from "./components/Dashboard/index";
import Profile from "./components/Profile/index";
import ProfileForm from "./components/ProfileForm"; 



const App = () => (
  <BrowserRouter>
    <Routes>
      <Route path="/" element={<Homepage />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/signin" element={<Signin />} />
      <Route path="/dashboard" element={<Dashboard />} /> 
      <Route path="/profile" element={<Profile />} />
      <Route path="/profile/edit" element={<ProfileForm />} /> {/* <- AJOUT */}
      <Route path="*" element={<Navigate to="/" replace />} />
 

    </Routes>
  </BrowserRouter>
);

export default App;
