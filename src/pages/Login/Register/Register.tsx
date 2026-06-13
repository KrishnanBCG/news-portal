import { useState } from "react";
import { Link } from "react-router-dom";
import axios from 'axios';

import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';


export default function RegisterPage() {
  const [signupPayLoad , setsignupPayLoad] = useState({fullName : '' , password : '' , email : '' })
  const url = import.meta.env.VITE_API_URL;
  const handleChange = (e:any) => {
      setsignupPayLoad({
        ...signupPayLoad ,
        [e.target.name]: e.target.value
      })
  }


  const signupSave = (e:any)=>{
      
      e?.preventDefault();
      console.log(signupPayLoad)
      axios.post(`${url}/auth/Register`,signupPayLoad)
      .then(res=>{
      if (res.data.message === "success") {
        toast.success("Registration successful!");
      }else{
        toast.info(res.data.message);
      }
      }
      )
      .catch(() => {
        toast.error("Registration Unsuccessful!");
      })
    }


  return (
    
    <div className="min-h-screen bg-gray-100 text-gray-900 flex justify-center">
      <div className="max-w-screen-xl m-0 sm:m-10 bg-white shadow sm:rounded-lg flex justify-center flex-1">
        <div className="lg:w-1/2 xl:w-5/12 p-6 sm:p-12">
          <div className="mt-12 flex flex-col items-center">
            <h1 className="text-2xl xl:text-3xl font-extrabold">Sign Up</h1>
          <form onSubmit={signupSave}>
            <div className="w-full flex-1 mt-8">
              <div className="mx-auto max-w-xs">
                <input
                  className="w-full px-8 py-4 rounded-lg font-medium bg-gray-100 border border-gray-200 placeholder-gray-500 text-sm focus:outline-none focus:border-gray-400 focus:bg-white"
                  type="text"
                  name="fullName"
                  value={signupPayLoad.fullName}
                  onChange={handleChange}
                  placeholder="Full Name"
                />
                <input
                  className="w-full px-8 py-4 mt-5 rounded-lg font-medium bg-gray-100 border border-gray-200 placeholder-gray-500 text-sm focus:outline-none focus:border-gray-400 focus:bg-white"
                  type="email"
                  name="email"
                  value={signupPayLoad.email}
                  onChange={handleChange}
                  placeholder="Email"
                />
                <input
                  className="w-full px-8 py-4 mt-5 rounded-lg font-medium bg-gray-100 border border-gray-200 placeholder-gray-500 text-sm focus:outline-none focus:border-gray-400 focus:bg-white"
                  type="password"
                  name="password"
                  value={signupPayLoad.password}
                  onChange={handleChange}
                  placeholder="Password"
                />

                <button type="submit" className="mt-6 tracking-wide font-semibold bg-indigo-500 text-gray-100 w-full py-4 rounded-lg hover:bg-indigo-700 transition-all duration-300 ease-in-out flex items-center justify-center focus:outline-none">
                  <span className="ml-3">Sign Up</span>
                </button>

                <p className="mt-6 text-sm text-gray-600 text-center">
                  Already have an account?{" "}
                  <Link to="/" className="text-indigo-500 hover:underline">
                    Login here
                  </Link>
                </p>
              </div>
            </div>
          </form>  
          </div>
        </div>

        <div className="flex-1 bg-indigo-100 text-center hidden lg:flex">
          <div
            className="m-12 xl:m-16 w-full bg-contain bg-center bg-no-repeat"
            style={{
              backgroundImage:
                "url('https://img.freepik.com/free-vector/cyber-data-security-online-concept-illustration-internet-security-information-privacy-protection_1150-37328.jpg?semt=ais_hybrid&w=740&q=80')",
            }}
          ></div>
        </div>
      </div>

     <ToastContainer
        position="top-right"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
      />

    </div>
    

  );
}
